// Checks Open the Office's Wi-Fi (theme/games/openwifi.js). The standard checks of a run
// game come from tests/run-kit.js with the shortcuts in tests/game-openwifi.spec.js; the
// tests written here are the ones only this game has.
// Run: node --test tests/game-openwifi.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Run = require("../theme/games/run.js");
const W = require("../theme/games/openwifi.js");
const kit = require("./run-kit.js");
const spec = require("./game-openwifi.spec.js");

const { games, day, share } = kit.check(W, spec);
const bare = (place, second) => ({ place, second: second || "none", adapter: false, mode: "wpa3" });

test("6 GHz works only with WPA3, alone or in mixed mode", () => {
  let six = 0;
  games.slice(0, 40).forEach(({ scn }) => scn.places.forEach((p) => scn.devices.forEach((d) => {
    const at = (mode) => (W.link(scn, { ...bare(p.id), mode }, d) || {}).band;
    assert.equal(at("mixed"), at("wpa3"));
    ["open", "wep", "wpa", "wpa2"].forEach((mode) => assert.notEqual(at(mode), "6", `${scn.code}: ${d.id}, ${mode}`));
    if (at("wpa3") === "6") six += 1; else assert.equal(at("wpa2"), at("wpa3"));
  })));
  assert.ok(six > 0, "some device joins 6 GHz");
});

test("the radio follows the stated model: steps, walls, the fastest band that reaches", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    scn.places.forEach((p) => scn.devices.forEach((d) => {
      ["2.4", "5", "6"].forEach((band) => {
        const n = W.steps(scn, p, d, band);
        const walk = Math.abs(p.x - d.x) + Math.abs(p.y - d.y);
        const wall = (p.x < 7) !== (d.x < 7) ? W.WALLS[scn.wall].cost[band] : 0;
        assert.equal(n, walk + wall + (p.cupboard || p.low ? W.COST.cupboard[band] : 0));
        // No device sits within one step of the edge of the reach of a band the router has.
        if (scn.router.bands.includes(band)) assert.ok(n !== W.COST.reach[band] && n !== W.COST.reach[band] + 1, `${scn.code}: ${d.id} from ${p.id}`);
      });
      const l = W.link(scn, bare(p.id), d);
      const usable = ["6", "5", "2.4"].filter((b) => d.bands.includes(b) && scn.router.bands.includes(b) && W.steps(scn, p, d, b) <= W.COST.reach[b]);
      assert.equal(l ? l.band : null, usable[0] || null, `${scn.code}: ${d.id} from ${p.id}`);
    }));
    // A second access point never makes a device's band slower.
    const order = { "2.4": 0, "5": 1, "6": 2 };
    scn.places.forEach((p) => scn.places.forEach((q) => scn.devices.forEach((d) => {
      const one = W.link(scn, bare(p.id), d), two = W.link(scn, bare(p.id, q.id), d);
      if (one) assert.ok(two && order[two.band] >= order[one.band]);
    })));
    // The office printer is reached on 2.4 GHz from every marked place.
    scn.places.forEach((p) => assert.ok(W.link(scn, bare(p.id), scn.office), scn.code));
  });
});

test("the router as it came always exposes the office and loses work", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, W.firstSetup(scn));
    assert.ok(totals.exposed.length >= 2 && totals.lost.length >= 2, `${scn.code}: ${totals.exposed.length} exposed, ${totals.lost.length} lost`);
    assert.equal(W.stars(scn, totals), 1, scn.code);
  });
});

test("the trade-offs are real: both parts never fit the budget, and each part is the right one on some days", () => {
  games.forEach(({ scn, best }) => {
    assert.ok(scn.prices.ap + scn.prices.adapter > scn.prices.budget, scn.code);
    assert.ok(scn.prices.adapter <= scn.prices.budget, scn.code);
    // The old label printer never knows WPA3, so WPA3 alone needs the adapter.
    assert.notEqual(scn.devices.find((d) => d.old).mode, "wpa3");
    assert.ok(!W.clean(scn, day(scn, { ...best.setup, mode: "wpa3", adapter: false })), scn.code);
  });
  assert.ok(share(({ best }) => best.setup.adapter) >= 0.3);
  assert.ok(share(({ best }) => best.setup.second !== "none") >= 0.1);
  // On some codes the second access point is the over-budget choice that looks safe.
  assert.ok(share(({ scn }) => scn.prices.ap > scn.prices.budget) >= 0.3);
  assert.ok(share(({ best }) => best.setup.second === "none" && !best.setup.adapter) >= 0.05);
});

