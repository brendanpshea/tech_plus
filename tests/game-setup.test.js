// Checks Set Up Their Browser (theme/games/setup.js). The standard checks of a run game
// come from tests/run-kit.js with the shortcuts in tests/game-setup.spec.js; the tests
// written here are the ones only this game has.
// Run: node --test tests/game-setup.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Run = require("../theme/games/run.js");
const S = require("../theme/games/setup.js");
const kit = require("./run-kit.js");
const spec = require("./game-setup.spec.js");

const { games, day, share } = kit.check(S, spec);
const later = (d) => d.y * 400 + d.m * 32 + d.d;

test("the minutes target is the best day's minutes plus the slack", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.minutes, scn.bestMinutes, scn.code);
    assert.equal(scn.par, scn.bestMinutes + S.COST.slack, scn.code);
  });
});

test("the setup as the last helper left it exposes a lot, leaves a need unmet, and earns no star", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, S.firstSetup(scn));
    assert.ok(totals.exposed.length >= 6 && totals.unmet.length === 1, scn.code);
    assert.equal(S.stars(scn, totals), 0, scn.code);
  });
});

test("whose site a link is follows slide 9: the last two parts of the host", () => {
  games.forEach(({ scn }) => scn.links.forEach((link) => {
    const host = link.url.slice("https://".length).split("/")[0];
    assert.equal(host, link.host);
    assert.equal(link.owner, host.split(".").slice(-2).join("."), link.url);
    assert.equal(link.real, link.owner === link.good, link.url);
    assert.ok(/\.(example|test)$/.test(host), link.url);
    assert.ok(link.options.includes(link.owner) && new Set(link.options).size === link.options.length && link.options.length >= 3, link.url);
  }));
  // About half the links are real.
  const real = games.flatMap(({ scn }) => scn.links).filter((l) => l.real).length / (games.length * 2);
  assert.ok(real > 0.35 && real < 0.65, String(real));
});

test("the certificate card shows its fault, and the laptop's date decides between expired and a wrong date", () => {
  games.forEach(({ scn }) => {
    const c = scn.cert;
    const today = later(S.TODAY);
    assert.equal(c.fault === "date", later(c.laptop) !== today, scn.code);
    assert.equal(later(c.valid) < today, c.fault === "expired", scn.code);
    assert.ok(later(c.from) < today, scn.code);
    assert.equal(c.to !== c.host, c.fault === "name", scn.code);
    assert.equal(/not in this browser's list/.test(c.by), c.fault === "issuer", scn.code);
    if (c.fault === "date") assert.ok(later(c.laptop) > later(c.valid), scn.code);
  });
  assert.ok(share(({ scn }) => scn.cert.fault === "date") > 0.3 && share(({ scn }) => scn.cert.fault === "date") < 0.7);
});

test("each application runs in at least one installed browser, and the usual browser is not always one", () => {
  games.forEach(({ scn }) => {
    ["accounts", "booking"].forEach((app) => {
      assert.ok(S.supports(scn, app, "fernway") || S.supports(scn, app, "tallow"), scn.code);
      // A listed version is never within one of the installed one, so reading decides it.
      scn.apps[app].line.forEach(([b, v]) => { if (b !== "corvo") assert.ok(Math.abs(scn.installed[b] - v) >= 2, scn.code); });
    });
    assert.ok(!S.supports(scn, "accounts", "fernway") || !S.supports(scn, "booking", "fernway"), scn.code);
  });
});

test("the extension shelf: two do the same job with different access, and the one that breaks the calendar is a wide one", () => {
  const E = S.EXTENSIONS;
  assert.ok(E.sweeper.ads && E.quiet.ads && E.sweeper.wide && !E.quiet.wide);
  games.forEach(({ scn, best }) => {
    assert.ok(E[scn.breaker].wide, scn.code);
    assert.ok(S.EXT_IDS.every((id) => !best.setup.ext[id] || !E[id].wide), scn.code);
  });
  // The calendar call is asked only when the breaker is on and the booking system is in Fernway.
  games.slice(0, 40).forEach(({ scn, best }) => {
    const setup = spec.withBreaker(scn, best.setup);
    const asked = [];
    S.play(scn, setup, [], (p) => { asked.push(p.title); return p.ideal; });
    assert.equal(asked.some((t) => t.endsWith("A phone call")), S.supports(scn, "booking", "fernway"), scn.code);
  });
});

test("people say what they noticed, never the setting to change", () => {
  const settings = /pop-up|extension|cache|synchron|sign in to the browser|text size|read aloud|contrast|private window|certificate is|expired|supported/i;
  Object.values(S.NEEDS).forEach((n) => assert.ok(!settings.test(n.says) && !settings.test(n.noticed), n.says));
  games.slice(0, 40).forEach(({ scn }) => {
    S.play(scn, S.firstSetup(scn), [], (p) => {
      const quoted = (p.text.match(/"[^"]*"/g) || []).join(" ");
      assert.ok(!settings.test(quoted), `${scn.code}: ${quoted}`);
      return p.ideal;
    });
  });
});

test("every exposure and every unmet need is explained by a line in the log, in plain words", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [S.firstSetup(scn), best.setup, spec.withBreaker(scn, best.setup)].forEach((setup) => {
      const run = Run.runAll(S, scn, setup, S.ideal);
      const bad = run.log.filter((l) => l.kind === "bad").length;
      assert.ok(bad >= run.totals.exposed.length + run.totals.unmet.length, scn.code);
      run.log.forEach((line) => {
        assert.ok(line.time >= 8 * 60 && line.time <= 20 * 60, `${scn.code}: ${line.text}`);
        assert.ok(!/\u2014/.test(line.text), line.text);
      });
    });
    assert.ok(!/\u2014/.test(S.brief(scn)), scn.code);
  });
  Object.values(S.RULES).forEach((rule) => assert.ok(/\(Slides? \d+/.test(rule), rule));
});

test("the brief shows nothing that only a run can tell", () => {
  games.slice(0, 60).forEach(({ scn }) => {
    const text = S.brief(scn);
    scn.needs.filter((n) => !n.said).forEach((n) => assert.ok(!text.includes(S.NEEDS[n.id].says), scn.code));
    assert.ok(!/needs a pop-up|opens a pop-up|calendar|expired|lookalike/i.test(text), scn.code);
    scn.links.forEach((l) => assert.ok(!text.includes(l.url), scn.code));
  });
});
