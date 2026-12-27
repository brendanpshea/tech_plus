// Checks Help Desk (theme/games/helpdesk.js): the rules a ticket must pass (docs/games.md),
// the real tickets against those rules, and how a call is played and scored.
// Run: node --test tests/game-helpdesk.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const H = require("../theme/games/helpdesk.js");
const TICKETS = require("../theme/games/helpdesk-tickets.js");
// The monitor ticket is the one these tests play and change.
const monitor = TICKETS.find((ticket) => ticket.id === "monitor");

const copy = (ticket) => JSON.parse(JSON.stringify(ticket));
// The monitor ticket with one thing changed.
const changed = (edit) => { const t = copy(monitor); edit(t); return H.audit(t); };
const mentions = (problems, words) => problems.some((p) => p.includes(words));

// Play a list of actions on the monitor ticket, with a chosen true cause.
function play(cause, actions, residual = false) {
  let call = H.newCall({ ticket: "monitor", cause, residual, theories: [], notes: [] });
  actions.forEach((a) => { call = H.act(call, monitor, typeof a === "string" ? { type: a } : { type: a[0], id: a[1] }); });
  return call;
}

// ---- The rules ----

test("the monitor ticket passes every rule", () => {
  assert.deepEqual(H.audit(monitor), []);
});

test("every ticket in the game passes every rule", () => {
  assert.ok(TICKETS.length >= 1);
  TICKETS.forEach((ticket) => assert.deepEqual(H.audit(ticket), [], ticket.id));
  assert.equal(new Set(TICKETS.map((t) => t.id)).size, TICKETS.length);
});

test("giveaway: an answer that fits only one cause is refused", () => {
  const problems = changed((t) => {
    t.asks[0].answers = [
      { causes: ["port"], text: "I plugged it back in after a meeting." },
      { causes: ["mode"], text: "I used the projector in a meeting." },
      { causes: ["input", "plug"], text: "Nothing on my side." },
    ];
  });
  assert.ok(mentions(problems, "belongs to one cause only"));
});

test("giveaway: answers that together fit only one cause are refused", () => {
  const problems = changed((t) => {
    t.asks[1].answers = [
      { causes: ["port", "input", "cable"], text: "This morning." },
      { causes: ["mode", "plug", "driver"], text: "Yesterday." },
    ];
  });
  assert.ok(mentions(problems, "taken together, fit only cause"));
});

test("two questions that sort the causes the same way are refused", () => {
  const problems = changed((t) => {
    t.asks[1].answers = [
      { causes: ["input", "plug", "port", "mode"], text: "Yesterday." },
      { causes: ["cable", "driver"], text: "Before the update." },
    ];
  });
  assert.ok(mentions(problems, "the same way"));
  // In every ticket, both questions together narrow the causes further than either alone.
  TICKETS.forEach((ticket) => {
    const groups = (key) => new Set(ticket.causes.map((c) => key(c.id))).size;
    const both = groups((id) => ticket.asks.map((a) => H.answerFor(ticket, a.id, id)).join("|"));
    ticket.asks.forEach((a) => assert.ok(both > groups((id) => H.answerFor(ticket, a.id, id)), `${ticket.id}/${a.id}`));
  });
});

test("giveaway: the user may not say a cause's giveaway words", () => {
  const problems = changed((t) => { t.asks[1].answers[0].text = "Someone bumped the desk last night."; });
  assert.ok(mentions(problems, 'the user says the giveaway "bumped"'));
  assert.ok(mentions(changed((t) => { t.opening = "My monitor says no signal since I used the projector."; }), "giveaway"));
});

test("giveaway: a theory much longer than the others is refused", () => {
  const problems = changed((t) => { t.causes[1].theory = "The cable is loose now"; });
  assert.ok(mentions(problems, "differ too much in length"));
});

test("one answer: every cause needs a check whose finding is its own", () => {
  assert.ok(mentions(changed((t) => { t.checks[1].findings[0].causes = ["plug", "port"]; }), "doesn't single it out"));
  assert.ok(mentions(changed((t) => { t.checks[0].findings = []; }), "shows the normal result"));
  assert.ok(mentions(changed((t) => { t.causes[0].confirm = "nothing"; }), "confirm must name one of the checks"));
});

