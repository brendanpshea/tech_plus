// Checks Be the OS for a Day (theme/games/osday.js). The standard checks of a run game
// come from tests/run-kit.js with the shortcuts in tests/game-osday.spec.js; the tests
// written here are the ones only this game has.
// Run: node --test tests/game-osday.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Run = require("../theme/games/run.js");
const O = require("../theme/games/osday.js");
const kit = require("./run-kit.js");
const spec = require("./game-osday.spec.js");

const { games, day, share } = kit.check(O, spec);
const { everyApp } = spec;

test("the minutes target is the best day's minutes plus a little slack", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.minutes, scn.bestMinutes, scn.code);
    assert.ok(scn.par >= scn.bestMinutes + 5 && scn.par <= scn.bestMinutes * 1.25 + 6, `${scn.code}: par ${scn.par}, best ${scn.bestMinutes}`);
  });
});

test("the setup as the last person left it always loses work and lets unwanted software in", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, O.firstSetup(scn));
    assert.ok(totals.lost.length >= 2 && totals.unwanted.length === 1, scn.code);
  });
  // On nearly every code it also keeps people waiting past the target, so it earns no stars.
  assert.ok(share(({ scn }) => O.stars(scn, day(scn, O.firstSetup(scn))) === 0) >= 0.9);
  // Signing out is the safer hand-over, but it is not always the best one.
  assert.ok(share(({ best }) => best.setup.handover === "switch") >= 0.08);
});

test("a setup that differs from the best in one part is never better", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const tries = [];
    for (let n = 0; n < 8; n++) tries.push({ ...best.setup, admin: [0, 1, 2].map((i) => Boolean((n >> i) & 1)) });
    ["off", "before", ...O.HOURS].forEach((update) => tries.push({ ...best.setup, update }));
    ["out", "switch"].forEach((handover) => {
      for (let n = 0; n < (1 << scn.apps.length); n++) {
        tries.push({ ...best.setup, handover, startup: Object.fromEntries(scn.apps.map((a, i) => [a.id, Boolean((n >> i) & 1)])) });
      }
    });
    scn.drive.items.forEach((_, i) => ["keep", "remove", "move"].forEach((choice) => {
      const drive = best.setup.drive.slice(); drive[i] = choice;
      tries.push({ ...best.setup, drive });
    }));
    tries.forEach((setup) => assert.ok(O.worse(day(scn, setup), best.totals) >= 0, scn.code));
  });
});

// One-idea shortcuts. Each takes the best setup and overrides one part of it, which is
// kinder to the shortcut than a student's real first try would be.
const never = {
  "everyone an administrator": (scn, s) => ({ ...s, admin: [true, true, true] }),
  "no administrator at the desk": (scn, s) => ({ ...s, admin: [false, false, false] }),
  "remove every item not opened for months": (scn, s) => ({ ...s, drive: everyItem(scn, (i) => (/month|year/.test(i.last) ? "remove" : "keep")) }),
  "remove every item": (scn, s) => ({ ...s, drive: everyItem(scn, "remove") }),
  "keep every item": (scn, s) => ({ ...s, drive: everyItem(scn, "keep") }),
  "move every item": (scn, s) => ({ ...s, drive: everyItem(scn, "move") }),
  "put the update off": (scn, s) => ({ ...s, update: "off" }),
};
const seldom = {
  "every app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, true) }), 0.25],
  "no app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, false) }), 0.25],
  "always switch users": [(scn, s) => ({ ...s, handover: "switch" }), 0.4],
  "the update before opening": [(scn, s) => ({ ...s, update: "before" }), 0.6],
  "the update at the first quiet hour": [(scn, s) => ({ ...s, update: O.HOURS.find((h) => scn.diary[h] === "quiet") }), 0.8],
};

test("the task manager never names the answer: the person says only what they noticed", () => {
  games.forEach(({ scn }) => {
    O.play(scn, O.firstSetup(scn), [], (p) => {
      if (p.table) assert.ok(!/end task|restart|not responding|memory|CPU/i.test(p.text), `${scn.code}: ${p.text}`);
      return p.ideal;
    });
  });
});

test("the day's sums follow the stated rules", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    // Memory: the OS, plus every app started or opened, plus what switched users left open.
    const all = { handover: "switch", startup: everyApp(scn, true) };
    const each = scn.os + scn.apps.reduce((sum, a) => sum + a.gb, 0);
    assert.deepEqual(O.sessions(scn, all).map((s) => s.total), [each, 2 * each - scn.os, 3 * each - 2 * scn.os]);
    const out = O.sessions(scn, { handover: "out", startup: everyApp(scn, false) });
    out.forEach((s, p) => assert.equal(s.total, scn.os + scn.apps.filter((a) => a.users.includes(p)).reduce((sum, a) => sum + a.gb, 0)));
    // The drive: a save needs that much free space.
    const free = scn.drive.free + scn.drive.items.reduce((sum, item, i) => sum + (best.setup.drive[i] === "keep" ? 0 : item.gb), 0);
    assert.ok(free >= scn.drive.save.gb, scn.code);
    assert.ok(scn.drive.free < scn.drive.save.gb, scn.code);
    // Every lost thing and every unwanted app is explained by a line in the log.
    const first = Run.runAll(O, scn, O.firstSetup(scn), O.ideal);
    assert.ok(first.log.filter((l) => l.kind === "bad").length >= first.totals.unwanted.length + 1);
    first.log.forEach((line) => assert.ok(line.time >= 8 * 60 && line.time <= 17 * 60 + 30 && line.text.length > 0));
  });
});
