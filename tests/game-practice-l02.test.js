// Lecture 2 practice problems (theme/games/practice.js): binary, hex and octal.
// Every answer is recomputed here from the question text alone.
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../theme/games/practice.js");

const TYPES = ["bin2dec", "dec2bin", "hex2dec", "bin2hex", "hex2bin", "oct2bin"];
const CODES = ["ABCD", "K7QF", "ZZZZ", "M3XP", "2222"];
const BASE = { binary: 2, octal: 8, decimal: 10, hex: 16 };

function each(type, fn) {
  for (const code of CODES) for (let n = 0; n < 60; n++) fn(P.makeProblem(type, code, n), code, n);
}

// "Convert hex 2A to decimal." -> { from: "hex", digits: "2A", to: "decimal" }
function parse(text) {
  const m = /^Convert (binary|octal|decimal|hex) ([0-9A-F]+) to (binary|decimal|hex)\.$/.exec(text);
  assert.ok(m, `question reads as expected: ${text}`);
  return { from: m[1], digits: m[2], to: m[3] };
}

test("every Lecture 2 type exists and has a title", () => {
  for (const type of TYPES) assert.ok(P.PROBLEMS[type] && P.PROBLEMS[type].title, type);
});

test("the answer is the value of the question, in the base it asks for", () => {
  for (const type of TYPES) each(type, (p) => {
    const q = parse(p.text);
    const value = parseInt(q.digits, BASE[q.from]);
    assert.equal(p.answer, value, p.text);
    assert.equal(p.unit, q.to);
    assert.equal(p.form, q.to === "decimal" ? "whole" : q.to);
    const typed = value.toString(BASE[q.to]);
    assert.deepEqual(P.grade(p, typed), { ok: true, value, note: "" });
    assert.ok(p.result.includes(q.digits), "the result line names the question");
  });
});

test("the question never shows its own answer", () => {
  for (const type of TYPES) each(type, (p) => {
    const q = parse(p.text);
    const shown = P.FORMS[p.form].show(p.answer);
    assert.ok(!p.text.replace(q.digits, "").includes(shown), p.text);
    assert.notEqual(q.digits, shown, p.text);
  });
});

test("same code and number give the same problem; the next number differs", () => {
  for (const type of TYPES) {
    assert.deepEqual(P.makeProblem(type, "K7QF", 3), P.makeProblem(type, "K7QF", 3));
    const texts = new Set();
    for (let n = 0; n < 30; n++) texts.add(P.makeProblem(type, "K7QF", n).text);
    assert.ok(texts.size >= 15, `${type} varies (${texts.size} of 30 differ)`);
  }
});

test("binary and hex answers may be typed with spaces, leading zeros, capitals or a prefix", () => {
  const bin = P.makeProblem("hex2bin", "ABCD", 0);
  const digits = bin.answer.toString(2).padStart(8, "0");
  for (const typed of [digits, digits.slice(0, 4) + " " + digits.slice(4), "0b" + digits, "000" + digits]) {
    assert.equal(P.grade(bin, typed).ok, true, typed);
  }
  const hex = P.makeProblem("bin2hex", "ABCD", 0);
  const h = hex.answer.toString(16);
  for (const typed of [h, h.toUpperCase(), "0x" + h, " 0X" + h.toUpperCase() + " "]) {
    assert.equal(P.grade(hex, typed).ok, true, typed);
  }
});

test("these answers are exact: one off is wrong, however large the number", () => {
  for (const type of TYPES) each(type, (p) => {
    const show = P.FORMS[p.form].show;
    for (const near of [p.answer - 1, p.answer + 1]) {
      assert.equal(P.grade(p, show(near)).ok, false, `${p.text} is not ${show(near)}`);
    }
  });
});

test("text that is not in the right form is not graded, and the hint says what to type", () => {
  const bin = P.makeProblem("dec2bin", "ABCD", 0);
  for (const typed of ["", "102", "one", "1.1", "2A"]) {
    assert.deepEqual(P.grade(bin, typed), { ok: false, value: null, note: "" }, typed);
  }
  assert.match(P.hintFor(bin), /0s and 1s/);
  const hex = P.makeProblem("bin2hex", "ABCD", 0);
  for (const typed of ["", "5G", "0x", "5.B"]) assert.equal(P.grade(hex, typed).value, null, typed);
  assert.match(P.hintFor(hex), /A to F/);
  const whole = P.makeProblem("hex2dec", "ABCD", 0);
  for (const typed of ["", "2A", "4.5"]) assert.equal(P.grade(whole, typed).value, null, typed);
  assert.match(P.hintFor(P.makeProblem("convert", "ABCD", 0)), /2,500/);
});

