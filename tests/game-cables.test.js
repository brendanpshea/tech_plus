// Checks The Cable Drawer (theme/games/cables.js): every puzzle has exactly one connection
// that does the job, every outcome follows Lecture 5's numbers and rules, and the
// shortcuts a student might try do not win.
// Run: node --test tests/game-cables.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const C = require("../theme/games/cables.js");
const Calc = require("../theme/calc.js");

const codes = Array.from({ length: 300 }, (_, i) => Play.seedToCode((i * 7919 + 13) % Play.CODES));
const games = codes.map((code) => C.makePuzzles(code));
const puzzles = games.flat();
const ofType = (type) => puzzles.filter((z) => z.type === type);
const rateOf = (z, o) => (z.goal.rates ? z.goal.rates[o.s] : 0);
const need = (z, o) => C.needGbps(z.goal.picture, rateOf(z, o));
const linkOf = (z, o) => Math.min(z.ports[o.p].video, z.inputs[o.d].video);

test("the numbers are the lecture's", () => {
  assert.deepEqual(C.LINK, { "HDMI 1.4": 10.2, "HDMI 2.0": 18, "HDMI 2.1": 48, "DisplayPort 1.4": 32.4, "Thunderbolt 4": 40 });
  assert.deepEqual(C.USB, { "USB 2.0": 0.48, "USB 5Gbps": 5, "USB 10Gbps": 10, "USB 20Gbps": 20, "USB 40Gbps": 40 });
  assert.deepEqual(C.PIXELS, { "1080p": [1920, 1080], "4K": [3840, 2160] });
  assert.equal(C.CLOSE_CALL, Calc.CLOSE_CALL);
  // The same need as the bandwidth calculator's.
  [["1080p", 60], ["4K", 60], ["4K", 120], ["1080p", 144]].forEach(([picture, fps]) => {
    const [width, height] = C.PIXELS[picture];
    assert.equal(C.needGbps(picture, fps), Calc.bandwidth({ width, height, bits: 24, fps, screens: 1, link: 40 }).needGbps);
  });
});

test("a code always gives the same six puzzles, and other codes give others", () => {
  assert.deepEqual(C.makePuzzles("K7QF"), C.makePuzzles("k7qf"));
  assert.equal(C.makePuzzles("K7QF").length, C.ORDER.length);
  const seen = new Set(games.map((g) => JSON.stringify(g.map((z) => [z.goal.text, z.goal.rates, z.ports, z.cables, z.inputs]))));
  assert.ok(seen.size > codes.length * 0.95, `${seen.size} different games in ${codes.length}`);
  games.forEach((g) => assert.deepEqual(g.map((z) => z.type), C.ORDER));
});

test("every puzzle has exactly one connection that does the job, and it is the recorded answer", () => {
  puzzles.forEach((z) => {
    const wins = C.outcomes(z).filter((o) => o.result.ok);
    assert.equal(wins.length, 1, z.goal.text);
    const { p, c, d, s } = wins[0];
    assert.deepEqual(z.answer, { p, c, d, s });
    assert.ok(C.fair(z));
    assert.ok(wins[0].result.steps.length >= 3);
    assert.ok(z.cables.length === 4 && z.ports.length >= 1 && z.inputs.length >= 1);
  });
});

test("the cables that look alike are told apart only by their labels", () => {
  ofType("copy").forEach((z) => {
    const names = z.cables.map((cable) => cable.name);
    assert.ok(new Set(names).size < names.length, "two cables with one name");
    assert.equal(new Set(z.cables.map((cable) => cable.name + cable.label)).size, 4);
  });
  ofType("onecable").forEach((z) => {
    assert.equal(z.cables.filter((cable) => cable.name === "USB-C to USB-C cable").length, 2);
  });
});

test("no adapter cable can be plugged in backward", () => {
  puzzles.forEach((z) => z.cables.filter((cable) => cable.adapter).forEach((cable) => {
    z.ports.forEach((port) => z.inputs.forEach((input) => {
      assert.ok(!(cable.ends[1] === port.shape && cable.ends[0] === input.shape), z.goal.text);
    }));
  }));
});

