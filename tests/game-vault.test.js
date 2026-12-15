// The Lantern Vault (theme/games/vault.js). Every lock's byte is recomputed
// here from the clue text alone, so a clue can never disagree with its answer.
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../theme/games/vault.js");
const Play = require("../theme/games/play.js");

const CODES = [];
for (let seed = 0; seed < 400; seed++) CODES.push(Play.seedToCode(seed * 2617 + 5));

// The byte a clue asks for, read from its words.
function solve(clue) {
  let m;
  if ((m = /^This lock opens to decimal (\d+)\.$/.exec(clue))) return Number(m[1]);
  if ((m = /^This lock opens to hex ([0-9A-F]{2})\.$/.exec(clue))) return parseInt(m[1], 16);
  if ((m = /^This lock opens to octal ([0-7]{3})\.$/.exec(clue))) return parseInt(m[1], 8);
  if ((m = /^This lock opens to the (red|green|blue) byte of the color #([0-9A-F]{6})\.$/.exec(clue))) {
    const at = ["red", "green", "blue"].indexOf(m[1]) * 2;
    return parseInt(m[2].slice(at, at + 2), 16);
  }
  assert.fail(`clue reads as expected: ${clue}`);
}
const bitsOf = (value) => V.PLACES.map((p) => (value & p ? 1 : 0));
const count = (value) => bitsOf(value).filter(Boolean).length;

// Set the lanterns to a byte and try the lock.
function attempt(game, value) {
  bitsOf(value).forEach((bit, i) => { if (bit !== game.bits[i]) game = V.toggle(game, i); });
  return V.tryLock(game);
}

test("the same code gives the same locks; different codes differ", () => {
  assert.deepEqual(V.makeLocks("K7QF"), V.makeLocks("K7QF"));
  assert.deepEqual(V.makeLocks("k7qf"), V.newGame("K7QF").locks);
  const first = new Set(CODES.map((code) => V.makeLocks(code).map((l) => l.value).join(",")));
  assert.ok(first.size > CODES.length * 0.99, "locks vary from code to code");
});

test("every lock's byte is the one its clue asks for", () => {
  for (const code of CODES) for (const lock of V.makeLocks(code)) {
    assert.equal(lock.value, solve(lock.clue), `${code}: ${lock.clue}`);
    assert.ok(Number.isInteger(lock.value) && lock.value >= 1 && lock.value <= 255);
  }
});

test("three levels of three locks, in the lecture's order", () => {
  for (const code of CODES) {
    const locks = V.makeLocks(code);
    assert.equal(locks.length, V.LOCKS);
    assert.deepEqual(locks.map((l) => l.level), [1, 1, 1, 2, 2, 2, 3, 3, 3]);
    assert.deepEqual(locks.slice(0, 3).map((l) => l.kind), ["decimal", "decimal", "decimal"]);
    assert.deepEqual(locks.slice(0, 3).map((l) => count(l.value)), [2, 3, 3], "level 1 lights few lanterns");
    assert.deepEqual(locks.slice(3, 6).map((l) => l.kind), ["hex", "hex", "hex"]);
    assert.deepEqual(locks.slice(6).map((l) => l.kind).sort(), ["color", "decimal", "octal"]);
    const big = locks.slice(6).find((l) => l.kind === "decimal");
    assert.ok(big.value >= 128 && count(big.value) >= 4, "the last decimal lock uses the whole byte");
    assert.equal(new Set(locks.map((l) => l.value)).size, V.LOCKS, "no byte opens two locks");
  }
  assert.deepEqual(V.LEVELS.map((l) => l.labels), [true, false, false]);
});

test("level 3 comes in every order, and every color channel is asked for", () => {
  const orders = new Set(), channels = new Set();
  for (const code of CODES) {
    const last = V.makeLocks(code).slice(6);
    orders.add(last.map((l) => l.kind).join(","));
    channels.add(/the (\w+) byte/.exec(last.find((l) => l.kind === "color").clue)[1]);
  }
  assert.equal(orders.size, 6);
  assert.deepEqual([...channels].sort(), ["blue", "green", "red"]);
});

test("the clue never shows the lanterns, and hex clues need a letter digit", () => {
  for (const code of CODES) for (const lock of V.makeLocks(code)) {
    const bits = lock.value.toString(2).padStart(8, "0");
    assert.ok(!lock.clue.includes(bits) && !lock.clue.includes(V.show(lock.value)), lock.clue);
    if (lock.kind === "hex" || lock.kind === "color") {
      const pair = V.hexPair(lock.value);
      assert.ok(/[A-F]/.test(pair) && !pair.includes("0") && pair[0] !== pair[1], pair);
    }
    if (lock.kind === "octal") assert.match(lock.clue, /octal [1-3][1-7][1-7]\./);
  }
});

test("no shortcut opens a lock: mirror order, swapped halves, or another color byte", () => {
  for (const code of CODES) for (const lock of V.makeLocks(code)) {
    assert.notEqual(V.mirror(lock.value), lock.value, `${lock.clue} mirrored`);
    if (lock.kind === "hex" || lock.kind === "color") assert.notEqual(V.swapHalves(lock.value), lock.value);
    if (lock.kind === "color") {
      const hex = /#([0-9A-F]{6})/.exec(lock.clue)[1];
      const bytes = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
      assert.equal(new Set(bytes).size, 3, "three different bytes");
    }
  }
});

test("named mistakes are wrong bytes, distinct, and their notes are shown on that try", () => {
  const kinds = new Set();
  for (const code of CODES.slice(0, 120)) {
    const locks = V.makeLocks(code);
    locks.forEach((lock, index) => {
      assert.ok(lock.mistakes.length >= 1, lock.clue);
      const values = lock.mistakes.map(([v]) => v);
      assert.equal(new Set(values).size, values.length);
      for (const [value, note] of lock.mistakes) {
        assert.ok(Number.isInteger(value) && value >= 0 && value <= 255 && value !== lock.value);
        const game = attempt({ ...V.newGame(code), index }, value);
        assert.deepEqual(game.tried, { value, ok: false, note });
        assert.ok(!/—/.test(note));
        kinds.add(note.slice(0, 24));
      }
      assert.ok(lock.mistakes.some(([v]) => v === V.mirror(lock.value)), "mirror order is always named");
    });
  }
  assert.ok(kinds.size >= 6, "mirror, swapped halves, three color bytes, digit groups, octal as decimal");
});

test("specific mistakes: decimal digits as groups of four, octal read as decimal, the wrong color byte", () => {
  let groups = 0, octal = 0, color = 0;
  for (const code of CODES) for (const lock of V.makeLocks(code)) {
    if (lock.kind === "decimal" && lock.value >= 10 && lock.value <= 99) {
      const digits = String(lock.value);
      const wrong = parseInt(digits[0], 10) * 16 + parseInt(digits[1], 10);
      const found = lock.mistakes.find(([v]) => v === wrong);
      if (wrong !== V.mirror(lock.value)) { assert.match(found[1], /group of four/); groups += 1; }
    }
    if (lock.kind === "octal") {
      const text = /octal (\d{3})/.exec(lock.clue)[1];
      const found = lock.mistakes.find(([v]) => v === Number(text));
      if (Number(text) <= 255 && Number(text) !== V.mirror(lock.value)) { assert.match(found[1], /decimal/); octal += 1; }
    }
    if (lock.kind === "color") {
      const m = /the (\w+) byte of the color #([0-9A-F]{6})/.exec(lock.clue);
      V.CHANNELS.forEach((name, i) => {
        if (name === m[1]) return;
        const byte = parseInt(m[2].slice(i * 2, i * 2 + 2), 16);
        assert.match(lock.mistakes.find(([v]) => v === byte)[1], new RegExp(`the ${name} byte`));
        color += 1;
      });
    }
  }
  assert.ok(groups > 50 && octal > 50 && color > 500);
});

test("steps end on the lanterns and the result names them", () => {
  for (const code of CODES.slice(0, 120)) for (const lock of V.makeLocks(code)) {
    assert.ok(lock.steps.length >= 2 && lock.steps.length <= 3);
    assert.ok(lock.steps[lock.steps.length - 1][1].endsWith(V.show(lock.value)), lock.clue);
    assert.ok(lock.result.endsWith(V.show(lock.value) + "."));
    assert.ok(!/—/.test(JSON.stringify(lock)));
    if (lock.kind === "decimal") {
      const sum = /= ([\d +]+)$/.exec(lock.steps[0][1])[1].split(" + ").map(Number);
      assert.equal(sum.reduce((a, b) => a + b, 0), lock.value);
      assert.deepEqual(sum, sum.slice().sort((a, b) => b - a), "largest place first");
    }
  }
});

test("show, hexPair, mirror and valueOf", () => {
  assert.equal(V.show(37), "0010 0101");
  assert.equal(V.hexPair(175), "AF");
  assert.equal(V.mirror(1), 128);
  assert.equal(V.mirror(0b00100101), 0b10100100);
  assert.equal(V.swapHalves(0x5b), 0xb5);
  assert.equal(V.valueOf([1, 0, 1, 0, 1, 1, 1, 1]), 175);
  assert.deepEqual(V.PLACES, [128, 64, 32, 16, 8, 4, 2, 1]);
});

test("a game starts dark, and lanterns toggle one at a time", () => {
  let game = V.newGame("K7QF");
  assert.deepEqual(game.bits, [0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(game.lives, V.LIVES);
  const before = game;
  game = V.toggle(game, 7);
  assert.equal(V.valueOf(game.bits), 1);
  assert.deepEqual(before.bits, [0, 0, 0, 0, 0, 0, 0, 0], "the old state is untouched");
  game = V.toggle(V.toggle(game, 0), 7);
  assert.equal(V.valueOf(game.bits), 128);
  assert.equal(V.toggle(game, 8), game);
  assert.equal(V.toggle(game, -1), game);
});

test("playing every lock right opens all nine and wins", () => {
  for (const code of CODES.slice(0, 40)) {
    let game = V.newGame(code);
    for (let i = 0; i < V.LOCKS; i++) {
      assert.equal(game.index, i);
      game = attempt(game, solve(game.locks[i].clue));
      assert.deepEqual(game.tried, { value: game.locks[i].value, ok: true, note: "" });
      assert.equal(V.toggle(game, 0), game, "lanterns are fixed after a try");
      assert.equal(V.tryLock(game), game, "one try per lock");
      if (i < V.LOCKS - 1) {
        game = V.advance(game);
        assert.deepEqual(game.bits, [0, 0, 0, 0, 0, 0, 0, 0], "each lock starts dark");
      }
    }
    assert.ok(game.over && game.won);
    assert.equal(game.opened, V.LOCKS);
    assert.equal(game.lives, V.LIVES);
    assert.equal(V.advance(game), game);
  }
});

test("a wrong try costs a life, and three end the game", () => {
  let game = V.newGame("K7QF");
  game = V.tryLock(game); // all dark is never right
  assert.equal(game.tried.ok, false);
  assert.equal(game.lives, V.LIVES - 1);
  assert.equal(game.opened, 0);
  game = V.tryLock(V.advance(game));
  game = V.tryLock(V.advance(game));
  assert.equal(game.lives, 0);
  assert.ok(game.over && !game.won);
  assert.equal(game.index, 2);
  assert.equal(V.advance(game), game);
});

test("leaving the lanterns as they are, or lighting them all, never opens a lock", () => {
  for (const code of CODES) for (const lock of V.makeLocks(code)) {
    assert.notEqual(lock.value, 0);
    assert.notEqual(lock.value, 255);
  }
});

test("guessing does not pay: random lanterns lose in the first three locks almost always", () => {
  let finished = 0;
  for (const code of CODES) {
    const r = Play.rng("test", code, "guess");
    let game = V.newGame(code);
    while (!game.over) {
      game = attempt(game, r.int(0, 255));
      game = V.advance(game);
    }
    if (game.won) finished += 1;
    else assert.ok(game.index <= 3);
  }
  assert.equal(finished, 0);
});

test("two wrong tries still finish; the score is the locks opened", () => {
  let game = V.newGame("M3XP");
  for (let i = 0; i < V.LOCKS; i++) {
    game = i === 1 || i === 5 ? V.tryLock(game) : attempt(game, game.locks[i].value);
    game = V.advance(game);
  }
  assert.ok(game.over && game.won);
  assert.equal(game.opened, 7);
  assert.equal(game.lives, 1);
  const done = Play.completionCode(V.KIND, game.code, game.opened);
  assert.deepEqual(Play.readCompletion(V.KIND, done), { code: "M3XP", score: 7 });
  assert.equal(Play.readCompletion("bigger", done), null);
});

test("the score line says whether the vault was reached", () => {
  assert.equal(V.describeScore(9), "9 of 9 locks opened, vault reached");
  assert.equal(V.describeScore(7), "7 of 9 locks opened, vault reached");
  assert.equal(V.describeScore(6), "6 of 9 locks opened");
});