test("named mistakes are wrong, distinct, and get their note", () => {
  for (const type of TYPES) each(type, (p) => {
    assert.ok(p.mistakes.length >= 1, `${p.text} names a mistake`);
    const values = p.mistakes.map(([v]) => v);
    assert.equal(new Set(values).size, values.length, `${p.text}: ${values}`);
    for (const [value, note] of p.mistakes) {
      assert.ok(Number.isInteger(value) && value >= 0, `${p.text}: ${value}`);
      assert.notEqual(value, p.answer);
      assert.deepEqual(P.grade(p, P.FORMS[p.form].show(value)), { ok: false, value, note });
      assert.ok(!/—/.test(note));
    }
  });
});

test("the Lecture 2 check slides' mistakes are the ones named here", () => {
  // Binary 1101: counting the 1s gives 3, reading the places backward gives 11.
  const find = (type, text) => {
    for (const code of CODES) for (let n = 0; n < 400; n++) {
      const p = P.makeProblem(type, code, n);
      if (p.text === text) return p;
    }
    return null;
  };
  const b = find("bin2dec", "Convert binary 11010 to decimal.");
  assert.ok(b, "found the problem");
  assert.equal(b.answer, 26);
  assert.match(P.grade(b, "3").note, /counts the 1s/);
  assert.match(P.grade(b, "11").note, /wrong order/);
  assert.match(P.grade(b, "11010").note, /decimal number/);
  // Hex 1A: adding gives 11, the 16s place alone gives 16, side by side gives 110.
  const h = find("hex2dec", "Convert hex 1A to decimal.");
  assert.ok(h, "found the problem");
  assert.equal(h.answer, 26);
  assert.match(P.grade(h, "11").note, /adds/);
  assert.match(P.grade(h, "16").note, /only the 16s place/);
  assert.match(P.grade(h, "110").note, /side by side/);
  assert.match(P.grade(h, "20").note, /tens/);
});

test("identify: the label decides, and every other reading of the digits is a named mistake", () => {
  const LABEL = { "0b": 2, "0o": 8, "0x": 16 };
  const seen = new Set();
  each("identify", (p) => {
    const m = /^A program shows the value (0[box])([0-9]+)\. What is it in decimal\?$/.exec(p.text);
    assert.ok(m, p.text);
    const value = parseInt(m[2], LABEL[m[1]]);
    seen.add(m[1]);
    assert.equal(p.answer, value, p.text);
    assert.equal(P.grade(p, String(value)).ok, true);
    assert.ok(p.steps[2][1].endsWith(`= ${value}`), p.steps[2][1]);
    // The digits must not give their base away: read as plain decimal, they are wrong.
    assert.ok(p.mistakes.some(([v]) => v === Number(m[2])), p.text);
    for (const [v, note] of p.mistakes) {
      assert.notEqual(v, value);
      assert.deepEqual(P.grade(p, String(v)), { ok: false, value: v, note });
      const base = { binary: 2, octal: 8, decimal: 10, hex: 16 }[/as (\w+)\./.exec(note)[1]];
      assert.equal(v, parseInt(m[2], base), note);
    }
  });
  assert.equal(seen.size, 3);
});

test("no single shortcut reaches the answer", () => {
  each("bin2dec", (p) => {
    const bits = parse(p.text).digits;
    assert.notEqual(p.answer, bits.split("1").length - 1, "counting the 1s");
    assert.ok(bits.includes("0") && bits[0] === "1");
  });
  each("hex2dec", (p) => assert.ok(/[A-F]/.test(parse(p.text).digits), "a letter digit is always there"));
  each("bin2hex", (p) => assert.ok(/[A-F]/.test(p.answer.toString(16).toUpperCase()), "the answer needs a letter"));
  let padded = 0, total = 0;
  each("hex2bin", (p) => { total += 1; if ((p.answer & 15) < 8) padded += 1; });
  assert.ok(padded > total * 0.3 && padded < total * 0.7, "about half need a padded group");
});

test("steps end at the answer and use no em dashes", () => {
  for (const type of TYPES) each(type, (p) => {
    assert.ok(p.steps.length >= 2 && p.steps.length <= 3);
    const last = p.steps[p.steps.length - 1][1].replace(/\s/g, "");
    const shown = P.FORMS[p.form].show(p.answer);
    assert.ok(last.endsWith(shown) || last.endsWith("=" + shown), `${p.text}: ${last}`);
    assert.ok(!/—/.test(JSON.stringify(p.steps) + p.result));
  });
});

test("Lecture 3 problems still take rounded decimal answers", () => {
  const p = P.makeProblem("convert", "ABCD", 0);
  assert.equal(p.form, undefined);
  assert.equal(P.grade(p, String(p.answer * 1.004)).ok, true);
});
