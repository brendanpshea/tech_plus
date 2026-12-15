#!/usr/bin/env node
// Checks Help Desk tickets against the rules in docs/games.md, and makes the "blind"
// case sheets used to test a ticket on a reader who hasn't seen its answers.
//
//   node tools/check_tickets.js                      every ticket in the game
//   node tools/check_tickets.js path/to/ticket.js    one file (a ticket, or a list of them)
//   node tools/check_tickets.js --blind said  FILE [SEED]   cases showing only what the user says
//   node tools/check_tickets.js --blind seen  FILE [SEED]   cases showing every question and check
//   node tools/check_tickets.js --blind key   FILE [SEED]   the answers to those cases
//
// A blind sheet has more cases than causes, and some causes come up twice, so a reader
// can't work out the last answers by crossing off the ones already used.

const path = require("node:path");
const H = require("../theme/games/helpdesk.js");
const Play = require("../theme/games/play.js");

const args = process.argv.slice(2);
const load = (file) => [].concat(require(path.resolve(file)));

function describe(ticket) {
  const problems = H.audit(ticket);
  console.log(`\n${ticket.id}: "${ticket.title}" (${(ticket.causes || []).length} causes)`);
  if (problems.length) {
    problems.forEach((p) => console.log(`  ✗ ${p}`));
    return false;
  }
  console.log("  ✓ passes every rule");
  ticket.asks.forEach((ask) => {
    console.log(`  ${ask.label}`);
    ask.answers.forEach((a) => console.log(`      [${a.causes.join(", ")}] ${a.text}`));
  });
  console.log("  cause           fix   par   guessing");
  ticket.causes.forEach((c) => {
    const worked = H.par(ticket, c.id, false) - ticket.verify.minutes;
    console.log(`  ${c.id.padEnd(15)} ${String(c.minutes).padStart(3)}   ${String(worked).padStart(3)}   ${H.guessMinutes(ticket, c.id).toFixed(1).padStart(6)}`);
  });
  return true;
}

function blindCases(ticket, seed) {
  const r = Play.rng("blind", Play.seedToCode(Number(seed) || 1), ticket.id);
  const ids = ticket.causes.map((c) => c.id);
  const extra = r.shuffle(ids).slice(0, Math.max(2, Math.ceil(ids.length / 2)));
  return r.shuffle(ids.concat(extra));
}

function blind(mode, file, seed) {
  load(file).forEach((ticket) => {
    const cases = blindCases(ticket, seed);
    if (mode === "key") {
      cases.forEach((id, i) => console.log(`Case ${i + 1}: ${id} (${ticket.causes.find((c) => c.id === id).theory})`));
      return;
    }
    console.log(`TICKET: "${ticket.opening}"`);
    console.log(`SETUP: ${ticket.setup}`);
    console.log("\nPOSSIBLE CAUSES (the same list for every case, in no special order):");
    ticket.causes.map((c) => c.theory).sort().forEach((t) => console.log(`  - ${t}`));
    console.log(`\nThere are ${cases.length} separate cases below. Each is its own visit: a cause can come up more than once, or not at all.`);
    cases.forEach((id, i) => {
      console.log(`\n--- Case ${i + 1} ---`);
      console.log("What the user says:");
      ticket.asks.forEach((ask) => console.log(`  Q: ${ask.label}\n  A: ${H.answerFor(ticket, ask.id, id)}`));
      if (mode === "seen") {
        console.log("What you find when you check:");
        ticket.checks.forEach((check) => console.log(`  ${check.label}: ${H.findingFor(ticket, check.id, id)}`));
      }
    });
  });
}

if (args[0] === "--blind") {
  blind(args[1], args[2], args[3]);
} else {
  const tickets = args.length ? args.flatMap(load) : load(path.join(__dirname, "../theme/games/helpdesk-tickets.js"));
  const ok = tickets.map(describe).every(Boolean);
  console.log(ok ? `\n${tickets.length} ticket(s) pass.` : "\nSome tickets need work.");
  process.exit(ok ? 0 : 1);
}
