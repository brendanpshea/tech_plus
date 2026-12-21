// Play a build-run-revise game (theme/games/run.js) in a terminal, without a browser. For
// playtests: a first-time player, or a simulated one, sees what the page would show.
//
//   node tools/play_run.js osday K7QF                     the setting and the first setup
//   node tools/play_run.js osday K7QF setup.json          run the day with that setup
//   node tools/play_run.js osday K7QF setup.json wait end:mail
//                                                         the same, answering the run's
//                                                         questions in order
// A run stops at each question it has no answer for and prints the options' ids.
const fs = require("fs");
const path = require("path");
const Run = require("../theme/games/run.js");

const [kind, code, setupFile, ...choices] = process.argv.slice(2);
if (!kind || !code) {
  console.error("Use: node tools/play_run.js <kind> <game code> [setup.json] [answers...]");
  process.exit(2);
}
const game = require(path.join("..", "theme", "games", `${kind}.js`));
const scenario = game.newScenario(code);

if (!setupFile) {
  console.log(`${game.title}, game ${scenario.code}\n`);
  console.log(game.brief(scenario));
  console.log("\nThe setup as it is now:\n" + JSON.stringify(game.firstSetup(scenario), null, 1));
  process.exit(0);
}

const setup = JSON.parse(fs.readFileSync(setupFile, "utf8"));
// Play the answers one at a time, so a wrong id is named and not passed to the game.
let result = game.play(scenario, setup, []);
for (let i = 0; i < choices.length && result.pending; i++) {
  if (!result.pending.options.some((o) => o.id === choices[i])) {
    console.error(`"${choices[i]}" is not an answer to question ${i + 1} ("${result.pending.title}"). Its answers: ${result.pending.options.map((o) => o.id).join(", ")}`);
    process.exit(2);
  }
  result = game.play(scenario, setup, choices.slice(0, i + 1));
}
result.log.forEach((line) => console.log(`${(line.time === null || line.time === undefined ? "" : Run.clock(line.time)).padStart(5)}  ${line.text}`));
if (result.pending) {
  const p = result.pending;
  console.log(`\nQUESTION. ${p.title}\n${p.text}`);
  if (p.table) {
    console.log(p.table.columns.join(" | "));
    p.table.rows.forEach((row) => console.log(row.join(" | ")));
  }
  console.log("Answer with one of:");
  p.options.forEach((o) => console.log(`  ${o.id.padEnd(14)} ${o.label}`));
} else {
  const stars = game.stars(scenario, result.totals);
  console.log(`\nTHE DAY IS OVER: ${game.describeScore(stars)}.`);
  game.summary(scenario, result.totals).forEach((row) => console.log(`  ${row.ok ? "ok " : "NOT"} ${row.label}: ${row.value} ${row.note || ""}`));
}
