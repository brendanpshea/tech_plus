// Checks Move the Office to the Cloud, or Not (theme/games/relocate.js). The standard checks
// of a run game come from tests/run-kit.js with the shortcuts in tests/game-relocate.spec.js;
// the tests written here are the ones only this game has.
// Run: node --test tests/game-relocate.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("../theme/games/relocate.js");
const kit = require("./run-kit.js");
const spec = require("./game-relocate.spec.js");

const { games, day, share } = kit.check(R, spec);
const ideal = (p) => p.ideal;

test("the budget is the best year's bills plus a little slack, and the owner's hours are enough for it", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.cost, scn.bestCost, scn.code);
    assert.ok(scn.budget >= scn.bestCost && scn.budget <= scn.bestCost * (1 + R.COST.slack) + 50, `${scn.code}: budget ${scn.budget}, best ${scn.bestCost}`);
    assert.ok(best.totals.ownerHours <= scn.ownerHours && scn.ownerHours <= Math.max(6, Math.ceil(best.totals.ownerHours) + R.COST.hourSlack), scn.code);
  });
});

test("fits() follows slide 17: add each resource, keep the host's own share, compare", () => {
  const host = { cores: 8, ram: 32, disk: 2000 };
  const g = (cpu, ram, disk) => ({ cpu, ram, disk });
  const a = R.fits(host, [g(2, 8, 500), g(2, 8, 500)]);
  assert.deepEqual(a.need, { cpu: 4, ram: 16, disk: 1000 });
  assert.deepEqual(a.left, { cpu: 8, ram: 32 - R.COST.shareRam, disk: 2000 - R.COST.shareDisk });
  assert.ok(a.ok);
  // Memory that fits the whole host but not what is left after its share does not fit.
  assert.ok(!R.fits(host, [g(2, 30, 100)]).ok);
  assert.ok(R.fits(host, [g(2, 32 - R.COST.shareRam, 100)]).ok);
  assert.ok(!R.fits(host, [g(9, 1, 1)]).ok);
  assert.ok(!R.fits(null, [g(1, 1, 1)]).ok);
});

test("the first plan never fits on the middle host, and the large host always holds every guest after the hire", () => {
  games.forEach(({ scn }) => {
    const all = ["files", "email", "accounts"];
    assert.ok(!R.fits(scn.hosts.medium, all.map((w) => scn.guests[w])).ok, scn.code);
    assert.ok(R.fits(scn.hosts.large, all.map((w) => scn.grown[w])).ok, scn.code);
    const run = R.play(scn, R.firstSetup(scn), [], ideal);
    assert.ok(run.log.some((l) => /would not start/.test(l.text)) && !run.totals.ran, scn.code);
  });
});

test("the best plan is a mix of on premises and cloud in most codes, but not in all", () => {
  const prem = (setup) => ["files", "email", "accounts"].filter((w) => R.onPrem(setup, w)).length;
  const hybrid = share(({ best }) => prem(best.setup) > 0 && prem(best.setup) < 3);
  const cloud = share(({ best }) => prem(best.setup) === 0);
  assert.ok(hybrid >= 0.7, `hybrid best on ${Math.round(hybrid * 100)}% of codes`);
  assert.ok(cloud >= 0.03 && cloud <= 0.25, `all-cloud best on ${Math.round(cloud * 100)}% of codes`);
  // A host is bought in some best plans and not in others.
  assert.ok(share(({ best }) => best.setup.host !== "none") >= 0.5);
  assert.ok(share(({ best }) => best.setup.host === "none") >= 0.08);
});

test("prices for one job differ by at least 20%, so rounding never decides", () => {
  const gap = (a, b) => Math.max(a, b) >= 1.2 * Math.min(a, b);
  games.forEach(({ scn }) => {
    const p = scn.prices;
    assert.ok(gap(p.webIaas, p.webPaas) && gap(p.emailIaas, p.emailSaas * scn.people), scn.code);
    assert.ok(gap(p.nasS.price, p.nasL.price) && gap(scn.hosts.small.price, scn.hosts.medium.price) && gap(scn.hosts.medium.price, scn.hosts.large.price), scn.code);
    // The hire never brings the files within 10% of the small NAS's size.
    assert.ok(Math.abs(scn.filesAfter - p.nasS.cap) >= 0.1 * p.nasS.cap, scn.code);
  });
});

test("every rule the log gives is traced to a slide, and every problem is explained by a bad line", () => {
  assert.deepEqual(Object.keys(R.RULES).sort(), Object.keys(R.SLIDES).sort());
  const rules = Object.values(R.RULES);
  games.slice(0, 60).forEach(({ scn, best }) => {
    spec.setups(scn, best).concat([R.firstSetup(scn), best.setup]).forEach((setup) => {
      const run = R.play(scn, setup, [], ideal);
      const bad = run.log.filter((l) => l.kind === "bad");
      assert.ok(bad.length >= run.totals.problems.length, scn.code);
      // Each problem's lines include a rule from the lecture.
      if (run.totals.problems.length) assert.ok(bad.some((l) => rules.some((r) => l.text.includes(r))), scn.code);
    });
  });
});