test("a question that tells nothing, and a check that confirms nothing, are refused", () => {
  assert.ok(mentions(changed((t) => { t.asks[0].answers = [{ causes: ["input", "plug", "port", "mode", "cable", "driver"], text: "No idea." }]; }), "tells the student nothing"));
  assert.ok(mentions(changed((t) => { t.causes[3].confirm = "menu"; }), "it is filler"));
});

test("guessing must cost more than working the steps", () => {
  const problems = changed((t) => { t.asks.forEach((a) => { a.minutes = 25; }); });
  assert.ok(mentions(problems, "Guessing must cost at least 4 minutes more"));
  TICKETS.forEach((ticket) => ticket.causes.forEach((c) => {
    assert.ok(H.guessMinutes(ticket, c.id) > H.par(ticket, c.id, false) - ticket.verify.minutes);
  }));
});

test("skipping the verification must cost more than doing it", () => {
  assert.ok(mentions(changed((t) => { t.verify.callbackMinutes = 4; }), "raise callbackMinutes"));
});

test("missing or badly formed parts are named", () => {
  assert.ok(mentions(changed((t) => { t.causes = t.causes.slice(0, 3); }), "4 to 6 causes"));
  assert.ok(mentions(changed((t) => { t.caller = "wizard"; }), "one of the cast"));
  assert.ok(mentions(changed((t) => { t.asks[0].answers[0].causes = ["port"]; }), "has no answer for cause"));
  assert.ok(mentions(changed((t) => { t.causes[0].minutes = 0; }), "whole number from 1 to 30"));
});

// ---- The real tickets ----

test("in every ticket, the user's words leave at least two causes and the checks leave one", () => {
  TICKETS.forEach((ticket) => ticket.causes.forEach((cause) => {
    const said = (id) => ticket.asks.map((a) => H.answerFor(ticket, a.id, id)).join("|");
    const seen = (id) => ticket.checks.map((c) => H.findingFor(ticket, c.id, id)).join("|");
    const others = ticket.causes.filter((c) => c.id !== cause.id);
    assert.ok(others.some((c) => said(c.id) === said(cause.id)), `${ticket.id}/${cause.id}: the user gives it away`);
    assert.ok(others.every((c) => seen(c.id) !== seen(cause.id)), `${ticket.id}/${cause.id}: the checks don't settle it`);
  }));
});

// ---- A shift ----

test("a code draws the same three calls every time, and no fault twice", () => {
  const draws = H.drawCalls("K7QF", TICKETS);
  assert.deepEqual(draws, H.drawCalls("k7qf", TICKETS));
  assert.equal(draws.length, H.CALLS);
  assert.equal(new Set(draws.map((d) => `${d.ticket}/${d.cause}`)).size, H.CALLS);
  draws.forEach((d) => {
    const ticket = TICKETS.find((t) => t.id === d.ticket);
    assert.deepEqual(d.theories.slice().sort(), ticket.causes.map((c) => c.id).sort());
    assert.deepEqual(d.notes.slice().sort(), ticket.causes.map((c) => c.id).sort());
  });
});

test("a page draws only its own lecture's tickets and earlier ones, and always one of its own", () => {
  const lectureOf = (id) => TICKETS.find((t) => t.id === id).lecture;
  for (const lecture of [6, 7, 8, 11, 12, 13]) {
    const pool = H.ticketsFor(TICKETS, lecture);
    for (let i = 0; i < 300; i++) {
      const calls = H.drawCalls(Play.seedToCode(i * 97 + 3), pool, 3, lecture).map((d) => lectureOf(d.ticket));
      assert.equal(calls.length, 3);
      assert.ok(calls.every((n) => n <= lecture), `lecture ${lecture}: ${calls}`);
      assert.ok(calls.includes(lecture), `lecture ${lecture}: ${calls}`);
    }
  }
});