test("a picture works only under two-thirds of the slower port, and no puzzle sits on that line", () => {
  puzzles.filter((z) => z.goal.rates).forEach((z) => C.outcomes(z).forEach((o) => {
    const r = o.result;
    if (r.kind === "shape" || r.kind === "signal" || r.kind === "no-sound" || r.kind === "cable-no-video") return;
    const share = need(z, o) / linkOf(z, o);
    assert.ok(Math.abs(share / C.CLOSE_CALL - 1) >= C.MARGIN, `${z.goal.text}: ${share}`);
    if (r.kind === "too-much") assert.ok(share > 1);
    else if (r.kind === "close") assert.ok(share > C.CLOSE_CALL && share <= 1);
    else assert.ok(share <= C.CLOSE_CALL, `${r.kind} ${share}`);
    // The calculator gives the same verdict.
    const [width, height] = C.PIXELS[z.goal.picture];
    const verdict = Calc.bandwidth({ width, height, bits: 24, fps: rateOf(z, o), screens: 1, link: linkOf(z, o) }).verdict;
    assert.equal(/Too much/.test(JSON.stringify(verdict)), r.kind === "too-much");
    assert.equal(/Close call/.test(JSON.stringify(verdict)), r.kind === "close");
  }));
});

test("the answer to a picture puzzle is the highest rate on the list that fits anywhere", () => {
  puzzles.filter((z) => z.goal.rates && z.goal.rates.length > 1).forEach((z) => {
    assert.equal(z.goal.rates.length, 3);
    const best = rateOf(z, z.answer);
    C.outcomes(z).forEach((o) => {
      if (o.result.kind === "lower") assert.ok(rateOf(z, o) < best);
      if (rateOf(z, o) > best) assert.ok(!o.result.ok && o.result.kind !== "lower");
    });
  });
});

test("each of the three rates is the answer about as often as the others", () => {
  ["picture", "onecable"].forEach((type) => {
    const counts = [0, 0, 0];
    ofType(type).forEach((z) => { counts[z.answer.s] += 1; });
    const total = counts.reduce((a, b) => a + b);
    counts.forEach((n) => assert.ok(n / total > 0.22 && n / total < 0.45, `${type}: ${counts}`));
  });
});

test("signal: no icon means no video, VGA carries no sound, and only Thunderbolt charges", () => {
  puzzles.filter((z) => z.goal.rates).forEach((z) => C.outcomes(z).forEach((o) => {
    const port = z.ports[o.p], cable = z.cables[o.c], input = z.inputs[o.d];
    if (o.result.kind === "shape") return;
    if (port.shape === "USB-C" && !port.thunderbolt) assert.equal(o.result.kind, "signal");
    if (port.shape === "VGA") assert.equal(o.result.kind, "no-sound");
    if (o.result.ok && z.type === "onecable") assert.ok(port.thunderbolt && cable.thunderbolt && input.thunderbolt);
    if (o.result.ok && z.type === "sound") assert.ok(port.shape === "HDMI" && input.shape === "HDMI");
    if (z.type === "onecable" && port.shape === "HDMI") assert.ok(["no-power", "close", "too-much"].includes(o.result.kind));
  }));
});

test("a copy runs at the speed of its slowest part, and its time is size x 8 / speed", () => {
  ofType("copy").forEach((z) => {
    const fitting = C.outcomes(z).filter((o) => o.result.kind !== "shape");
    assert.ok(fitting.length >= 3);
    fitting.forEach((o) => {
      const speed = Math.min(z.ports[o.p].data, z.cables[o.c].data, z.inputs[o.d].data);
      assert.equal(o.result.speed, speed);
      assert.equal(o.result.seconds, (z.goal.gb * 8) / speed);
      assert.equal(o.result.ok, o.result.seconds <= z.goal.limit);
      // No copy is near the time limit: the answer beats it by 25%, the rest miss by 25%.
      assert.ok(o.result.ok ? o.result.seconds * 1.25 <= z.goal.limit : o.result.seconds >= z.goal.limit * 1.25, z.goal.text);
    });
    assert.ok(z.kinds.includes("slow-cable") || z.kinds.includes("slow-port"));
  });
  // The cable is sometimes the slowest part and the port is sometimes: both mistakes are on offer.
  const both = ofType("copy").filter((z) => z.kinds.includes("slow-cable") && z.kinds.includes("slow-port"));
  assert.ok(both.length > ofType("copy").length * 0.4);
});

test("what the student reads before choosing doesn't give the answer away", () => {
  puzzles.forEach((z) => {
    const shown = JSON.stringify([z.goal.text, z.ports.map((x) => x.name), z.inputs.map((x) => x.name), z.cables.map((x) => [x.name, x.label])]);
    assert.ok(!/Gbps is|fits|too much|close call|seconds\)/i.test(shown.replace("that fits with room to spare", "")), shown);
    assert.ok(!/\u2014/.test(shown + JSON.stringify(C.outcomes(z).map((o) => o.result))), "no em dashes");
  });
});

