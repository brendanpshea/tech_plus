// Checks Spot the Computers (theme/games/spot.js) against the two rules in docs/games.md:
// every object has one clear answer, and nothing on a card gives it away.
// Run: node --test tests/game-spot.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const S = require("../theme/games/spot.js");

const GAMES = 1500;
const codes = Array.from({ length: GAMES }, (_, i) => Play.seedToCode(i * 613 + 7));
const scenes = codes.map((code) => S.makeScene(code));

// Play a list of moves: an object id marks it, "done" declares.
function play(code, moves) {
  return moves.reduce((game, move) => (move === "done" ? S.declare(game) : S.mark(game, move)), S.newGame(code));
}

test("a scene is twelve different objects: seven computers and five decoys", () => {
  scenes.forEach((scene) => {
    assert.equal(scene.length, S.COMPUTERS + S.POWERED_DECOYS + S.PLAIN_DECOYS);
    assert.equal(new Set(scene.map((o) => o.id)).size, scene.length);
    assert.equal(scene.filter((o) => o.computer).length, S.COMPUTERS);
    assert.equal(scene.filter((o) => !o.computer && o.powered).length, S.POWERED_DECOYS);
    assert.equal(scene.filter((o) => !o.computer && !o.powered).length, S.PLAIN_DECOYS);
  });
});

test("more computers than students expect: most are not the obvious ones", () => {
  scenes.forEach((scene) => {
    const obvious = scene.filter((o) => o.obvious).length;
    assert.ok(obvious >= 1 && obvious <= S.OBVIOUS_MOST);
  });
});

test("the same code gives the same scene, and different codes give different scenes", () => {
  assert.deepEqual(S.makeScene("K7QF"), S.makeScene("k7qf"));
  const key = (scene) => scene.map((o) => o.id).join(" ");
  assert.equal(new Set(scenes.slice(0, 300).map(key)).size, 300);
});

test("every object in the pools turns up in some scene", () => {
  const seen = new Set(scenes.flat().map((o) => o.id));
  S.COMPUTER_POOL.concat(S.DECOY_POOL).forEach((o) => assert.ok(seen.has(o.id), o.id));
});

test("one clear answer: every computer has all four jobs and a lecture slide behind it", () => {
  S.COMPUTER_POOL.forEach((c) => {
    assert.equal(c.jobs.length, 4, c.id);
    c.jobs.forEach((job) => assert.ok(job.length > 8 && job.endsWith("."), `${c.id}: ${job}`));
    assert.ok(c.from, c.id);
  });
});

test("one clear answer: every decoy names the jobs it lacks, and processing is always one", () => {
  const jobs = S.JOBS.map(([id]) => id);
  S.DECOY_POOL.forEach((d) => {
    assert.ok(d.lacks.includes("processing"), d.id);
    d.lacks.forEach((job) => assert.ok(jobs.includes(job), `${d.id}: ${job}`));
    assert.match(d.why, /only connects a circuit: no processing, no storage|follows no instructions/, d.id);
  });
});

test("the computers the lecture names are on the slides it says", () => {
  const fs = require("node:fs");
  const lecture = fs.readFileSync(`${__dirname}/../lectures/01-what-is-a-computer.qmd`, "utf8");
  S.COMPUTER_POOL.forEach((c) => assert.ok(lecture.includes(`## ${c.from}`), `${c.id}: no slide "${c.from}"`));
});

test("no giveaway: no card says smart, computer, or any of the four jobs", () => {
  S.COMPUTER_POOL.concat(S.DECOY_POOL).forEach((o) => {
    assert.doesNotMatch(`${o.name} ${o.does}`, /smart|comput|digital|electronic|input|output|process|storage|program|chip/i, o.id);
  });
});

test("no giveaway: computer cards and decoy cards are the same length on average", () => {
  const mean = (list) => list.reduce((sum, o) => sum + o.does.length, 0) / list.length;
  const a = mean(S.COMPUTER_POOL);
  const b = mean(S.DECOY_POOL);
  assert.ok(Math.abs(a - b) <= 5, `computers ${a.toFixed(1)}, decoys ${b.toFixed(1)}`);
  const lengths = (list) => list.map((o) => o.does.length);
  assert.ok(Math.min(...lengths(S.COMPUTER_POOL)) <= Math.max(...lengths(S.DECOY_POOL)));
  assert.ok(Math.min(...lengths(S.DECOY_POOL)) <= Math.max(...lengths(S.COMPUTER_POOL)));
});

