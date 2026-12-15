// Checks Match the Color (theme/games/match.js): targets, reading a typed code, and the
// too low / too high feedback. Run: node --test tests/game-match.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const M = require("../theme/games/match.js");

test("targets are three bytes, repeat for a seed, and differ between students", () => {
  const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const t = M.makeTarget("seed" + i);
    assert.equal(t.length, 3);
    t.forEach((b) => assert.ok(Number.isInteger(b) && b >= 0 && b <= 255));
    assert.deepEqual(M.makeTarget("seed" + i), t);
    seen.add(M.toCode(t));
  }
  assert.ok(seen.size > 490);
});

test("a typed code is read with or without the #, in either case", () => {
  assert.deepEqual(M.readCode("#4CD3E6"), [0x4c, 0xd3, 0xe6]);
  assert.deepEqual(M.readCode(" ff8000 "), [255, 128, 0]);
  for (const bad of ["", "#FFF", "#GG0000", "1234567", "red"]) assert.equal(M.readCode(bad), null);
});

test("each byte is judged on its own", () => {
  const r = M.compare([0x80, 0x80, 0x80], [0x10, 0x88, 0xa0]);
  assert.deepEqual(r.parts.map((p) => p.verdict), ["low", "close", "high"]);
  assert.deepEqual(r.parts.map((p) => p.far), [true, false, false]);
  assert.deepEqual(r.parts.map(M.verdictText), ["far too low", "close enough", "too high"]);
  assert.equal(r.matched, false);
});

test("matched means every byte is within CLOSE, and never more", () => {
  const t = [0x40, 0xc0, 0x08];
  assert.equal(M.compare(t, t).matched, true);
  assert.equal(M.compare(t, [0x40 + M.CLOSE, 0xc0 - M.CLOSE, 0x00]).matched, true);
  assert.equal(M.compare(t, [0x40 + M.CLOSE + 1, 0xc0, 0x08]).matched, false);
});

test("following the feedback always gets there, in at most eight guesses", () => {
  for (let i = 0; i < 300; i++) {
    const t = M.makeTarget("walk" + i);
    const lo = [0, 0, 0], hi = [255, 255, 255];
    let n = 0, done = false;
    while (!done) {
      const g = lo.map((l, k) => Math.floor((l + hi[k]) / 2));
      const r = M.compare(t, g); n += 1;
      r.parts.forEach((p, k) => { if (p.verdict === "low") lo[k] = g[k] + 1; if (p.verdict === "high") hi[k] = g[k] - 1; });
      done = r.matched;
      assert.ok(n <= 8);
    }
  }
});
