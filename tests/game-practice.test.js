// Checks the practice problems (theme/games/practice.js): every problem has one computed,
// round answer, its worked steps reach that answer, and the named mistakes are told apart.
// Run: node --test tests/game-practice.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const TYPES = ["convert", "download", "fit"]; // Lecture 3's problems
const codes = Array.from({ length: 400 }, (_, i) => Play.seedToCode(i * 977 + 3));
const all = (type) => codes.flatMap((code) => [0, 1, 2].map((n) => P.makeProblem(type, code, n)));
const number = (text) => Number(text.replace(/,/g, ""));
const SIZE = { KB: 1e3, MB: 1e6, GB: 1e9, TB: 1e12 };

test("the lecture 3 problems are there", () => {
  TYPES.forEach((type) => assert.ok(P.PROBLEMS[type], type));
  assert.equal(P.makeProblem("nothing", "K7QF", 0), null);
});

test("the same code and number give the same problem; the next number gives another", () => {
  TYPES.forEach((type) => {
    assert.deepEqual(P.makeProblem(type, "K7QF", 0), P.makeProblem(type, "k7qf", 0));
    const texts = new Set([0, 1, 2, 3, 4, 5].map((n) => P.makeProblem(type, "K7QF", n).text));
    assert.ok(texts.size >= 5, type);
  });
});

test("students get different problems from one another", () => {
  TYPES.forEach((type) => {
    const texts = new Set(codes.map((code) => P.makeProblem(type, code, 0).text));
    assert.ok(texts.size > 60, `${type}: only ${texts.size} different first problems in ${codes.length}`);
  });
});

test("every answer is positive and round, and the steps end on it", () => {
  TYPES.forEach((type) => all(type).forEach((p) => {
    assert.ok(p.answer > 0, p.text);
    assert.equal(Number(p.answer.toPrecision(4)), p.answer, `${p.text} -> ${p.answer}`);
    assert.ok(p.steps.length >= 2 && p.steps.length <= 3);
    assert.ok(p.result.includes(P.fmt(p.answer)), `${p.result} / ${p.answer}`);
    [p.text, p.result, ...p.steps.map((s) => s[1])].forEach((t) => assert.ok(!/\.\d{5,}/.test(t), t));
  }));
});

test("convert: the answer is checked again here, from the words of the question", () => {
  all("convert").forEach((p) => {
    const m = /What is ([\d.,]+) (\w+) in (\w+)\?/.exec(p.text);
    assert.ok(m, p.text);
    const expected = (number(m[1]) * SIZE[m[2]]) / SIZE[m[3]];
    assert.ok(Math.abs(expected - p.answer) < 1e-9 * expected, p.text);
    assert.equal(p.unit, m[3]);
    assert.notEqual(m[2], m[3]);
  });
});

test("fit: the answer is checked again here, and the free space is under half the phone", () => {
  all("fit").forEach((p) => {
    const m = /A (\d+) GB phone has (\d+) GB free\. About how many ([\d.,]+) MB (\w+) will fit\?/.exec(p.text);
    assert.ok(m, p.text);
    const [total, free, size] = [number(m[1]), number(m[2]), number(m[3])];
    assert.equal((free * 1000) / size, p.answer);
    assert.ok(Number.isInteger(p.answer));
    assert.ok(free < total / 2);
  });
});

test("download: the answer is checked again here, in seconds", () => {
  all("download").forEach((p) => {
    const m = /How long does a ([\d.,]+) (GB|MB) \w+ take to download on an? ([\d.,]+) Mbps connection, at best\?/.exec(p.text);
    assert.ok(m, p.text);
    const megabits = (number(m[1]) * SIZE[m[2]] * 8) / 1e6;
    assert.ok(Math.abs(megabits / number(m[3]) - p.answer) < 1e-9, p.text);
    assert.equal(p.unit, "seconds");
  });
});

test("the right answer is accepted however it is typed", () => {
  const p = P.makeProblem("fit", "K7QF", 0);
  [String(p.answer), P.fmt(p.answer), ` ${P.fmt(p.answer)} `, `${p.answer}.0`].forEach((typed) => {
    assert.deepEqual(P.grade(p, typed), { ok: true, value: p.answer, note: "" }, typed);
  });
});

test("an answer within half a percent counts; one further off doesn't", () => {
  const p = P.makeProblem("download", "K7QF", 0);
  assert.ok(P.grade(p, String(p.answer * 1.004)).ok);
  assert.ok(!P.grade(p, String(p.answer * 1.02)).ok);
});

test("what isn't a number is turned away without being marked wrong", () => {
  const p = P.makeProblem("convert", "K7QF", 0);
  ["", "abc", "12 GB", "1.2.3", "-5", "."].forEach((typed) => {
    assert.deepEqual(P.grade(p, typed), { ok: false, value: null, note: "" }, typed);
  });
  assert.equal(P.readNumber("2,500"), 2500);
  assert.equal(P.readNumber(".75"), 0.75);
  assert.equal(P.readNumber("1,234,567.5"), 1234567.5);
  // A decimal comma isn't read as a bigger number: the student is asked again.
  ["1,5", "0,75", "2,00", "0,750", "1,5000"].forEach((t) => assert.equal(P.readNumber(t), null, t));
  assert.equal(P.FORMS.whole.read("1,500"), 1500);
  assert.equal(P.FORMS.whole.read("1,5"), null);
});

test("every named mistake gives a wrong answer of its own, with a note", () => {
  TYPES.forEach((type) => all(type).forEach((p) => {
    assert.ok(p.mistakes.length >= 2, p.text);
    p.mistakes.forEach(([value, note]) => {
      assert.ok(value > 0 && note.length > 20);
      // Typed in full: a student writes 0.00000025, not 2.5e-7.
      const typed = value.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 12 });
      const graded = P.grade(p, typed);
      assert.equal(graded.ok, false, `${p.text}: the mistake ${value} is marked right`);
      assert.ok(graded.note.length > 20);
    });
  }));
});

test("the notes name the mistake the lecture warns about", () => {
  const download = P.makeProblem("download", "K7QF", 0);
  assert.match(P.grade(download, String(download.answer / 8)).note, /forget the × 8/);
  const fit = P.makeProblem("fit", "K7QF", 0);
  const total = number(/A (\d+) GB phone/.exec(fit.text)[1]);
  const size = number(/many ([\d.,]+) MB/.exec(fit.text)[1]);
  assert.match(P.grade(fit, String((total * 1000) / size)).note, /Only the \d+ GB of free space counts/);
  const convert = P.makeProblem("convert", "K7QF", 0);
  assert.match(P.grade(convert, String(convert.answer * 1000)).note, /Count the steps/);
  assert.equal(P.grade(convert, String(convert.answer * 7)).note, "", "an unrecognized wrong answer gets no guess at the cause");
});

test("three right in a row is the goal, and a wrong answer starts the run again", () => {
  assert.equal(P.GOAL, 3);
  let streak = 0;
  [true, true, false, true, true, true].forEach((ok) => { streak = P.streakAfter(streak, ok); });
  assert.equal(streak, 3);
  assert.equal(P.streakAfter(2, false), 0);
});
