// Checks Outfit the Office (theme/games/outfit.js). The standard checks of a run game come
// from tests/run-kit.js with the shortcuts in tests/game-outfit.spec.js; the tests written
// here are the ones only this game has.
// Run: node --test tests/game-outfit.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const Run = require("../theme/games/run.js");
const O = require("../theme/games/outfit.js");
const kit = require("./run-kit.js");
const spec = require("./game-outfit.spec.js");

const { games, day } = kit.check(O, spec);
const empty = (scn) => spec.ROWS.map((p) => (p === O.HIRE ? Array(O.HIRE_PICKS).fill("none") : O.needsOf(scn, p).map(() => "none")));
const remoteCost = (scn) => scn.price.remote + O.COST.remoteHours * O.COST.rate; // the ideal answer's cost

test("the lean mark and the budget come from the cheapest working plan", () => {
  games.forEach(({ scn, best }) => {
    assert.ok(O.works(best.totals), scn.code);
    assert.equal(best.totals.cost, scn.bestCost, scn.code);
    assert.equal(scn.lean, 10 * Math.floor((scn.bestCost * (1 + O.COST.leanSlack)) / 10), scn.code);
    assert.ok(scn.budget >= scn.bestCost * (1 + O.COST.budgetSlack) && scn.budget % 100 === 0, scn.code);
  });
});

test("the plan as found loses work, fails the audit, and earns no star", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, O.firstSetup(scn));
    assert.ok(totals.lostMonths >= 24 && totals.short.length >= 1, scn.code);
    assert.equal(O.stars(scn, totals), 0, scn.code);
  });
});

test("a plan that differs from the best in one pick or one answer is never better", () => {
  games.slice(0, 30).forEach(({ scn, best }) => {
    const tries = [];
    best.setup.plan.forEach((row, p) => row.forEach((_, i) => ["none", ...O.PICKS].forEach((offer) => {
      const plan = best.setup.plan.map((r) => r.slice());
      plan[p][i] = offer;
      tries.push({ ...best.setup, plan });
    })));
    ["all", "only", "stay"].forEach((version) => ["drop", "keep"].forEach((contract) => ["self", "plan"].forEach((help) => tries.push({ ...best.setup, version, contract, help }))));
    tries.forEach((setup) => assert.ok(O.worse(day(scn, setup), best.totals) >= 0, scn.code));
  });
});

test("the run's cost is the ledger's cost plus the answers, and the ledger follows the cards", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    const r = Play.rng("test", scn.code, "ledger");
    for (let i = 0; i < 40; i++) {
      const setup = spec.randomSetup(scn, r);
      const totals = day(scn, setup);
      assert.equal(totals.cost, O.ledger(scn, setup).cost + remoteCost(scn), scn.code);
    }
    // One seat of a per-device product covers the two people who share the front desk.
    const plan = empty(scn);
    scn.desk.forEach((p) => { plan[p][0] = "tally"; });
    const both = O.ledger(scn, { plan, version: "only", contract: "drop", help: "self" });
    assert.equal(both.items.filter((x) => x.what === "tally").reduce((a, x) => a + x.amount, 0), scn.price.tally, scn.code);
    // A per-person subscription is paid for every month a person holds it; Pat's stops when
    // the contract ends and the seats are dropped, and runs on when they are kept.
    const pat = empty(scn);
    pat[scn.pat][0] = "quill_m";
    const paid = (contract) => O.ledger(scn, { plan: pat, version: "only", contract, help: "self" }).items.filter((x) => x.what === "quill_m")[0].amount;
    assert.equal(paid("drop"), scn.contractEnd * scn.price.quill_m, scn.code);
    assert.equal(paid("keep"), 36 * scn.price.quill_m, scn.code);
    // A suite covers several kinds with one seat.
    const suite = empty(scn).map((row) => row.map(() => "quill_1"));
    const seats = O.ledger(scn, { plan: suite, version: "only", contract: "drop", help: "self" }).items.filter((x) => x.what === "quill_1").length;
    assert.equal(seats, 6, scn.code);
  });
});

test("a kept one-time seat passes to the new hire only when its card allows it", () => {
  games.forEach(({ scn }) => {
    const plan = empty(scn);
    plan[scn.pat][0] = "quill_1"; plan[O.HIRE][0] = "quill_1";
    const L = O.ledger(scn, { plan, version: "only", contract: "keep", help: "self" });
    assert.equal(L.short.length, scn.pass.quill_1 ? 0 : 1, scn.code);
    assert.equal(L.items.filter((x) => x.what === "quill_1").length, 1, scn.code);
  });
});

