#!/usr/bin/env node
// Checks the cases of "The Message That Never Arrived" (theme/games/lostmsg.js) against the
// rules in docs/games.md, measures the shortcuts, and plays a case in a terminal.
//
//   node tools/check_cases.js [COUNT]           audit COUNT game codes (2,000), then print how
//                                               often each way of playing earns the top mark
//   node tools/check_cases.js --play CODE [ACTIONS...]   play one case; shows only what the page
//                                               shows. Actions, in order:
//                                                 settings:laptop      a look
//                                                 ping:laptop>ADDRESS  a ping
//                                                 report:PLACE:FIX     file a report
//                                                 answer:ID            answer the owner
//   node tools/check_cases.js --key CODE        the faults, the shortest route, the target time
//
// The cases are drawn by code, so the audit checks the drawn network, not written text.

const M = require("../theme/games/lostmsg.js");
const Play = require("../theme/games/play.js");

// Codes spread over all 1,048,576: 331 shares no factor with the number of codes.
const codeAt = (i) => Play.seedToCode(i * 331 * 211 + 5);
const DEVICES = M.PLACES.map((p) => p.id);
const PEOPLE_MUST_NOT_SAY = ["address", "dns", "dhcp", "port", "pop3", "imap", "smtp", "server", "directory", "desktop", "encrypt", "protocol"];

// ---- The audit: every problem with one code's case, as sentences ----

function audit(code) {
  const problems = [];
  const need = (ok, text) => { if (!ok) problems.push(`${code}: ${text}`); };
  const game = M.newGame(code);
  const net = game.net;
  const faults = M.faultsIn(net);

  // The faults that were drawn are the faults that are there, and they stop the message.
  const kinds = game.scenario.drawn.map((k) => (k.startsWith("clash") ? "clash" : k)).sort();
  need(JSON.stringify(kinds) === JSON.stringify(faults.map((f) => f.kind).sort()), `drew ${kinds}, but the network shows ${faults.map((f) => f.kind)}.`);
  need(!M.arrives(net), "the message arrives, so nothing is wrong.");

  // One judge: of all the reports, only the ones that name a fault are right.
  const pairs = DEVICES.flatMap((place) => M.FIXES.map((f) => ({ place, fix: f.id })));
  const right = pairs.filter((p) => faults.some((f) => f.place === p.place && f.fix === p.fix));
  need(right.length === faults.length, `${right.length} right reports for ${faults.length} faults.`);

  // Fixing the faults, in either order, delivers the message and leaves nothing wrong.
  [faults, faults.slice().reverse()].forEach((order) => {
    const end = order.reduce((n, f) => M.applyFix(n, f), net);
    need(M.arrives(end) && !M.faultsIn(end).length, "putting every fault right does not deliver the message.");
  });
  // Each fault that is not "readable" stops the message by itself.
  faults.filter((f) => f.kind !== "readable").forEach((f) => {
    const only = faults.filter((x) => x !== f).reduce((n, x) => M.applyFix(n, x), net);
    need(!M.arrives(only), `the message arrives with "${f.kind}" still there.`);
  });

  // The tools agree with each other. Two looks never give two values for one thing.
  const out = Object.fromEntries(M.LOOKS.map((id) => [id, M.look(net, id)]));
  const mail = out["settings:mail"].data.ip;
  const lent = out["lent:office"].data.lent;
  need(new Set(lent.map((x) => x.ip)).size === lent.length, "the DHCP server lent one address twice.");
  DEVICES.forEach((id) => {
    const s = out[`settings:${id}`].data;
    const loan = lent.find((x) => x.mac === s.mac);
    need(s.dhcp ? loan && loan.ip === s.ip : !loan, `${id}: its settings and the DHCP server's list disagree.`);
  });
  M.CLIENTS.forEach((id) => need(out[`lookup:${id}`].data.server === out[`settings:${id}`].data.dns, `${id}: nslookup asks another DNS server than its settings name.`));
  const rows = out["packets:mail"].data.rows;
  const ips = DEVICES.map((id) => out[`settings:${id}`].data.ip);
  rows.forEach((x) => need(x.to === mail && ips.includes(x.from), "a captured packet has an address that no device has."));
  need(rows.length >= 2 && rows.length <= 12, `${rows.length} rows of packets.`);
  const mailRow = rows.find((x) => x.time === "14:10");
  const send = out["account:laptop"].data.send;
  if (mailRow) need(mailRow.port === send.port && mailRow.protocol === send.protocol, "the packets and the laptop's mail account disagree.");
  need(out["mailbox:mail"].data.quote === (M.send(net) === "server"), "the mailbox and the network disagree about the quote.");
  // The printer and the front desk's own mailbox are the same on every code: odd, not wrong.
  need(!out["settings:printer"].data.dhcp && !M.clashes(net, "printer"), "the printer is part of a fault.");
  need(out["account:front"].data.fetch.protocol === "POP3S", "the front desk does not use POP3S.");

  // The route: it exists, fits the half hour, and really closes the case with the top mark.
  need(!!game.route, "no set of looks proves every fault.");
  if (game.route) {
    need(game.par <= M.LIMIT - 5, `the target time is ${game.par} minutes.`);
    const end = playRoute(game);
    need(end.phase === "closed" && M.topMark(end) && end.minutes === game.route.minutes, `the shortest route ends "${end.phase}" at ${end.minutes} minutes, not ${game.route.minutes}.`);
  }
  return problems;
}

