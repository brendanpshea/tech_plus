// Checks the build-run-revise shell (theme/games/run.js) with a tiny game of its own:
// a run is played to the end by a chooser, the best run is kept, and a broken game is caught.
// Run: node --test tests/game-run.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Run = require("../theme/games/run.js");

// A toy game: the setup is a number; the run asks two questions; the total is their sum.
const toy = {
  KIND: "toy", MAX_STARS: 2,
  play(scenario, setup, choices) {
    const log = [{ time: 540, text: `Start with ${setup.n}.`, kind: "info" }];
    const options = [{ id: "one", label: "Add one" }, { id: "two", label: "Add two" }];
    if (choices.length < 2) return { log, pending: { title: "Add", text: "How much?", table: null, options }, done: false, totals: null };
    const sum = setup.n + choices.reduce((a, c) => a + (c === "one" ? 1 : 2), 0);
    return { log, pending: null, done: true, totals: { sum } };
  },
  stars: (scenario, totals) => (totals.sum >= scenario.goal ? 2 : totals.sum >= scenario.goal - 1 ? 1 : 0),
};

test("a run is played to its end, and the choices made are kept", () => {
  const result = Run.runAll(toy, { goal: 5 }, { n: 1 }, () => "two");
  assert.equal(result.done, true);
  assert.deepEqual(result.choices, ["two", "two"]);
  assert.equal(result.totals.sum, 5);
});

test("the chooser sees each question and the log so far", () => {
  const seen = [];
  Run.runAll(toy, { goal: 5 }, { n: 1 }, (pending, log) => { seen.push([pending.title, log.length]); return "one"; });
  assert.deepEqual(seen, [["Add", 1], ["Add", 1]]);
});

test("an answer that is not one of the options is refused", () => {
  assert.throws(() => Run.runAll(toy, { goal: 5 }, { n: 1 }, () => "three"), /not one of the options/);
});

test("a run that never ends is caught", () => {
  const endless = { play: () => ({ log: [], pending: { title: "", text: "", table: null, options: [{ id: "a", label: "a" }] }, done: false, totals: null }) };
  assert.throws(() => Run.runAll(endless, {}, {}, () => "a", 10), /too many questions/);
  const stuck = { play: () => ({ log: [], pending: null, done: false, totals: null }) };
  assert.throws(() => Run.runAll(stuck, {}, {}, () => "a"), /stopped without a question/);
});

test("progress counts every run and keeps the best one", () => {
  const scenario = { goal: 5 };
  let progress = Run.newProgress();
  progress = Run.record(toy, scenario, progress, { sum: 4 });
  assert.deepEqual({ runs: progress.runs, stars: progress.best.stars, run: progress.best.run }, { runs: 1, stars: 1, run: 1 });
  progress = Run.record(toy, scenario, progress, { sum: 3 });
  assert.deepEqual({ runs: progress.runs, stars: progress.best.stars, run: progress.best.run }, { runs: 2, stars: 1, run: 1 });
  progress = Run.record(toy, scenario, progress, { sum: 6 });
  assert.deepEqual({ runs: progress.runs, stars: progress.best.stars, run: progress.best.run }, { runs: 3, stars: 2, run: 3 });
});

test("times are written as a clock", () => {
  assert.equal(Run.clock(540), "9:00");
  assert.equal(Run.clock(14 * 60 + 5), "14:05");
});
