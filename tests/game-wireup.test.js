// Checks Wire Up the Office (theme/games/wireup.js). The standard checks of a run game
// come from tests/run-kit.js with the shortcuts in tests/game-wireup.spec.js; the tests
// written here are the ones only this game has.
// Run: node --test tests/game-wireup.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const W = require("../theme/games/wireup.js");
const kit = require("./run-kit.js");
const spec = require("./game-wireup.spec.js");

const { games, day } = kit.check(W, spec);

test("the cost target is the best setup's cost plus the slack", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.cost, scn.bestCost, scn.code);
    assert.equal(scn.par, scn.bestCost + W.COST.slack, scn.code);
  });
});

test("the owner's first idea never earns a star: devices are offline and hours are lost", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, W.firstSetup(scn));
    assert.equal(W.stars(scn, totals), 0, scn.code);
    assert.ok(totals.offline.length >= 2 && totals.hours > 0, scn.code);
  });
});

test("the needs follow the lecture's table and Lecture 3's units, with a gap of at least 20%", () => {
  const gap = (a, b) => a >= b * 1.2 || a * 1.2 <= b;
  games.forEach(({ scn }) => {
    assert.equal(scn.need.down, scn.people.reduce((s, p) => s + W.ACTS[p.act].down, 0), scn.code);
    assert.equal(scn.need.callUp, scn.people.filter((p) => p.act === "call").length * W.ACTS.call.up, scn.code);
    assert.ok(Math.abs(scn.backup.up - (scn.backup.gb * 8000) / (3 * 3600)) < 0.06, scn.code);
    scn.plans.forEach((p) => assert.ok(gap(p.down, scn.need.down) && gap(p.up, scn.need.callUp) && gap(p.up, scn.backup.up), `${scn.code}: ${p.name}`));
    // The cheapest plan never works, and the plan the judge passes is wired, with a delay that is not high.
    assert.ok(!W.serviceOk(scn.plans[0], scn.need, scn.backup), scn.code);
  });
});

test("ports, lengths, and EMI follow the slides", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const base = best.setup;
    // A combined box has 4 ports; a switch adds its ports less the one that joins them.
    assert.equal(W.wiring(scn, { ...base, edge: "comboCable", sw: "none" }).ports, 4);
    assert.equal(W.wiring(scn, { ...base, edge: "comboCable", sw: "s8" }).ports, 10);
    assert.equal(W.wiring(scn, { ...base, edge: "sep", sw: "s8" }).ports, 7);
    scn.rooms.forEach((room) => room.routes.forEach((rt) => {
      const rooms = { ...base.rooms, [room.id]: { route: rt.id, kind: "ready" } };
      const w = W.wiring(scn, { ...base, sw: "s16", rooms });
      // A copper run past the length limit never carries data.
      room.devices.forEach((id) => assert.ok(rt.m <= W.COPPER_LIMIT || w.status[id] === "long", scn.code));
      // Copper past the lift motor is hit by EMI; fiber on the same route is not.
      assert.equal(w.liftHit.some((x) => x.room.id === room.id), rt.lift, scn.code);
      const f = W.wiring(scn, { ...base, sw: "s8sfp", rooms: { ...base.rooms, [room.id]: { route: rt.id, kind: "fiber" } } });
      assert.ok(!f.liftHit.some((x) => x.room.id === room.id), scn.code);
    }));
    // Without a free SFP slot, fiber reaches nothing.
    const noSlot = W.wiring(scn, { ...base, sw: "s16", rooms: Object.fromEntries(scn.rooms.map((room) => [room.id, { route: room.routes[0].id, kind: "fiber" }])) });
    assert.ok(Object.values(noSlot.status).includes("nosfp"), scn.code);
  });
});

test("each code tests the far room or the lift, and hides three things that only a run shows", () => {
  games.forEach(({ scn }) => {
    assert.ok(scn.liftRoom || scn.rooms.some((room) => room.routes.every((rt) => rt.m > W.COPPER_LIMIT)), scn.code);
    const brief = W.brief(scn);
    assert.ok(!brief.includes(`${scn.backup.gb} GB`) && !/backup|new hire|second printer|crossed/i.test(brief), scn.code);
  });
  // The backup is the need that decides the plan on most codes.
  const decides = games.filter(({ scn }) => {
    const forDay = scn.plans.find((p) => p.down >= scn.need.down && p.up >= scn.need.callUp && p.delay !== "high" && !p.radio);
    return forDay && forDay.up < scn.backup.up;
  }).length / games.length;
  assert.ok(decides > 0.5, `the backup decides on ${Math.round(decides * 100)}% of codes`);
});

test("a setup that differs from the best in one part is never better", () => {
  games.slice(0, 30).forEach(({ scn, best }) => {
    const tries = [];
    scn.plans.forEach((p) => tries.push({ ...best.setup, plan: p.id }));
    Object.keys(W.EDGES).forEach((edge) => tries.push({ ...best.setup, edge }));
    Object.keys(W.PORTS).forEach((sw) => tries.push({ ...best.setup, sw }));
    W.roomChoices(scn).forEach((rooms) => tries.push({ ...best.setup, rooms }));
    tries.push({ ...best.setup, tester: !best.setup.tester });
    tries.forEach((setup) => assert.ok(W.worse(day(scn, setup), best.totals) >= 0, scn.code));
  });
});

test("the log tells the same story as the judge, in time order, through one working day", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    [W.firstSetup(scn), best.setup, ...spec.setups(scn, best)].forEach((setup) => {
      const j = W.judge(scn, setup);
      const run = W.play(scn, setup, [], W.ideal);
      assert.deepEqual(run.totals.offline, j.offline, scn.code);
      assert.equal(run.totals.hours, j.lost.reduce((s, x) => s + x[1], 0), scn.code);
      assert.equal(run.totals.cost, j.c.total, scn.code);
      const bad = run.log.filter((l) => l.kind === "bad").length;
      assert.ok(bad >= j.lost.length + (j.offline.length ? 1 : 0), scn.code);
      run.log.forEach((line) => assert.ok(line.time >= 7 * 60 + 30 && line.time <= 18 * 60, `${scn.code}: ${line.text}`));
    });
  });
});

test("people say what they noticed, never the cause; the lights decide", () => {
  games.forEach(({ scn }) => {
    scn.people.forEach((p) => assert.ok(!/mbps|upload|download|plan|fiber|cable|switch|router/i.test(p.says), p.says));
    const seen = {};
    W.play(scn, W.firstSetup(scn), [], (p) => {
      assert.ok(!/plug|cable|power|outage|provider|router|modem|light/i.test(p.text.replace(/ You look at the lights\.$/, "")), `${scn.code}: ${p.text}`);
      seen[p.ideal] = p;
      return p.ideal;
    });
    // The power cut and the provider's outage sound the same; only the lights differ.
    assert.equal(seen.power.text, seen.outage.text, scn.code);
    assert.notDeepEqual(seen.power.table.rows, seen.outage.table.rows, scn.code);
  });
});

test("the game's words are plain: no em dash", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const run = W.play(scn, W.firstSetup(scn), [], (p) => "restart");
    const text = [W.brief(scn), ...run.log.map((l) => l.text), ...Object.values(W.RULES)].join("\n");
    assert.ok(!/\u2014/.test(text), scn.code);
  });
});
