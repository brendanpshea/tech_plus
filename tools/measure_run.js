// Measures a build-run-revise game's shortcuts: on what share of game codes each one-idea
// shortcut in tests/game-<kind>.spec.js gives a full score. Tune the game's costs until
// every share is at or under its limit, then the tests will pass.
//   node tools/measure_run.js osday         over the spec's number of codes
//   node tools/measure_run.js osday 40      over 40 codes, for a quick look
const path = require("path");
const kit = require("../tests/run-kit.js");

const [kind, count] = process.argv.slice(2);
if (!kind) { console.error("Use: node tools/measure_run.js <kind> [codes]"); process.exit(2); }
const game = require(path.join("..", "theme", "games", `${kind}.js`));
const spec = { ...require(path.join("..", "tests", `game-${kind}.spec.js`)) };
if (count) spec.codes = Number(count);

const started = Date.now();
const result = kit.measure(game, spec);
console.log(`${game.title}: ${result.codes} game codes, ${Math.round((Date.now() - started) / result.codes)} ms each\n`);
console.log("share  limit  shortcut");
let over = 0;
result.rows.forEach(([name, share, limit]) => {
  const bad = share > limit;
  if (bad) over += 1;
  console.log(`${share.toFixed(2).padStart(5)}  ${limit.toFixed(2).padStart(5)}  ${name}${bad ? "   <-- over its limit" : ""}`);
});
console.log(`\nThe first setup earns ${result.firstStars.toFixed(2)} stars on average. A best run asks ${result.questions[0]} to ${result.questions[1]} questions.`);
process.exit(over ? 1 : 0);