// ---- Shortcuts. Each orders the connections that fit, tries its favorite, then the next.
const NEWNESS = { "USB-C": 5, DisplayPort: 4, HDMI: 3, "USB-A": 2, VGA: 1 };
const speedOf = (x) => x.video || x.data || (x.thunderbolt ? 40 : 0);
const fitting = (z) => C.outcomes(z).filter((o) => o.result.kind !== "shape");
const by = (score) => (z) => fitting(z).map((o, i) => [score(z, o), i, o]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[2]);
const SHORTCUTS = {
  "the first cable": (z) => fitting(z).sort((a, b) => a.c - b.c),
  "the newest connector": by((z, o) => NEWNESS[z.ports[o.p].shape] + NEWNESS[z.inputs[o.d].shape] + rateOf(z, o) / 1e4),
  "anything Thunderbolt": by((z, o) => (z.ports[o.p].thunderbolt ? 2 : 0) + (z.cables[o.c].thunderbolt ? 2 : 0) + (z.inputs[o.d].thunderbolt ? 1 : 0) + rateOf(z, o) / 1e4),
  "the fastest label on a cable": by((z, o) => speedOf(z.cables[o.c]) + rateOf(z, o) / 1e4),
  "the highest refresh rate": by((z, o) => rateOf(z, o)),
  "the lowest refresh rate": by((z, o) => -rateOf(z, o)),
};

function play(code, order) {
  let game = C.newGame(code);
  let firstTry = 0;
  while (!game.over) {
    const list = order(game.puzzles[game.index]);
    for (let i = 0; !game.over && !game.cleared; i++) {
      game = C.plug(game, list[i].p, list[i].c, list[i].d, list[i].s);
    }
    if (game.cleared && game.tried.length === 0) firstTry += 1;
    if (!game.over) game = C.advance(game);
  }
  return { game, firstTry };
}

test("the shortcuts don't win", () => {
  Object.entries(SHORTCUTS).forEach(([name, order]) => {
    const results = codes.map((code) => play(code, order));
    const won = results.filter((x) => x.game.won).length / codes.length;
    assert.ok(won < 0.06, `"${name}" finishes ${Math.round(won * 100)}% of games`);
  });
});

test("even the fastest of everything, without the arithmetic, loses most games", () => {
  const order = by((z, o) => speedOf(z.ports[o.p]) + speedOf(z.cables[o.c]) + speedOf(z.inputs[o.d]) + rateOf(z, o) / 1e4);
  const won = codes.filter((code) => play(code, order).game.won).length / codes.length;
  assert.ok(won < 0.35, `finishes ${Math.round(won * 100)}% of games`);
});

test("a student who works each puzzle out wins every game without losing a life", () => {
  codes.slice(0, 60).forEach((code) => {
    const { game, firstTry } = play(code, (z) => [z.answer]);
    assert.ok(game.won && game.lives === C.LIVES);
    assert.equal(firstTry, C.ORDER.length);
    assert.equal(C.packScore(game), 66);
    const done = Play.readCompletion(C.KIND, Play.completionCode(C.KIND, code, C.packScore(game)));
    assert.ok(done && done.score === 66, JSON.stringify(done));
    assert.match(C.describeScore(66), /6 of 6 puzzles solved, 6 on the first try, game finished/);
  });
});

test("a wrong connection costs a life once; three end the game", () => {
  let game = C.newGame("K7QF");
  const z = game.puzzles[0];
  const wrong = C.outcomes(z).filter((o) => !o.result.ok);
  game = C.plug(game, wrong[0].p, wrong[0].c, wrong[0].d, wrong[0].s);
  assert.equal(game.lives, C.LIVES - 1);
  game = C.plug(game, wrong[0].p, wrong[0].c, wrong[0].d, wrong[0].s);
  assert.equal(game.lives, C.LIVES - 1, "the same wrong connection again costs nothing more");
  game = C.plug(game, wrong[1].p, wrong[1].c, wrong[1].d, wrong[1].s);
  game = C.plug(game, wrong[2].p, wrong[2].c, wrong[2].d, wrong[2].s);
  assert.ok(game.over && !game.won && game.lives === 0);
  assert.equal(C.plug(game, z.answer.p, z.answer.c, z.answer.d, z.answer.s), game);
  assert.equal(C.packScore(game), 0);
});
