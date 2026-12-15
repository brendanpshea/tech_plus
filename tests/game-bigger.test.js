// Checks Bigger or Faster? (theme/games/bigger.js) against the two rules in docs/games.md:
// every round has one clear answer, and no shortcut gives it away.
// Run: node --test tests/game-bigger.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const B = require("../theme/games/bigger.js");

const GAMES = 1500;
const codes = Array.from({ length: GAMES }, (_, i) => Play.seedToCode(i * 613 + 7));
const games = codes.map((code) => B.makeRounds(code));
const rounds = games.flat();

// "2,500 MB" -> bytes; "40 Mbps" -> bits per second; "3.2 GHz" -> hertz.
const SIZES = { K: 1e3, M: 1e6, G: 1e9, T: 1e12, P: 1e15 };
function amount(text) {
  const m = /([\d.,]+) ([KMGTP])(B\/s|bps|B|Hz)/.exec(text);
  assert.ok(m, `can't read "${text}"`);
  return { n: Number(m[1].replace(/,/g, "")), value: Number(m[1].replace(/,/g, "")) * SIZES[m[2]], unit: m[3] };
}

test("a game is 12 rounds in three levels of four", () => {
  games.slice(0, 50).forEach((game) => {
    assert.equal(game.length, B.ROUNDS);
    assert.deepEqual(game.map((r) => r.level), [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    assert.ok(game.slice(8).some((r) => r.type === "download"));
    assert.ok(game.slice(4).some((r) => r.type === "bits"));
  });
});

test("the same code gives the same game, and different codes give different games", () => {
  assert.deepEqual(B.makeRounds("K7QF"), B.makeRounds("k7qf"));
  const first = (code) => B.makeRounds(code).map((r) => r.cards.map((c) => c.main).join("/")).join(" ");
  assert.equal(new Set(codes.slice(0, 300).map(first)).size, 300);
});

test("one clear answer: the two sides always differ by at least 20%", () => {
  rounds.forEach((r) => assert.ok(r.ratio >= B.MIN_GAP - 1e-9, `${r.cards[0].main} / ${r.cards[1].main}: ${r.ratio}`));
});

test("later levels are closer calls than earlier ones", () => {
  const mean = (level) => { const list = rounds.filter((r) => r.level === level); return list.reduce((s, r) => s + r.ratio, 0) / list.length; };
  assert.ok(mean(1) > mean(2) && mean(2) > mean(3));
  assert.ok(mean(3) < 2);
});

test("the answer is checked again here, from the words on the cards", () => {
  rounds.forEach((r) => {
    const [a, b] = r.cards;
    let values;
    if (r.type === "units") {
      values = [amount(a.main).value, amount(b.main).value];
    } else if (r.type === "bits") {
      values = [a, b].map((c) => { const x = amount(c.main); return x.unit === "bps" ? x.value / 8 : x.value; });
    } else if (r.type === "collection") {
      values = [a, b].map((c) => Number(/^[\d,]+/.exec(c.main)[0].replace(/,/g, "")) * amount(c.sub).value);
    } else {
      // The download that takes fewer seconds wins, so compare the times upside down.
      values = [a, b].map((c) => 1 / ((amount(c.main).value * 8) / amount(c.sub).value));
    }
    assert.equal(values[0] > values[1] ? 0 : 1, r.answer, `${a.main} ${a.sub} / ${b.main} ${b.sub}`);
    assert.ok(Math.abs(Math.max(...values) / Math.min(...values) - r.ratio) < 1e-6);
  });
});

test("the two cards of a round have the same form", () => {
  rounds.forEach((r) => {
    assert.equal(!!r.cards[0].sub, !!r.cards[1].sub);
    if (r.type === "units") assert.equal(r.cards[0].sub, r.cards[1].sub);
    assert.notEqual(r.cards[0].main, r.cards[1].main);
  });
});

test("the numbers are round: no long decimals on a card or in the steps", () => {
  rounds.forEach((r) => {
    const texts = [...r.cards.map((c) => `${c.main} ${c.sub}`), ...r.steps.map((s) => s[1])];
    texts.forEach((t) => assert.ok(!/\.\d{4,}/.test(t), t));
    r.cards.forEach((c) => assert.ok(!/\d\.\d{3,}/.test(c.main), c.main));
  });
});

test("clock rounds stay in the range of real processors", () => {
  rounds.filter((r) => r.family === "clock").forEach((r) => r.cards.forEach((c) => {
    const hz = amount(c.main).value;
    assert.ok(hz >= 3e8 && hz <= 6e9, c.main);
  }));
});

test("the steps end by comparing, and the result names the winning card", () => {
  rounds.forEach((r) => {
    assert.ok(r.steps.length >= 2 && r.steps.length <= 5);
    assert.equal(r.steps[r.steps.length - 1][0], "Compare");
    const winner = r.cards[r.answer].main.replace(/^An? /, "");
    assert.ok(r.result.includes(winner), `${r.result} / ${winner}`);
  });
});

test("no giveaway: the answer is as often the first card as the second", () => {
  const first = rounds.filter((r) => r.answer === 0).length / rounds.length;
  assert.ok(first > 0.47 && first < 0.53, String(first));
});

test("no giveaway: each shortcut is right only about half the time", () => {
  const tally = {};
  rounds.forEach((r) => Object.entries(r.naive).forEach(([name, pick]) => {
    const key = `${r.type}${r.mismatch ? "-mismatch" : ""}:${name}`;
    tally[key] = tally[key] || [0, 0];
    tally[key][0] += pick === r.answer ? 1 : 0;
    tally[key][1] += 1;
  }));
  assert.deepEqual(Object.keys(tally).sort(), [
    "bits-mismatch:number", "bits-mismatch:sameUnit", "bits:number", "bits:sameUnit",
    "collection:count", "collection:each", "download:size", "download:speed", "units:number"]);
  Object.entries(tally).forEach(([key, [right, total]]) => {
    const rate = right / total;
    assert.ok(rate > 0.44 && rate < 0.56, `${key} is right ${(rate * 100).toFixed(1)}% of the time`);
  });
});

test("every round records the shortcuts that pick the wrong card, with a note for each", () => {
  rounds.forEach((r) => {
    Object.entries(r.naive).forEach(([name, pick]) => assert.equal(r.traps.includes(name), pick !== r.answer));
    r.traps.forEach((name) => assert.ok(B.TRAP_NOTES[name]));
    if (r.traps.length) assert.ok(B.trapNote(r).length > 20);
  });
});

test("no giveaway: a student who plays by shortcuts, or by chance, almost never finishes", () => {
  const play = (pick) => games.filter((game, i) => {
    let state = B.newGame(codes[i]);
    while (!state.over) {
      state = B.choose(state, pick(state.rounds[state.index], state.index, i));
      state = B.advance(state);
    }
    return state.won;
  }).length / GAMES;
  const coin = Play.rng("test", "CPQN", "coin");
  const strategies = {
    "the bigger number": (r) => { const n = r.cards.map((c) => Number(/[\d.,]+/.exec(c.main)[0].replace(/,/g, ""))); return n[0] > n[1] ? 0 : 1; },
    "the first card": () => 0,
    "a coin flip": () => (coin.chance(0.5) ? 0 : 1),
    "bits are bytes, and other shortcuts": (r) => r.naive[Object.keys(r.naive).pop()],
  };
  Object.entries(strategies).forEach(([name, pick]) => {
    const won = play(pick);
    assert.ok(won < 0.06, `"${name}" finishes ${(won * 100).toFixed(1)}% of games`);
  });
});

test("a right pick scores and builds the streak; a wrong pick costs a life and ends the streak", () => {
  let game = B.newGame("K7QF");
  const right = () => game.rounds[game.index].answer;
  game = B.choose(game, right());
  assert.deepEqual([game.correct, game.streak, game.lives, game.picked !== null], [1, 1, 3, true]);
  assert.equal(B.choose(game, 1 - right()), game, "a second pick in the same round changes nothing");
  game = B.advance(game);
  assert.deepEqual([game.index, game.picked], [1, null]);
  game = B.advance(game);
  assert.equal(game.index, 1, "can't move on before picking");
  game = B.choose(game, 1 - right());
  assert.deepEqual([game.correct, game.streak, game.best, game.lives], [1, 0, 1, 2]);
});

test("three wrong picks end the game; twelve rounds with a life left win it", () => {
  let lost = B.newGame("ABCD");
  for (let i = 0; i < 3; i++) { lost = B.choose(lost, 1 - lost.rounds[lost.index].answer); lost = B.advance(lost); }
  assert.deepEqual([lost.over, lost.won, lost.lives, lost.index], [true, false, 0, 2]);
  assert.equal(B.choose(lost, 0), lost);

  let won = B.newGame("ABCD");
  while (!won.over) {
    const wrongOnPurpose = won.index === 3 || won.index === 7;
    const answer = won.rounds[won.index].answer;
    won = B.advance(B.choose(won, wrongOnPurpose ? 1 - answer : answer));
  }
  assert.deepEqual([won.won, won.correct, won.lives, won.index], [true, 10, 1, 11]);
  assert.equal(B.describeScore(10), "10 of 12 right, all rounds finished");
  assert.equal(B.describeScore(9), "9 of 12 right");
});

test("round numbers: clean() and fileSize()", () => {
  assert.equal(B.clean(1234), 1200);
  assert.equal(B.clean(0.27), 0.25);
  assert.equal(B.clean(95), 100);
  assert.equal(B.fmt(900000), "900,000");
  assert.equal(B.fmt(62.5), "62.5");
  assert.equal(B.fileSize(1200).text, "1.2 GB");
  assert.equal(B.fileSize(300).text, "300 MB");
  assert.equal(B.fileSize(93.75), null);
});