test("one copy is not a backup: data on premises with no second copy always costs a star", () => {
  const prem = (s) => ["files", "email", "accounts"].some((w) => R.onPrem(s, w));
  games.forEach(({ scn, best }) => {
    // The best plan has a second copy exactly when it keeps something on premises.
    assert.equal(best.setup.copy, prem(best.setup), scn.code);
    if (!prem(best.setup)) return;
    const run = R.play(scn, { ...best.setup, copy: false }, [], ideal);
    assert.ok(run.totals.problems.length > 0, scn.code);
    // The year's end says why (one copy is not a backup), unless a failed drive already lost it all.
    assert.ok(run.log.some((l) => l.kind === "bad" && (l.text.includes(R.RULES.copy) || l.text.includes(R.RULES.drive))), scn.code);
  });
});

test("the owner's hours matter: most codes have a plan that loses no work, stays in budget, and still takes too long", () => {
  let matter = 0;
  for (let i = 0; i < 20; i++) {
    const scn = R.newScenario(`HR${10 + i}`);
    if (R.SETUPS.some((s) => { const t = R.finish(scn, s); return t.ran && !t.problems.length && !t.overBudget && t.overHours; })) matter++;
  }
  assert.ok(matter >= 16, `only ${matter} of 20 codes`);
});

test("a run over budget names the biggest lines of the bill; over the hours, where they went", () => {
  games.slice(0, 30).forEach(({ scn }) => {
    const big = R.play(scn, { files: "nasL", email: "guest", accounts: "guest", web: "paas", host: "large", copy: true }, [], ideal);
    if (big.totals.overBudget) assert.ok(big.log.some((l) => /^The biggest lines of the bill: the large host bought once/.test(l.text)), scn.code);
    const run = R.play(scn, R.firstSetup(scn), [], ideal);
    if (run.totals.overHours) assert.ok(run.log.some((l) => /^Where most of the owner's hours went: /.test(l.text)), scn.code);
  });
});

test("the brief is short: under 350 words", () => {
  games.forEach(({ scn }) => assert.ok(R.brief(scn).split(/\s+/).length < 350, scn.code));
});

test("the log runs in date order, from January to 31 December, and each day's first line gives its date", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [R.firstSetup(scn), best.setup, ...spec.setups(scn, best)].forEach((setup) => {
      const log = R.play(scn, setup, [], ideal).log;
      log.forEach((l, i) => assert.ok(i === 0 || l.day >= log[i - 1].day, `${scn.code}: ${l.text}`));
      log.forEach((l, i) => assert.ok(l.time === null && (i > 0 && l.day === log[i - 1].day || /^\d+ [A-Z][a-z]+\. /.test(l.text)), `${scn.code}: ${l.text}`));
      assert.ok(log[0].day < 200 && log[log.length - 1].day === 1231, scn.code);
    });
  });
});

test("a run changes neither the scenario nor the plan", () => {
  games.slice(0, 20).forEach(({ scn, best }) => {
    const before = JSON.stringify(scn);
    const setup = { ...best.setup };
    R.play(scn, setup, [], ideal);
    assert.equal(JSON.stringify(scn), before);
    assert.deepEqual(setup, best.setup);
  });
});

test("the game's words are plain, and people say what they noticed, never the cause", () => {
  const banned = /cloud|internet|IaaS|SaaS|PaaS|guest|host|second copy|data center|premises|virtual|vRAM|vHDD|update/i;
  games.slice(0, 40).forEach(({ scn, best }) => {
    [R.firstSetup(scn), best.setup, ...spec.setups(scn, best)].forEach((setup) => {
      const asked = [];
      const run = R.play(scn, setup, [], (p) => { asked.push(p); return p.ideal; });
      const text = [R.brief(scn), ...run.log.map((l) => l.text), ...asked.map((p) => `${p.title} ${p.text} ${p.options.map((o) => o.label).join(" ")}`)].join("\n");
      assert.ok(!/\u2014/.test(text), scn.code);
      run.log.forEach((l) => (l.text.match(/says: "[^"]*"/g) || []).forEach((q) => assert.ok(!banned.test(q), `${scn.code}: ${q}`)));
      asked.forEach((p) => (p.text.match(/"[^"]*"/g) || []).forEach((q) => assert.ok(!banned.test(q), `${scn.code}: ${q}`)));
    });
  });
});

test("the brief shows only what the panels show: no event of the year", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    const b = R.brief(scn);
    assert.ok(!/raises its prices|new people start|drive .* failed|internet was down|leaves the office|busy week|old version ends/i.test(b), scn.code);
  });
});

test("search for the best plan stays quick", () => {
  const started = Date.now();
  games.slice(0, 10).forEach(({ scn }) => R.best(scn));
  assert.ok((Date.now() - started) / 10 < 200);
});

test("a wrong answer to a question never costs less than the ideal one", () => {
  // The busy week: making the website larger to December always costs more than for the week.
  games.forEach(({ scn, best }) => {
    const left = 12 - scn.events.find((e) => e.kind === "busy").month + 1;
    assert.ok(scn.prices.busyMonth * left > scn.prices.busyWeek, scn.code);
    assert.ok(R.worse(day(scn, best.setup, (p) => (p.options.some((o) => o.id === "week") ? "year" : p.ideal)), best.totals) > 0, scn.code);
  });
});
