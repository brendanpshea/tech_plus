// Checks Lecture 4's practice problem (theme/games/practice.js, "need"): how many discs or
// drives a backup takes. The answer is worked out again here from the words of the
// question, and each named mistake gives the wrong answer its note says it does.
// Run: node --test tests/game-practice-l04.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const codes = Array.from({ length: 400 }, (_, i) => Play.seedToCode(i * 977 + 3));
const all = codes.flatMap((code) => [0, 1, 2].map((n) => P.makeProblem("need", code, n)));
const number = (text) => Number(text.replace(/,/g, ""));
const MB = { MB: 1, GB: 1e3, TB: 1e6 };
const parse = (p) => {
  const m = /^A ([\d.,]+) (GB|TB) [a-z ]+ needs backing up\. How many ([\d.,]+) (MB|GB) ([A-Za-z -]+) would it take\?$/.exec(p.text);
  assert.ok(m, p.text);
  return { data: number(m[1]) * MB[m[2]], each: number(m[3]) * MB[m[4]], dataUnit: m[2], eachUnit: m[4], many: m[5], amount: number(m[1]), cap: number(m[3]) };
};

test("the problem is there, repeats for a code, and differs between students", () => {
  assert.ok(P.PROBLEMS.need);
  assert.deepEqual(P.makeProblem("need", "K7QF", 1), P.makeProblem("need", "k7qf", 1));
  const first = new Set(codes.map((code) => P.makeProblem("need", code, 0).text));
  assert.ok(first.size > 60, `only ${first.size} different first problems`);
});

test("the answer is the data divided by one disc or drive, rounded up", () => {
  all.forEach((p) => {
    const q = parse(p);
    const expected = Math.ceil(q.data / q.each - 1e-9);
    assert.equal(p.answer, expected, p.text);
    assert.ok(Number.isInteger(p.answer) && p.answer >= 2 && p.answer <= 30, p.text);
    assert.equal(p.unit, q.many);
    assert.ok(p.result.includes(`${P.fmt(p.answer)} ${q.many}`), p.result);
  });
});

test("the steps are the lecture's three: same unit, divide, round up", () => {
  all.forEach((p) => {
    assert.deepEqual(p.steps.map((s) => s[0]), ["Put both in the same unit", "Divide", "Round up"]);
    assert.ok(p.steps[2][1].includes(P.fmt(p.answer)), p.steps[2][1]);
    const q = parse(p);
    assert.equal(p.steps[0][1].startsWith("both in"), q.dataUnit === q.eachUnit, p.text);
    [p.text, p.result, ...p.steps.map((s) => s[1])].forEach((t) => assert.ok(!/\.\d{3,}/.test(t) && !t.includes("—"), t));
  });
});

test("rounding is never a close call", () => {
  all.forEach((p) => {
    const q = parse(p);
    const raw = q.data / q.each;
    const part = raw - Math.floor(raw + 1e-9);
    assert.ok(part < 1e-9 || (part >= 0.1 - 1e-9 && part <= 0.8 + 1e-9), `${p.text}: ${raw}`);
  });
});

test("each named mistake is the answer that mistake gives, and none is marked right", () => {
  const seen = { down: 0, units: 0, flipped: 0 };
  all.forEach((p) => {
    const q = parse(p);
    const raw = q.data / q.each;
    const has = (value) => p.mistakes.some(([v]) => Math.abs(v - value) < 1e-9);
    if (!Number.isInteger(Math.round(raw * 1e6) / 1e6)) { assert.ok(has(Math.floor(raw)), `${p.text}: rounding down`); seen.down += 1; }
    if (q.dataUnit !== q.eachUnit) { assert.ok(has(Math.ceil(q.amount / q.cap)) || Math.ceil(q.amount / q.cap) === p.answer, `${p.text}: units`); seen.units += 1; }
    assert.ok(has(q.each / q.data), `${p.text}: divided the wrong way`); seen.flipped += 1;
    p.mistakes.forEach(([value, note]) => {
      assert.ok(note.length > 20);
      const graded = P.grade(p, String(Number(value.toPrecision(6))));
      assert.equal(graded.note, note, `${p.text}: ${value} got another note`);
      assert.equal(graded.ok, false, `${p.text}: ${value} was marked right`);
    });
    assert.equal(P.grade(p, String(p.answer)).ok, true, p.text);
  });
  assert.ok(seen.down > all.length * 0.5 && seen.units > all.length * 0.15, JSON.stringify(seen));
});

test("every disc and drive on the lecture's slide comes up, and so do whole-number answers", () => {
  const kinds = new Set(all.map((p) => p.unit));
  ["CDs", "DVDs", "dual-layer DVDs", "Blu-ray discs", "dual-layer Blu-ray discs", "flash drives"].forEach((k) => assert.ok(kinds.has(k), k));
  assert.ok(all.some((p) => p.steps[2][1].includes("nothing to round")));
});
