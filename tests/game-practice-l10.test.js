// Lecture 10's practice problem ("ipcheck"): the address is checked again here.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");


const all = Array.from({ length: 1000 }, (_, i) => P.makeProblem("ipcheck", Play.seedToCode(i * 977 + 3), i % 3));
const ok = (p, text) => assert.equal(P.grade(p, text).ok, true, `${p.text} ${p.path || ""}: ${text}`);
const noted = (p, text, pattern) => {
  const graded = P.grade(p, String(text));
  assert.equal(graded.ok, false, `${p.text} ${p.path || ""}: ${text}`);
  assert.match(graded.note, pattern, `${p.text} ${p.path || ""}: ${text}`);
};
const values = (p) => {
  const v = p.mistakes.map(([x]) => x);
  assert.equal(new Set(v).size, v.length, `${p.text}: repeated mistake`);
  assert.ok(!v.includes(p.answer), p.text);
};

test("the answer, the harmless typing, and each named mistake", () => {
  const seen = { valid: 0, big: 0, three: 0, five: 0, n255: 0, n0: 0 };
  all.forEach((p) => {
    const parts = p.path.split(".");
    parts.forEach((part) => assert.match(part, /^(0|[1-9]\d*)$/, p.path)); // no leading zeros
    const bad = parts.map((x, i) => (Number(x) > 255 ? i + 1 : 0)).filter(Boolean);
    assert.ok(bad.length <= 1 && (parts.length === 4 || bad.length === 0), p.path); // one fault at most
    const answer = parts.length < 4 ? 4 : parts.length > 4 ? 5 : bad[0] || 0;
    assert.ok([3, 4, 5].includes(parts.length), p.path);
    assert.equal(p.answer, answer, p.path);
    seen[parts.length === 3 ? "three" : parts.length === 5 ? "five" : bad.length ? "big" : "valid"] += 1;
    values(p);
    [String(answer), ` ${answer} `].forEach((t) => ok(p, t));
    parts.slice(0, 4).forEach((x, i) => {
      if (x === "255") { seen.n255 += 1; noted(p, i + 1, /255 is allowed/); }
      if (x === "0") { seen.n0 += 1; noted(p, i + 1, /0 is allowed/); }
    });
    if (parts.length !== 4) noted(p, 0, /Count the parts/);
    else if (bad.length) noted(p, 0, /above|255/);
  });
  Object.entries(seen).forEach(([kind, n]) => assert.ok(n > 80, `${kind}: ${n}`));
});
