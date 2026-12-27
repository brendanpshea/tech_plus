// Checks The Message That Never Arrived (theme/games/lostmsg.js): the audit of every drawn
// case (tools/check_cases.js), the proofs, the shortcuts that must fail, and how a case is
// played and scored. Run: node --test tests/game-lostmsg.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Play = require("../theme/games/play.js");
const M = require("../theme/games/lostmsg.js");
const C = require("../tools/check_cases.js");

const COUNT = 5000;
const codes = Array.from({ length: COUNT }, (_, i) => C.codeAt(i));
// The first code whose case has exactly these faults.
const find = (...faults) => codes.find((code) => M.drawCase(code).drawn.join() === faults.join());
const play = (code, actions) => actions.reduce((game, a) => M.act(game, a), M.newGame(code));
const look = (id, to) => ({ type: "look", id, to });
const report = (place, fix) => ({ type: "report", place, fix });
const last = (game) => game.log[game.log.length - 1];

// ---- Every case ----

test("5,000 codes pass the audit: one judge, tools that agree, a route that fits", () => {
  assert.equal(new Set(codes).size, COUNT);
  assert.deepEqual(C.auditText(), []);
  assert.deepEqual(codes.flatMap(C.audit).slice(0, 10), []);
});

test("a proof holds exactly when its fault is there, from the values on the screen", () => {
  codes.slice(0, 1500).forEach((code) => {
    const { net } = M.newGame(code);
    const here = M.faultsIn(net);
    here.forEach((f) => assert.ok(M.proofsFor(f, net).some((p) => M.proves(net, p)), `${code}: nothing proves ${f.kind}`));
    const possible = [
      ...M.CLIENTS.flatMap((a) => M.CLIENTS.filter((b) => b !== a).map((b) => ({ kind: "clash", place: a, with: b }))),
      ...["dns", "directory", "port", "pop", "readable"].map((kind) => ({ kind })),
    ];
    possible.filter((f) => !here.some((h) => h.kind === f.kind && (!f.place || h.place === f.place))).forEach((f) => {
      M.proofsFor(f, net).forEach((p) => assert.ok(!M.proves(net, p), `${code}: ${p.looks} seems to prove ${f.kind} ${f.place || ""}`));
    });
  });
});

test("the same code is the same case; one or two faults, two on about two codes in three", () => {
  assert.deepEqual(M.drawCase("K7QF"), M.drawCase("k7qf"));
  const cases = codes.map((code) => M.drawCase(code).drawn);
  const two = cases.filter((d) => d.length === 2).length / COUNT;
  assert.ok(two > 0.62 && two < 0.71, `${two}`);
  assert.ok(cases.every((d) => d.length <= 2 && d[0] !== "readable"));
  ["clashLaptop", "dns", "directory", "port", "clashPhone", "pop"].forEach((f) => {
    const share = cases.filter((d) => d[0] === f).length / COUNT;
    assert.ok(share > 0.13 && share < 0.2, `${f}: ${share}`);
  });
  for (let i = 0; i < 40; i++) assert.equal(M.drawCase(M.firstCode()).drawn.length, 1);
});

test("a tool shows only its listing: no look names a fault", () => {
  codes.slice(0, 300).forEach((code) => M.LOOKS.forEach((id) => {
    const x = M.look(M.newGame(code).net, id);
    assert.doesNotMatch(`${x.title} ${M.lookText(x)} ${x.note}`, /wrong|\bfault|should|clash|old address|mistake/i);
  }));
});

// ---- Shortcuts ----

test("shortcuts seldom earn the top mark; a careful player usually does", () => {
  const n = 1500;
  const careful = C.measure("careful", n);
  assert.equal(careful.closed, 1);
  assert.ok(careful.top > 0.8, `careful: ${careful.top}`);
  const guess = C.measure("guess", n);
  assert.ok(guess.closed < 0.4 && guess.top === 0, JSON.stringify(guess));
  const packets = C.measure("packets", n);
  assert.ok(packets.top < 0.2, `packets: ${packets.top}`);
  assert.equal(C.measure("everySetting", n).top, 0);
  // Stopping after one fix works only when there is one fault.
  assert.ok(C.measure("oneFix", n).closed < 0.4);
});

