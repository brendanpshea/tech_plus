// Lecture 6's practice problem (theme/games/practice.js, "ups"): the smallest watt rating
// that keeps the load at 80% or less. The answer is worked out again from the question.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const all = Array.from({ length: 400 }, (_, i) => P.makeProblem("ups", Play.seedToCode(i * 977 + 3), i % 3));
const watts = (p) => [...p.text.matchAll(/\((\d+) W\)/g)].map((m) => Number(m[1]));

test("the load is 80% of the answer, and the answer is worth typing", () => {
  all.forEach((p) => {
    const total = watts(p).reduce((a, b) => a + b, 0);
    assert.ok(watts(p).length >= 2, p.text);
    assert.ok(Math.abs(p.answer * 0.8 - total) < 1e-9, p.text);
    assert.ok(Number.isInteger(p.answer), `${p.text}: ${p.answer}`);
    assert.equal(P.grade(p, String(p.answer)).ok, true);
    assert.match(p.text, /80%/);
  });
  assert.ok(new Set(all.map((p) => p.text)).size > 200);
});

test("each named mistake is wrong and gets its own note", () => {
  all.forEach((p) => {
    const w = watts(p);
    const total = w.reduce((a, b) => a + b, 0);
    [total, total * 0.8, total * 1.2, w[0] / 0.8].forEach((value) => {
      const mistake = p.mistakes.find(([v]) => Math.abs(v - value) < 1e-9);
      assert.ok(mistake, `${p.text}: ${value}`);
      const graded = P.grade(p, String(Number(value.toFixed(4))));
      assert.equal(graded.ok, false, `${p.text}: ${value}`);
      assert.ok(graded.note, `${p.text}: ${value}`);
    });
  });
});
