// Checks the games' shared pieces (theme/games/play.js). Run: node --test tests/game-play.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");

test("a game code is four characters, with none that are easy to misread", () => {
  assert.equal(Play.CODE_LENGTH, 4);
  assert.equal(Play.ALPHABET.length, 32);
  assert.ok(!/[IO01]/.test(Play.ALPHABET));
  for (let i = 0; i < 200; i++) assert.match(Play.randomCode(), /^[A-HJ-NP-Z2-9]{4}$/);
});

test("codes and seeds turn into each other", () => {
  [0, 1, 31, 32, 12345, Play.CODES - 1].forEach((seed) => {
    assert.equal(Play.codeToSeed(Play.seedToCode(seed)), seed);
  });
  assert.equal(Play.codeToSeed(" k7qf "), Play.codeToSeed("K7QF"));
});

test("text that isn't a game code is turned away", () => {
  ["", "K7Q", "K7QFX", "K7Q0", "K7QI", "K7-F"].forEach((text) => assert.equal(Play.codeToSeed(text), null));
});

test("the same game and code give the same random numbers; anything else gives others", () => {
  const draw = (kind, code, stream) => { const r = Play.rng(kind, code, stream); return [r.next(), r.next(), r.next()]; };
  assert.deepEqual(draw("bigger", "K7QF", "rounds"), draw("bigger", "k7qf", "rounds"));
  assert.notDeepEqual(draw("bigger", "K7QF", "rounds"), draw("bigger", "K7QG", "rounds"));
  assert.notDeepEqual(draw("bigger", "K7QF", "rounds"), draw("helpdesk", "K7QF", "rounds"));
  assert.notDeepEqual(draw("bigger", "K7QF", "rounds"), draw("bigger", "K7QF", "other"));
});

test("the random helpers stay in range and keep every item", () => {
  const r = Play.rng("test", "ABCD", "");
  for (let i = 0; i < 500; i++) {
    const n = r.int(3, 7);
    assert.ok(Number.isInteger(n) && n >= 3 && n <= 7);
    const x = r.between(1.25, 2);
    assert.ok(x >= 1.25 && x <= 2);
  }
  assert.deepEqual(r.shuffle([1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
  const heads = Array.from({ length: 4000 }, () => r.chance(0.5)).filter(Boolean).length;
  assert.ok(heads > 1800 && heads < 2200);
});

test("a completion code carries the game code and the score, and can be read back", () => {
  const done = Play.completionCode("bigger", "k7qf", 11);
  assert.match(done, /^K7QF-11-[A-HJ-NP-Z2-9]{3}$/);
  assert.deepEqual(Play.readCompletion("bigger", done), { code: "K7QF", score: 11 });
  assert.deepEqual(Play.readCompletion("bigger", ` ${done.toLowerCase()} `), { code: "K7QF", score: 11 });
});

test("a changed score, a changed code, or another game's code is turned away", () => {
  const done = Play.completionCode("bigger", "K7QF", 9);
  const [code, , check] = done.split("-");
  assert.equal(Play.readCompletion("bigger", `${code}-12-${check}`), null);
  assert.equal(Play.readCompletion("bigger", `K7QG-9-${check}`), null);
  assert.equal(Play.readCompletion("helpdesk", done), null);
  ["", "K7QF", "K7QF-9", "K7QF-x-ABC", "hello-there-friend"].forEach((text) => assert.equal(Play.readCompletion("bigger", text), null));
});