test("looking at everything takes longer than the half hour", () => {
  const total = M.LOOKS.reduce((sum, id) => sum + M.lookMinutes(id), 0);
  assert.ok(total > M.LIMIT, `${total}`);
  const game = play("K7QF", M.LOOKS.map((id) => look(id)));
  assert.equal(game.phase, "over");
});

// ---- Playing ----

test("a look costs its minutes, and the same look twice costs nothing more", () => {
  const game = play(find("port"), [look("account:laptop"), look("account:laptop"), look("lookup:front")]);
  assert.equal(game.minutes, 3);
  assert.equal(game.log.length, 2);
});

test("only an address already seen can be pinged", () => {
  const code = find("directory");
  const fresh = M.newGame(code);
  const old = fresh.net.entry;
  assert.equal(M.act(fresh, look("ping:laptop", old)), fresh);
  const game = play(code, [look("lookup:laptop"), look("ping:laptop", old)]);
  assert.equal(last(game).look.data.received, 0);
  assert.equal(game.minutes, 2);
});

test("two devices with one address both lose packets", () => {
  const code = find("clashLaptop");
  const { net } = M.newGame(code);
  const [fault] = M.faultsIn(net);
  const ip = net.devices[fault.place].ip;
  assert.equal(net.devices[fault.with].ip, ip);
  assert.equal(M.look(net, "ping:phone", ip).data.received, 2);
  assert.equal(M.look(net, "ping:laptop", net.devices.mail.ip).data.received, 2);
  const fixed = M.applyFix(net, fault);
  assert.notEqual(fixed.devices[fault.place].ip, ip);
  assert.equal(M.look(fixed, "ping:phone", ip).data.received, 4);
});

test("a wrong report costs its fix plus the undo, once, and the second ends the case", () => {
  const code = find("port");
  const game = play(code, [report("office", "directory"), report("office", "directory")]);
  assert.equal(game.minutes, 2 + M.UNDO_MINUTES);
  assert.equal(game.log.length, 1);
  assert.equal(game.phase, "work");
  assert.equal(M.act(game, report("desktop", "imap")).phase, "over");
});

test("mixing up the DNS setting and the directory gets a note that names the mix-up", () => {
  assert.match(last(play(find("directory"), [report("laptop", "directory")])).text, /directory is on the DNS server/);
  assert.match(last(play(find("dns"), [report("office", "dns")])).text, /two different things/);
});

test("every wrong report has a note, on every place", () => {
  const { net } = M.newGame("K7QF");
  M.PLACES.forEach((p) => M.FIXES.forEach((f) => assert.ok(M.wrongNote(net, p.id, f.id).length > 20)));
});

test("a first fix that is not enough says only what was seen", () => {
  const code = find("dns", "pop");
  const game = play(code, [look("lookup:laptop"), report("laptop", "dns")]);
  assert.ok(last(game).right);
  assert.match(last(game).text, /phone does not show it/);
  assert.doesNotMatch(last(game).text, /POP|desktop|another|second/);
  assert.equal(game.question, null);
  // Any look may be made again, so an unchanged one is not given away for nothing.
  assert.ok(!M.isDone(game, "lookup:laptop"));
  assert.equal(M.lookedAt(game, "lookup:laptop"), "before");
});