test("the events fall in a sensible order", () => {
  games.forEach(({ scn }) => {
    assert.ok(scn.contractEnd < scn.hireMonth && scn.hireMonth < scn.audit && scn.friend.month < scn.audit && scn.audit <= 34, scn.code);
    assert.ok(scn.version.month + 1 <= 36 && scn.version.who !== scn.pat && scn.friend.who !== scn.pat && scn.remote.who !== scn.pat, scn.code);
    assert.ok(!scn.share.pair.includes(scn.pat) && scn.share.pair.every((p) => scn.people[p].needs.includes(scn.share.kind)), scn.code);
    scn.help.forEach((h) => assert.ok(O.needsOf(scn, h.who).includes(h.kind) && h.month >= (h.who === O.HIRE ? scn.hireMonth : 1), scn.code));
  });
});

test("the log runs month by month, and every kind of lost work has a line that says why", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [O.firstSetup(scn), best.setup, ...spec.setups(scn, best)].forEach((setup) => {
      const run = Run.runAll(O, scn, setup, O.ideal);
      run.log.forEach((line, i) => {
        assert.ok(line.month >= 1 && line.month <= 36 && line.text.startsWith(`Month ${line.month}: `), `${scn.code}: ${line.text}`);
        assert.ok(i === 0 || line.month >= run.log[i - 1].month, `${scn.code}: ${line.text}`);
      });
      assert.ok(run.log.filter((l) => l.kind === "bad").length >= run.totals.lost.length + run.totals.short.length, scn.code);
      assert.equal(run.totals.lostMonths === 0, run.totals.lost.length === 0, scn.code);
    });
  });
});

test("the game's words are plain, and no one names the kind of software they need", () => {
  const kinds = /spreadsheet|word process|diagram|video|conferenc|document shar|software/i;
  Object.values(O.DUTIES).flat().forEach((d) => assert.ok(!kinds.test(d.says), d.says));
  games.slice(0, 40).forEach(({ scn }) => {
    const asked = [];
    const run = O.play(scn, O.firstSetup(scn), [], (p) => { asked.push(p); return p.ideal; });
    const text = [O.brief(scn), ...run.log.map((l) => l.text), ...Object.values(O.RULES), ...asked.map((p) => p.text)].join("\n");
    assert.ok(!/\u2014/.test(text), scn.code);
    // A question says what someone noticed or asked, never the ruling.
    asked.forEach((p) => assert.ok(!/license|pira|scam|illegal|steal/i.test(p.text), `${scn.code}: ${p.text}`));
  });
});

test("the plan has at most 10 picks, and the brief is short", () => {
  games.forEach(({ scn }) => {
    assert.ok(O.tasks(scn).length <= 10, scn.code);
    const words = O.brief(scn).split(/\s+/).filter(Boolean).length;
    // About 400 words, plus the line of pick ids that only the terminal brief has.
    assert.ok(words <= 440, `${scn.code}: ${words} words`);
    O.PRODUCTS && Object.keys(O.PRODUCTS).forEach((id) => assert.ok(O.card(scn, id).length <= 5, id));
  });
});

test("the brief states the lean target and the rule on unneeded seats; the log says what the hire needs and the summary where the money went", () => {
  games.slice(0, 40).forEach(({ scn }) => {
    const b = O.brief(scn);
    assert.ok(b.includes(`$${scn.lean.toLocaleString("en-US")} or less`) && /even if no one's work needs it/.test(b), scn.code);
    const run = Run.runAll(O, scn, O.firstSetup(scn), O.ideal);
    const kinds = { W: "word processing", S: "spreadsheet", D: "diagramming", C: "conferencing" };
    const line = run.log.find((l) => l.text.includes(`So ${scn.hire.name}'s work needs`));
    assert.ok(line && scn.hire.needs.every((k) => line.text.includes(kinds[k])), scn.code);
    const cost = O.summary(scn, run.totals).find((r) => r.label === "Cost over three years");
    assert.ok(run.totals.bill.slice(0, 2).every(([label]) => cost.note.includes(label)), scn.code);
  });
});