// What the text of the game must keep to, once for all codes.
function auditText() {
  const problems = [];
  M.PEOPLE.forEach((p) => PEOPLE_MUST_NOT_SAY.forEach((w) => {
    if (p.says.toLowerCase().includes(w)) problems.push(`${p.who} says "${w}": people say what they noticed, not the diagnosis.`);
  }));
  const lengths = M.FIXES.map((f) => f.text.length);
  if (Math.max(...lengths) > 1.5 * Math.min(...lengths)) problems.push("The fixes differ too much in length.");
  return problems;
}

// ---- Ways of playing. Each is a function of the game so far; none looks at the answers. ----

const lookData = (game, id) => { const e = game.log.filter((x) => x.type === "look" && x.look.id === id).pop(); return e && e.look.data; };
const canReport = (game, place, fix) => !M.isTried(game, place, fix);

// The last question, from what the student has reported and looked at.
function answer(game, act) {
  if (game.question === "where") {
    const kinds = game.found.map((f) => f.kind);
    const early = kinds.some((k) => ["dns", "directory", "port"].includes(k)) ||
      game.found.some((f) => f.kind === "clash" && [f.place, f.with].includes("laptop"));
    return act({ type: "answer", id: early ? "laptop" : kinds.includes("pop") ? "desktop" : "server" });
  }
  const account = lookData(game, "account:laptop") || act({ type: "look", id: "account:laptop" }).log.slice(-1)[0].look.data;
  return act({ type: "answer", id: account.send.protocol === "SMTP" ? "yes" : "no" });
}

function player(code) {
  const box = { game: M.newGame(code) };
  const act = (action) => { box.game = M.act(box.game, action); return box.game; };
  const on = () => box.game.phase === "work";
  // Mail moves after each fix, so the mailbox and the packets are read again; for the rest,
  // the notebook serves.
  const see = (id, to) => {
    const again = /^(mailbox|packets)/.test(id) ? !M.isDone(box.game, id, to) : !M.lookedAt(box.game, id, to);
    if (on() && again) act({ type: "look", id, to });
    return M.look(box.game.net, id, to).data;
  };
  const report = (place, fix) => { if (on() && canReport(box.game, place, fix)) act({ type: "report", place, fix }); };
  return { box, act, on, see, report };
}

function playRoute(start) {
  let game = start;
  const act = (action) => { game = M.act(game, action); return game; };
  // A ping needs an address, so the looks that show one come first.
  start.route.keys.slice().sort((a, b) => a.startsWith("ping") - b.startsWith("ping")).forEach((k) => { const [id, to] = k.split(">"); act({ type: "look", id, to }); });
  start.route.faults.forEach((f) => { if (game.question) answer(game, act); act({ type: "report", place: f.place, fix: f.fix }); });
  if (game.question) answer(game, act);
  return game;
}