test("a setup that differs from the best in one part is never better", () => {
  games.slice(0, 30).forEach(({ scn, best }) => {
    const tries = [];
    scn.places.forEach((p) => { tries.push({ ...best.setup, place: p.id }); tries.push({ ...best.setup, second: p.id }); });
    tries.push({ ...best.setup, second: "none" }, { ...best.setup, adapter: !best.setup.adapter });
    W.MODES.forEach((mode) => tries.push({ ...best.setup, mode }));
    ["default", "changed"].forEach((admin) => tries.push({ ...best.setup, admin }));
    ["default", "own", "owner"].forEach((ssid) => tries.push({ ...best.setup, ssid }));
    ["ssid", "short", "long"].forEach((pass) => tries.push({ ...best.setup, pass }));
    ["off", "short", "long"].forEach((guest) => tries.push({ ...best.setup, guest }));
    tries.forEach((setup) => assert.ok(W.worse(day(scn, setup), best.totals) >= 0, `${scn.code}: ${JSON.stringify(setup)}`));
  });
});

test("what the week asks is not shown before the run", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    const text = W.brief(scn);
    assert.ok(!/upload|photos|lunch|power|visitor|supplier|invoice/i.test(text), scn.code);
    // The rule for video calls is stated; who makes them is not.
    text.split("\n").filter((line) => /call/i.test(line)).forEach((line) => assert.ok(scn.devices.every((d) => !line.includes(d.name)), line));
    const old = scn.devices.find((d) => d.old);
    assert.ok(!new RegExp(`label printer[^.]*(WPA|${old.mode})`, "i").test(text), scn.code);
    assert.ok(!text.includes(scn.sticker.neighbor), scn.code);
  });
});

test("every loss and every exposure has a line in the log, and every reason is on a slide", () => {
  Object.values(W.RULES).forEach((r) => assert.ok(r.slides.length && r.slides.every((n) => n >= 9 && n <= 30) && r.text.length > 20));
  games.slice(0, 60).forEach(({ scn, best }) => {
    [W.firstSetup(scn), best.setup, ...spec.setups(scn, best)].forEach((setup) => {
      const run = Run.runAll(W, scn, setup, W.ideal);
      const bad = run.log.filter((l) => l.kind === "bad").length;
      assert.ok(bad >= run.totals.lost.length + run.totals.exposed.length, scn.code);
      run.log.forEach((line) => assert.ok(line.time >= 7 * 60 && line.time <= 21 * 60, `${scn.code}: ${line.text}`));
    });
  });
});

test("the game's words are plain, and people say what they noticed, not the cause", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    const lines = [];
    W.play(scn, W.firstSetup(scn), [], (p) => { lines.push(p.title, p.text, ...p.options.map((o) => o.label)); return p.ideal; });
    const run = W.play(scn, W.firstSetup(scn), [], W.ideal);
    const text = [W.brief(scn), ...lines, ...run.log.map((l) => l.text), ...Object.values(W.RULES).map((r) => r.text)].join("\n");
    assert.ok(!/\u2014/.test(text), scn.code);
    // A person's quoted words never name a band, a mode, the microwave, or an address.
    (text.match(/says: "[^"]*"/g) || []).forEach((q) => assert.ok(!/GHz|WPA|WEP|microwave|band|address|passphrase|reserve/i.test(q), q));
    // The run's questions never name the right answer's reason.
    W.play(scn, W.firstSetup(scn), [], (p) => {
      assert.ok(!/reserve|lend|separate|plain text/i.test(p.text), p.text);
      return p.ideal;
    });
  });
});

test("the wrong networks have clearly different names, and the brief shows no band per device", () => {
  games.forEach(({ scn }) => {
    const [mine, theirs] = [scn.sticker.ssid, scn.sticker.neighbor].map((n) => n.replace("LinkBox-", ""));
    assert.ok([...mine].every((c, i) => c !== theirs[i] && !mine.includes(theirs[i])), `${scn.code}: ${mine} and ${theirs}`);
  });
  games.slice(0, 40).forEach(({ scn }) => {
    const text = W.brief(scn);
    assert.ok(!/would join|joins:|no signal/i.test(text), scn.code);
    assert.ok(text.split(/\s+/).length < 400, `${scn.code}: ${text.split(/\s+/).length} words`);
  });
});

test("the label printer that knows only WPA2, and so needs mixed mode, is on most codes", () => {
  assert.ok(share(({ scn }) => scn.devices.find((d) => d.old).mode === "wpa2") >= 0.55);
});

test("a game code is drafted quickly", () => {
  const started = Date.now();
  games.slice(0, 40).forEach(({ scn }) => W.newScenario(scn.code));
  assert.ok((Date.now() - started) / 40 < 100, `${(Date.now() - started) / 40} ms each`);
});