test("Lecture 6's page still draws the calls it drew before later tickets were added", () => {
  const first = TICKETS.filter((t) => t.lecture === 6);
  assert.deepEqual(H.drawCalls("K7QF", H.ticketsFor(TICKETS, 6), 3, 6), H.drawCalls("K7QF", first));
});

test("across codes, every cause comes up about equally often, in every position on the list", () => {
  const ticket = TICKETS[0];
  const first = {}, cause = {}, top = {};
  let follow = 0;
  const n = 3000;
  for (let i = 0; i < n; i++) {
    const draws = H.drawCalls(Play.seedToCode(i * 331 + 5), [ticket]);
    const d = draws[0];
    cause[d.cause] = (cause[d.cause] || 0) + 1;
    top[d.theories[0]] = (top[d.theories[0]] || 0) + 1;
    if (d.theories[0] === d.cause) follow += 1;
    if (d.residual) first.residual = (first.residual || 0) + 1;
  }
  const even = n / ticket.causes.length;
  ticket.causes.forEach((c) => {
    assert.ok(Math.abs(cause[c.id] - even) < even * 0.2, `${c.id} is the cause ${cause[c.id]} times`);
    assert.ok(Math.abs(top[c.id] - even) < even * 0.2, `${c.id} is listed first ${top[c.id]} times`);
  });
  // The true cause is no more likely to be listed first than any other.
  assert.ok(Math.abs(follow - even) < even * 0.2);
  assert.ok(Math.abs(first.residual - n / 2) < n * 0.05);
});

// ---- A call ----

test("working the six steps closes a call at par, with three stars", () => {
  const call = play("plug", [["ask", "changed"], ["check", "cable"], ["fix", "plug"], "verify", ["note", "plug"]]);
  assert.equal(call.phase, "closed");
  assert.equal(call.minutes, 1 + 2 + 2 + 2);
  const r = H.report(call, monitor);
  assert.deepEqual([r.minutes, r.par, r.stars], [7, 7, 3]);
  assert.deepEqual(r.steps, { identify: true, tested: true, firstTry: true, verified: true, documented: true });
});

test("the user's answer and the check's result depend on the true cause", () => {
  const a = play("plug", [["ask", "moved"], ["check", "cable"], ["check", "menu"]]);
  const b = play("mode", [["ask", "moved"], ["check", "cable"], ["check", "menu"]]);
  assert.notEqual(a.log[0].text, b.log[0].text);
  assert.match(a.log[1].text, /half out/);
  assert.equal(b.log[1].text, monitor.checks[1].normal);
  assert.equal(a.log[2].text, monitor.checks[0].normal);
});

test("asking or checking the same thing twice costs nothing more", () => {
  const call = play("plug", [["ask", "changed"], ["ask", "changed"], ["check", "cable"], ["check", "cable"]]);
  assert.equal(call.minutes, 3);
  assert.equal(call.log.length, 2);
});

test("a fix that misses costs its time plus the time to undo it, and can't be tried twice", () => {
  const call = play("plug", [["fix", "mode"], ["fix", "mode"]]);
  assert.equal(call.phase, "diagnose");
  assert.equal(call.minutes, 2 + H.UNDO_MINUTES);
  assert.equal(call.log.length, 1);
  assert.equal(call.log[0].tone, "bad");
});

test("guessing every fix closes the call, but slowly and with the steps marked", () => {
  const call = play("mode", [["fix", "input"], ["fix", "plug"], ["fix", "port"], ["fix", "mode"], "close", ["note", "mode"]]);
  const r = H.report(call, monitor);
  assert.equal(r.minutes, 3 * (2 + H.UNDO_MINUTES) + 2);
  assert.equal(r.stars, 1);
  assert.deepEqual(r.steps, { identify: false, tested: false, firstTry: false, verified: false, documented: true });
});

test("a lucky first guess is quick but loses a star, and the report still says the theory wasn't tested", () => {
  const r = H.report(play("mode", [["fix", "mode"], "verify", ["note", "mode"]]), monitor);
  assert.equal(r.stars, 2);
  assert.deepEqual([r.steps.identify, r.steps.tested, r.steps.firstTry], [false, false, true]);
});

