// Checks Lecture 5's practice problem (theme/games/practice.js, "bandwidth"): the bits per
// second a picture needs, by the lecture's method and the bandwidth calculator's numbers.
// Run: node --test tests/game-practice-l05.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");
const Calc = require("../theme/calc.js");

const codes = Array.from({ length: 400 }, (_, i) => Play.seedToCode(i * 977 + 3));
const all = codes.flatMap((code) => [0, 1, 2].map((n) => P.makeProblem("bandwidth", code, n)));
const number = (text) => Number(text.replace(/,/g, ""));
const plain = (n) => n.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 12 });

// The picture a question asks about, read back from its words.
function asked(text) {
  const fps = Number(text.match(/at (\d+) Hz/)[1]);
  const screens = /two /.test(text) ? 2 : 1;
  const size = text.match(/([\d,]+) × ([\d,]+)/);
  const [width, height] = size ? [number(size[1]), number(size[2])]
    : /1080p/.test(text) ? [1920, 1080] : /4K/.test(text) ? [3840, 2160] : [0, 0];
  return { width, height, fps, screens };
}

test("the problem is there, and a code always gives the same one", () => {
  assert.ok(P.PROBLEMS.bandwidth);
  assert.deepEqual(P.makeProblem("bandwidth", "K7QF", 0), P.makeProblem("bandwidth", "k7qf", 0));
  const texts = new Set([0, 1, 2, 3, 4, 5].map((n) => P.makeProblem("bandwidth", "K7QF", n).text));
  assert.ok(texts.size >= 4);
});

test("students get different problems from one another", () => {
  const texts = new Set(codes.map((code) => P.makeProblem("bandwidth", code, 0).text));
  assert.ok(texts.size > 40, `only ${texts.size} different first problems`);
});

test("the answer is pixels x 24 x frames per second, in Gbps, as the calculator has it", () => {
  all.forEach((p) => {
    const q = asked(p.text);
    assert.ok(q.width > 0, p.text);
    const bits = q.width * q.height * 24 * q.fps * q.screens;
    assert.equal(p.answer, bits / 1e9, p.text);
    const calc = Calc.bandwidth({ width: q.width, height: q.height, bits: 24, fps: q.fps, screens: q.screens, link: 40 });
    assert.ok(JSON.stringify(calc).includes(Calc.rounded(p.answer)), `${p.text}: the calculator doesn't show ${Calc.rounded(p.answer)}`);
    assert.equal(p.unit, "Gbps");
  });
});

test("the lecture's own figures come out: 1080p at 60 Hz is about 3 Gbps, 4K at 60 is 11.9", () => {
  const find = (re) => all.find((p) => re.test(p.text));
  assert.equal(find(/a 1080p picture at 60 Hz/).answer, 2.985984);
  assert.equal(find(/a 4K picture at 60 Hz/).answer, 11.943936);
  assert.ok(P.grade(find(/a 1080p picture at 60 Hz/), "3").ok);
});

test("the steps end on the answer, and nothing is shown to more than three figures", () => {
  all.forEach((p) => {
    assert.equal(p.steps.length, 3);
    const shown = Number(p.answer.toPrecision(3)).toLocaleString("en-US");
    assert.ok(p.steps[2][1].endsWith(`= ${shown}`), p.steps[2][1]);
    assert.ok(p.result.includes(`${shown} Gbps`), p.result);
    assert.ok(!/\.\d{4,}/.test(JSON.stringify([p.steps, p.result])), JSON.stringify(p.steps));
  });
});

test("the answer counts typed in full or to three figures", () => {
  all.forEach((p) => {
    assert.ok(P.grade(p, plain(p.answer)).ok, p.text);
    assert.ok(P.grade(p, Number(p.answer.toPrecision(3)).toLocaleString("en-US")).ok, p.text);
    assert.ok(!P.grade(p, plain(p.answer * 1.02)).ok);
  });
});

test("every named mistake is a wrong answer of its own, with a note", () => {
  all.forEach((p) => {
    assert.ok(p.mistakes.length >= 5, p.text);
    p.mistakes.forEach(([wrong, note], i) => {
      const g = P.grade(p, plain(wrong));
      assert.equal(g.ok, false, `${p.text}: ${wrong}`);
      assert.ok(note.length > 20);
      // The note a student sees is the note for the first mistake their answer matches.
      const first = p.mistakes.findIndex(([value]) => Math.abs(value - wrong) <= Math.abs(value) * P.TOLERANCE);
      if (first === i) assert.equal(g.note, note);
    });
  });
});

test("the notes name the mistakes: the 24 bits, the frames, the prefix, the second screen", () => {
  const p = all.find((x) => /two /.test(x.text));
  const q = asked(p.text);
  assert.match(P.grade(p, plain(p.answer / 24)).note, /24/);
  assert.match(P.grade(p, plain(p.answer / q.fps)).note, /frame/);
  assert.match(P.grade(p, plain(p.answer * 1000)).note, /Mbps/);
  assert.match(P.grade(p, plain(p.answer * 1e9)).note, /bits per second/);
  assert.match(P.grade(p, plain(p.answer / 2)).note, /Two screens|one screen/);
});

test("at 24 Hz the two 24s share one note, which names both", () => {
  let seen = 0;
  for (let n = 0; n < 200; n++) {
    const p = P.makeProblem("bandwidth", "K7QF", n);
    if (!/at 24 Hz/.test(p.text)) continue;
    seen += 1;
    const note = P.grade(p, String(p.answer / 24)).note;
    assert.match(note, /bits/);
    assert.match(note, /frames/);
  }
  assert.ok(seen > 0);
});