const WAYS = {
  // A careful student: start in the middle of the path, then test one link at a time.
  careful(code) {
    const p = player(code);
    const findClash = (id) => {
      const mine = p.see(`settings:${id}`);
      if (!mine.dhcp) { p.see("lent:office"); return p.report(id, "dhcp"); }
      for (const other of ["front", "desktop"]) {
        const s = p.see(`settings:${other}`);
        if (s.ip === mine.ip) return p.report(other, "dhcp");
      }
      return null;
    };
    for (let i = 0; i < 6 && p.on(); i++) {
      if (p.box.game.question) { answer(p.box.game, p.act); continue; }
      if (p.box.game.answered) { p.report("laptop", "smtps"); continue; }
      const box = p.see("mailbox:mail");
      if (!box.count) { if (p.see("account:desktop").fetch.protocol === "POP3S") { p.report("desktop", "imap"); continue; } }
      // The quote, or a test message, is on the server: the trouble is after it.
      if (box.quote || p.box.game.net.tests.some((t) => t.at === "server")) { findClash("phone"); continue; }
      const name = p.see("lookup:laptop");
      if (!name.address) { p.see("lookup:front"); p.report("laptop", "dns"); continue; }
      const got = p.see("ping:laptop", name.address).received;
      if (got === 0) { p.report("office", "directory"); continue; }
      if (got === 2) { findClash("laptop"); continue; }
      const send = p.see("account:laptop").send;
      if (p.see("services:mail").ports[send.protocol] !== send.port) { p.report("laptop", "port"); continue; }
      break;
    }
    return p.box.game;
  },
  // Guess: file the likeliest reports in turn, with no look before the owner's question.
  guess(code) {
    const p = player(code);
    [["office", "directory"], ["laptop", "dns"], ["laptop", "port"], ["desktop", "imap"], ["laptop", "smtps"],
      ["laptop", "dhcp"], ["front", "dhcp"], ["phone", "dhcp"], ["desktop", "dhcp"]].forEach(([place, fix]) => {
      p.report(place, fix);
      if (p.on() && p.box.game.question) answer(p.box.game, p.act);
    });
    return p.box.game;
  },
  // Read the packet list first, and report from it alone.
  packets(code) {
    const p = player(code);
    const guesses = [["laptop", "dhcp"], ["front", "dhcp"], ["desktop", "dhcp"], ["phone", "dhcp"]];
    for (let i = 0; i < 9 && p.on(); i++) {
      if (p.box.game.question) {
        if (p.box.game.question === "where") { answer(p.box.game, p.act); continue; }
        p.act({ type: "answer", id: p.see("packets:mail").rows.some((x) => x.protocol === "SMTP") ? "yes" : "no" });
        continue;
      }
      const rows = p.see("packets:mail").rows;
      const last = rows.filter((x) => /^SMTP/.test(x.protocol)).pop();
      const fetch = rows.filter((x) => x.protocol === "IMAPS");
      const tries = [];
      if (last && last.protocol === "SMTP") tries.push(["laptop", "smtps"]);
      if (last && last.answered === "No") tries.push(["laptop", "port"]);
      if (rows.some((x) => x.answered === "Only some")) tries.push(...guesses);
      if (!last) tries.push(fetch.length ? ["laptop", "dns"] : ["office", "directory"]);
      tries.push(["desktop", "imap"], ...guesses);
      const next = tries.find(([place, fix]) => canReport(p.box.game, place, fix));
      if (!next) break;
      p.report(...next);
    }
    return p.box.game;
  },
  // Read every place's settings, in map order, before thinking.
  everySetting(code) {
    const p = player(code);
    const s = Object.fromEntries(DEVICES.map((id) => [id, p.see(`settings:${id}`)]));
    M.CLIENTS.forEach((id) => { if (!s[id].dhcp) p.report(id, "dhcp"); });
    if (s.laptop.dns !== s.office.ip) p.report("laptop", "dns");
    if (p.on() && !p.box.game.question && !p.box.game.answered && p.see("lookup:laptop").address !== s.mail.ip) p.report("office", "directory");
    for (let i = 0; i < 4 && p.on(); i++) {
      if (p.box.game.question) { answer(p.box.game, p.act); continue; }
      const a = p.see("account:laptop").send;
      if (a.protocol === "SMTP") { p.report("laptop", "smtps"); continue; }
      if (p.see("services:mail").ports[a.protocol] !== a.port) { p.report("laptop", "port"); continue; }
      if (p.see("account:desktop").fetch.protocol === "POP3S") p.report("desktop", "imap");
    }
    return p.box.game;
  },
  // Work the case well, but stop after the first right report and the owner's question.
  oneFix(code) {
    const done = WAYS.careful(code);
    let game = M.newGame(code);
    for (const e of done.log) {
      const stop = game.found.length === 1 && e.type !== "answer" && !(game.question === "read" && e.type === "look");
      if (stop) break;
      game = M.act(game, e.type === "look" ? { type: "look", id: e.look.id, to: e.look.to || undefined } : e);
    }
    return game;
  },
};