test("checking something other than your theory doesn't count as testing it", () => {
  const r = H.report(play("plug", [["ask", "moved"], ["check", "menu"], ["fix", "plug"], "verify", ["note", "plug"]]), monitor);
  assert.deepEqual([r.steps.identify, r.steps.tested, r.steps.firstTry], [true, false, true]);
});

test("verifying finds what was left over; closing without it brings the user back", () => {
  const start = [["ask", "changed"], ["check", "cable"], ["fix", "plug"]];
  const verified = play("plug", [...start, "verify"], true);
  assert.equal(verified.minutes, 5 + monitor.verify.minutes + monitor.verify.residual.minutes);
  assert.equal(verified.log[3].text, monitor.verify.residual.found);
  const skipped = play("plug", [...start, "close"], true);
  assert.equal(skipped.minutes, 5 + monitor.verify.callbackMinutes);
  assert.ok(skipped.calledBack);
  const lucky = play("plug", [...start, "close"], false);
  assert.equal(lucky.minutes, 5);
  assert.ok(!lucky.calledBack && !lucky.verified);
  // Par includes the follow-up when there is one, so verifying never costs a star.
  assert.equal(H.report(play("plug", [...start, "verify", ["note", "plug"]], true), monitor).stars, 3);
  assert.equal(H.report(play("plug", [...start, "close", ["note", "plug"]], true), monitor).stars, 1);
});

test("the wrong note costs minutes and is marked", () => {
  const call = play("plug", [["ask", "changed"], ["check", "cable"], ["fix", "plug"], "verify", ["note", "input"]]);
  assert.equal(call.minutes, 7 + H.WRONG_NOTE_MINUTES);
  assert.equal(H.report(call, monitor).steps.documented, false);
});

test("actions that don't fit the moment change nothing", () => {
  const fresh = play("plug", []);
  assert.equal(H.act(fresh, monitor, { type: "verify" }), fresh);
  assert.equal(H.act(fresh, monitor, { type: "note", id: "plug" }), fresh);
  assert.equal(H.act(fresh, monitor, { type: "ask", id: "nothing" }), fresh);
  const fixed = play("plug", [["fix", "plug"]]);
  assert.equal(H.act(fixed, monitor, { type: "check", id: "cable" }), fixed);
  const closed = play("plug", [["fix", "plug"], "verify", ["note", "plug"]]);
  assert.equal(H.act(closed, monitor, { type: "note", id: "input" }), closed);
});

test("in the real tickets, working the steps beats guessing for every cause", () => {
  TICKETS.forEach((ticket) => ticket.causes.forEach((cause) => {
    const draw = { ticket: ticket.id, cause: cause.id, residual: false, theories: [], notes: [] };
    const run = (actions) => actions.reduce((call, a) => H.act(call, ticket, a), H.newCall(draw));
    const worked = run([{ type: "ask", id: ticket.asks[0].id }, { type: "check", id: cause.confirm },
      { type: "fix", id: cause.id }, { type: "verify" }, { type: "note", id: cause.id }]);
    assert.equal(H.report(worked, ticket).stars, 3, `${ticket.id}/${cause.id}`);
    // Guessing in the cheapest-first order, the best a guesser can do.
    const order = ticket.causes.slice().sort((a, b) => a.minutes - b.minutes).map((c) => ({ type: "fix", id: c.id }));
    const guessed = run([...order, { type: "close" }, { type: "note", id: cause.id }]);
    assert.equal(guessed.phase, "closed");
    if (order.findIndex((a) => a.id === cause.id) >= 2) assert.ok(H.report(guessed, ticket).stars < 3, `${ticket.id}/${cause.id}`);
  }));
});

test("the shift's score packs stars and minutes into the completion code", () => {
  const score = H.packScore(8, 31);
  assert.equal(H.describeScore(score), "8 of 9 stars in 31 minutes");
  assert.deepEqual(Play.readCompletion(H.KIND, Play.completionCode(H.KIND, "K7QF", score)), { code: "K7QF", score });
});