test("readable mail: the owner's question brings it up, and closing takes the fix too", () => {
  const code = find("pop", "readable");
  let game = play(code, [look("account:desktop"), report("desktop", "imap")]);
  assert.equal(game.question, "read");
  game = M.act(game, { type: "answer", id: "yes" });
  assert.equal(game.phase, "work");
  game = M.act(M.act(game, look("account:laptop")), report("laptop", "smtps"));
  assert.equal(game.phase, "closed");
  assert.ok(M.topMark(game));
  // Reported before anyone asks: then the owner asks the other question.
  game = play(code, [look("account:laptop"), report("laptop", "smtps"), look("account:desktop"), report("desktop", "imap")]);
  assert.equal(game.question, "where");
  assert.equal(M.act(game, { type: "answer", id: "desktop" }).phase, "closed");
});

test("a wrong answer to the owner costs minutes and the case stays open", () => {
  const code = codes.find((c) => { const s = M.drawCase(c); return s.drawn.join() === "clashPhone" && s.question === "where"; });
  const [fault] = M.faultsIn(M.newGame(code).net);
  const asked = play(code, [report(fault.place, "dhcp")]);
  assert.equal(asked.question, "where");
  const wrong = M.act(asked, { type: "answer", id: "laptop" });
  assert.equal(wrong.minutes, asked.minutes + M.WRONG_ANSWER);
  assert.equal(M.act(wrong, { type: "answer", id: "laptop" }), wrong);
  const done = M.act(wrong, { type: "answer", id: "server" });
  assert.equal(done.phase, "closed");
  assert.ok(!M.topMark(done), "a report with no look before it does not earn the top mark");
  assert.equal(M.act(done, look("settings:laptop")), done);
});

test("the completion code holds the minutes and the mark", () => {
  assert.equal(M.describeScore(M.packScore(true, 11)), "case closed in 11 of 30 minutes, with the top mark");
  assert.equal(M.describeScore(M.packScore(false, 26)), "case closed in 26 of 30 minutes");
  const code = Play.completionCode(M.KIND, "K7QF", M.packScore(true, 11));
  assert.deepEqual(Play.readCompletion(M.KIND, code), { code: "K7QF", score: 2011 });
});

// ---- The lecture ----

test("reading before the first look stays under 250 words, with no em dashes", () => {
  const story = [...M.INTRO, ...M.PEOPLE.map((p) => p.says), M.HOW].join(" ");
  assert.ok(story.split(/\s+/).length < 180);
  const source = fs.readFileSync(path.join(__dirname, "../theme/games/lostmsg.js"), "utf8");
  assert.ok(!source.includes("\u2014"));
});

test("every tool, fault, and wrong fix rests on words in the plan's slides table", () => {
  const plan = fs.readFileSync(path.join(__dirname, "../lectures/plans/10-network-fundamentals.md"), "utf8");
  const rows = Object.fromEntries(plan.split("\n").map((l) => l.match(/^\| (\d+) \| (.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/\*\*/g, "")]));
  M.TAUGHT.forEach((t) => t.words.forEach((w) => assert.ok((rows[t.slide] || "").includes(w), `${t.what}: slide ${t.slide} does not say "${w}"`)));
  Object.keys(M.TOOLS).forEach((tool) => assert.ok(M.TAUGHT.some((t) => t.what === `tool ${tool}`), tool));
  ["clash", "dns", "directory", "port", "pop", "readable"].forEach((k) => assert.ok(M.TAUGHT.some((t) => t.what === `fault ${k}`), k));
});

const lecture = fs.readdirSync(path.join(__dirname, "../lectures")).find((f) => /^10-.*\.qmd$/.test(f));
test("the lecture teaches the terms the game shows", { skip: lecture ? false : "lectures/10-*.qmd does not exist yet" }, () => {
  // Slide numbers shift as a lecture is written, so this checks the words, not the numbers.
  const text = fs.readFileSync(path.join(__dirname, "../lectures", lecture), "utf8");
  ["Physical Address", "DHCP Enabled", "IPv4 Address", "Default Gateway", "DNS Servers", "nslookup", "ping",
    "POP3S", "IMAPS", "SMTPS", "HTTPS", "encrypted", "readable"].forEach((w) => assert.ok(text.includes(w), `the lecture never says "${w}"`));
});