// { closed, top, minutes }: shares of the codes, and the average minutes of closed cases.
function measure(way, count) {
  let closed = 0, top = 0, minutes = 0;
  for (let i = 0; i < count; i++) {
    const game = WAYS[way](codeAt(i));
    if (game.phase === "closed") { closed += 1; minutes += game.minutes; }
    if (M.topMark(game)) top += 1;
  }
  return { closed: closed / count, top: top / count, minutes: minutes / Math.max(1, closed) };
}

module.exports = { audit, auditText, codeAt, measure, WAYS, playRoute };

// ---- The terminal ----

function show(entry) {
  const x = entry.look;
  console.log(`\n[+${entry.minutes} min] ${x ? x.title : entry.title}`);
  if (!x) console.log(`  ${entry.text}`);
  else if (x.lines) x.lines.forEach((l) => console.log(`  ${l}`));
  else [x.table.head, ...x.table.rows].forEach((r) => console.log("  " + r.map((c, i) => c.padEnd(Math.max(...[x.table.head, ...x.table.rows].map((q) => q[i].length)) + 2)).join("")));
  if (x && x.note) console.log(`  (${x.note})`);
}

function terminal(code, actions) {
  let game = M.newGame(code);
  if (!actions.length) {
    console.log(`The Message That Never Arrived, game ${game.code}\n`);
    console.log([M.INTRO[0], ...M.PEOPLE.map((p) => `${p.who}: "${p.says}"`), M.HOW, M.INTRO[1]].join("\n"));
    console.log("\nPLACES AND LOOKS");
    M.PLACES.forEach((p) => console.log(`  ${p.id.padEnd(8)} ${p.name}${p.job ? ` (${p.job})` : ""}: ${p.looks.map((t) => `${t} ${M.TOOLS[t].minutes} min`).join(", ")}`));
    console.log("\nFIXES");
    M.FIXES.forEach((f) => console.log(`  ${f.id.padEnd(10)} ${f.text} (${f.minutes} min)`));
  }
  actions.forEach((text) => {
    const [type, a, b] = text.split(":");
    const [id, to] = text.split(">");
    const action = type === "report" ? { type, place: a, fix: b } : type === "answer" ? { type, id: a } : { type: "look", id, to };
    const next = M.act(game, action);
    if (next === game) { console.error(`\n"${text}" does nothing now.`); return; }
    show(next.log[next.log.length - 1]);
    if (next.question && next.question !== game.question) console.log(`\nThe owner asks: ${M.QUESTIONS[next.question].text}\n${M.QUESTIONS[next.question].options.map((o) => `  ${o.id}: ${o.text}`).join("\n")}`);
    game = next;
  });
  console.log(`\nClock: ${game.minutes} of ${M.LIMIT} minutes. ${game.phase === "work" ? "The case is open." : game.phase === "closed" ? `Case closed.${M.topMark(game) ? " Top mark." : ""} Completion code: ${Play.completionCode(M.KIND, game.code, M.packScore(M.topMark(game), game.minutes))}` : game.wrong >= M.WRONG_REPORTS ? "Case not closed: that was the second wrong report." : "Case not closed: the half hour is over."}`);
}

if (require.main === module) {
  const [first, code, ...rest] = process.argv.slice(2);
  if (first === "--play" && code) terminal(code, rest);
  else if (first === "--key" && code) {
    const g = M.newGame(code);
    g.route.faults.forEach((f) => console.log(`${f.place}, ${f.fix}: ${M.faultStory(f)}`));
    console.log(`Shortest route: ${g.route.keys.join(", ")}: ${g.route.minutes} minutes. Target: ${g.par}.`);
  } else {
    const count = Number(first) || 2000;
    const problems = auditText();
    for (let i = 0; i < count; i++) problems.push(...audit(codeAt(i)));
    problems.slice(0, 20).forEach((p) => console.log(`✗ ${p}`));
    console.log(problems.length ? `${problems.length} problems.` : `✓ ${count} cases pass every rule.`);
    console.log("\nway of playing   closed   top mark   minutes when closed");
    Object.keys(WAYS).forEach((way) => {
      const m = measure(way, count);
      console.log(`${way.padEnd(15)} ${(100 * m.closed).toFixed(1).padStart(6)}%   ${(100 * m.top).toFixed(1).padStart(6)}%   ${m.minutes.toFixed(1).padStart(6)}`);
    });
    process.exit(problems.length ? 1 : 0);
  }
}