test("no giveaway: a name does not settle it, because twins share names", () => {
  const names = (pool) => new Set(pool.map((o) => o.name));
  const shared = [...names(S.COMPUTER_POOL)].filter((name) => names(S.DECOY_POOL).has(name));
  assert.ok(shared.length >= 4, shared.join(", "));
});

test("no giveaway: computers turn up in every position about equally", () => {
  const counts = Array(12).fill(0);
  scenes.forEach((scene) => scene.forEach((o, i) => { if (o.computer) counts[i] += 1; }));
  const expected = GAMES * S.COMPUTERS / 12;
  counts.forEach((n, i) => assert.ok(Math.abs(n - expected) < expected * 0.1, `position ${i}: ${n}`));
});

test("marking all seven and saying so wins with every life", () => {
  codes.slice(0, 200).forEach((code, i) => {
    const ids = scenes[i].filter((o) => o.computer).map((o) => o.id);
    const game = play(code, [...ids, "done"]);
    assert.ok(game.over && game.won);
    assert.equal(game.lives, S.LIVES);
    assert.equal(game.found, S.COMPUTERS);
  });
});

test("finding all seven does not win until the student says so", () => {
  const ids = scenes[0].filter((o) => o.computer).map((o) => o.id);
  const game = play(codes[0], ids);
  assert.ok(!game.over && !game.won);
});

test("shortcuts lose: mark everything, mark nothing, mark whatever runs on electricity", () => {
  const POWERLESS = new Set(["paperback", "bicycle", "dial", "keylock", "timer", "scale"]);
  codes.forEach((code, i) => {
    const scene = scenes[i];
    const everything = play(code, [...scene.map((o) => o.id), "done"]);
    assert.ok(everything.over && !everything.won, `${code}: mark everything`);
    const nothing = play(code, ["done", "done", "done", "done"]);
    assert.ok(nothing.over && !nothing.won, `${code}: mark nothing`);
    const powered = play(code, [...scene.filter((o) => !POWERLESS.has(o.id)).map((o) => o.id), "done"]);
    assert.ok(powered.over && !powered.won, `${code}: mark everything electric`);
    const backwards = play(code, [...scene.map((o) => o.id).reverse(), "done"]);
    assert.ok(backwards.over && !backwards.won, `${code}: mark everything, backwards`);
  });
});

test("a decoy costs a life; saying done too early costs a life and gives no count", () => {
  const scene = scenes[0];
  const decoy = scene.find((o) => !o.computer);
  const computer = scene.find((o) => o.computer);
  let game = S.mark(S.newGame(codes[0]), decoy.id);
  assert.equal(game.lives, S.LIVES - 1);
  assert.deepEqual(game.last, { type: "mark", id: decoy.id, ok: false });
  assert.equal(S.mark(game, decoy.id), game); // marking twice does nothing
  game = S.mark(game, computer.id);
  assert.equal(game.lives, S.LIVES - 1);
  assert.equal(game.found, 1);
  game = S.declare(game);
  assert.equal(game.lives, S.LIVES - 2);
  assert.deepEqual(game.last, { type: "declare", ok: false });
  game = S.declare(game);
  assert.ok(game.over && !game.won);
  assert.equal(S.mark(game, scene.find((o) => o.computer && o.id !== computer.id).id), game);
  assert.equal(S.declare(game), game);
});

test("the completion code carries the score and reads back", () => {
  const ids = scenes[0].filter((o) => o.computer).map((o) => o.id);
  const decoy = scenes[0].find((o) => !o.computer).id;
  const won = play(codes[0], [decoy, ...ids, "done"]);
  const score = S.packScore(won);
  assert.equal(score, 72);
  assert.equal(S.describeScore(score), "all 7 computers found, with 2 of 3 lives left");
  const read = Play.readCompletion(S.KIND, Play.completionCode(S.KIND, won.code, score));
  assert.ok(read);
  const lost = play(codes[0], [ids[0], ids[1], "done", "done", "done"]);
  assert.equal(S.describeScore(S.packScore(lost)), "2 of 7 computers found");
});
