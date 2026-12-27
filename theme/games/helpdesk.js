// Course game: Help Desk (Lecture 6). In a lecture, write
//
//   ::: {.game kind="helpdesk"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. A ticket comes in, and the student works it through the lecture's six
// troubleshooting steps. Every action costs minutes on a clock: asking the user (step 1),
// checking something (steps 2 and 3), acting on a theory (step 4), verifying (step 5), and
// writing the note (step 6). A shift is three calls; the score is the minutes.
//
// The tickets are data (theme/games/helpdesk-tickets.js). Each ticket has one opening
// line and several possible causes, and the game code (theme/games/play.js) draws which
// cause is true, so two students with the same ticket on screen have different faults.
// audit() checks a ticket against the rules in docs/games.md: the evidence singles out
// one cause, and nothing the user says gives it away.
//
// The logic is plain functions, tested in tests/game-helpdesk.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "helpdesk";
  const FIRST_LECTURE = 6; // where Help Desk is first played
  const CALLS = 3;          // calls in a shift
  const UNDO_MINUTES = 3;   // a fix that didn't work has to be undone: change one thing at a time
  const WRONG_NOTE_MINUTES = 3;
  const STAR_SLACK = [3, 9]; // three stars within 3 minutes of par, two within 9
  const CAST = ["owner", "office-worker", "student", "steward", "technician"];

  const causeOf = (ticket, id) => ticket.causes.find((c) => c.id === id);
  const byId = (list, id) => list.find((x) => x.id === id);

  // What the user says to a question, when this cause is the true one.
  function answerFor(ticket, askId, causeId) {
    const group = byId(ticket.asks, askId).answers.find((a) => a.causes.includes(causeId));
    return group ? group.text : "";
  }

  // What a check shows, when this cause is the true one: a finding, or the normal result.
  function findingFor(ticket, checkId, causeId) {
    const check = byId(ticket.checks, checkId);
    const group = (check.findings || []).find((f) => f.causes.includes(causeId));
    return group ? group.text : check.normal;
  }

  // ---- The rules a ticket must pass (docs/games.md) ----

  const words = (text) => String(text).trim().split(/\s+/).filter(Boolean).length;
  const cheapest = (list) => Math.min(...list.map((x) => x.minutes));

  // The fewest minutes that find and fix a cause by the six steps: one question, the check
  // that confirms it, the fix, and the verification (plus its follow-up, if there is one).
  function par(ticket, causeId, residual) {
    const cause = causeOf(ticket, causeId);
    return cheapest(ticket.asks) + byId(ticket.checks, cause.confirm).minutes + cause.minutes +
      ticket.verify.minutes + (residual ? ticket.verify.residual.minutes : 0);
  }

  // The minutes it takes, on average, to fix a cause by trying fixes in a random order
  // with no questions and no checks (verification left out, as it is the same either way).
  function guessMinutes(ticket, causeId) {
    const others = ticket.causes.filter((c) => c.id !== causeId);
    const wrong = others.reduce((sum, c) => sum + c.minutes + UNDO_MINUTES, 0);
    return causeOf(ticket, causeId).minutes + wrong / 2;
  }

  // Every problem with a ticket, as sentences. An empty list means it passes.
  function audit(ticket) {
    const problems = [];
    const say = (text) => problems.push(text);
    const need = (ok, text) => { if (!ok) say(text); };
    const text = (value, max, where) => {
      if (typeof value !== "string" || !value.trim()) say(`${where} is missing.`);
      else if (value.length > max) say(`${where} is ${value.length} characters; keep it under ${max}.`);
    };
    const minutes = (value, where) => need(Number.isInteger(value) && value >= 1 && value <= 30,
      `${where}: minutes must be a whole number from 1 to 30.`);

    need(/^[a-z][a-z0-9-]*$/.test(ticket.id || ""), "id must be lowercase letters, digits, and hyphens.");
    need(Number.isInteger(ticket.lecture), "lecture must be the number of the lecture the ticket draws on.");
    need(CAST.includes(ticket.caller), `caller must be one of the cast: ${CAST.join(", ")}.`);
    text(ticket.title, 30, "title");
    text(ticket.callerName, 30, "callerName");
    text(ticket.opening, 140, "opening");
    text(ticket.setup, 180, "setup");
    text(ticket.fixed, 100, "fixed");
    text(ticket.notFixed, 100, "notFixed");

    const causes = Array.isArray(ticket.causes) ? ticket.causes : [];
    const asks = Array.isArray(ticket.asks) ? ticket.asks : [];
    const checks = Array.isArray(ticket.checks) ? ticket.checks : [];
    const ids = causes.map((c) => c.id);
    need(causes.length >= 4 && causes.length <= 6, "A ticket needs 4 to 6 causes.");
    need(asks.length >= 2 && asks.length <= 4, "A ticket needs 2 to 4 questions for the user.");
    need(checks.length >= 3 && checks.length <= causes.length,
      "A ticket needs at least 3 checks, and no more checks than causes.");
    [["cause", ids], ["question", asks.map((a) => a.id)], ["check", checks.map((c) => c.id)]].forEach(([what, list]) => {
      need(new Set(list).size === list.length, `Two ${what}s share an id.`);
    });
    if (problems.length) return problems; // the rest needs a well-formed ticket

    // Questions: every cause has an answer, and no answer belongs to one cause alone.
    asks.forEach((ask) => {
      text(ask.label, 60, `Question "${ask.id}" label`);
      need(/\?$/.test(ask.label || ""), `Question "${ask.id}" should be a question.`);
      minutes(ask.minutes, `Question "${ask.id}"`);
      const seen = [];
      (ask.answers || []).forEach((group) => {
        text(group.text, 150, `An answer to "${ask.id}"`);
        need(group.causes.length >= 2,
          `Question "${ask.id}": the answer "${group.text}" belongs to one cause only (${group.causes.join(", ")}), so it gives the cause away. The user's words must fit at least two causes.`);
        group.causes.forEach((id) => {
          need(ids.includes(id), `Question "${ask.id}" names an unknown cause: ${id}.`);
          need(!seen.includes(id), `Question "${ask.id}" answers cause "${id}" twice.`);
          seen.push(id);
        });
      });
      ids.forEach((id) => need(seen.includes(id), `Question "${ask.id}" has no answer for cause "${id}".`));
      need((ask.answers || []).length >= 2, `Question "${ask.id}" gets the same answer for every cause, so it tells the student nothing.`);
    });

    // Each question has to be worth its minute: two that sort the causes into the same
    // groups are one question asked twice.
    const sorts = asks.map((ask) => ids.map((id) => ids.findIndex((other) => answerFor(ticket, ask.id, other) === answerFor(ticket, ask.id, id))).join());
    asks.forEach((ask, i) => {
      const twin = sorts.indexOf(sorts[i]);
      need(twin === i, `Questions "${asks[twin].id}" and "${ask.id}" sort the causes the same way, so the second tells the student nothing new.`);
    });

    // All the questions together still leave at least two causes standing.
    const testimony = (id) => asks.map((ask) => answerFor(ticket, ask.id, id)).join(" | ");
    ids.forEach((id) => {
      const alike = ids.filter((other) => testimony(other) === testimony(id));
      need(alike.length >= 2, `The user's answers, taken together, fit only cause "${id}". A check, not a question, must settle it.`);
    });

    // Checks: each finding names real causes; each check settles at least one cause.
    checks.forEach((check) => {
      text(check.label, 60, `Check "${check.id}" label`);
      text(check.normal, 150, `Check "${check.id}" normal result`);
      minutes(check.minutes, `Check "${check.id}"`);
      const seen = [];
      (check.findings || []).forEach((group) => {
        text(group.text, 150, `A finding of "${check.id}"`);
        need(group.text !== check.normal, `Check "${check.id}": a finding repeats the normal result.`);
        group.causes.forEach((id) => {
          need(ids.includes(id), `Check "${check.id}" names an unknown cause: ${id}.`);
          need(!seen.includes(id), `Check "${check.id}" has two findings for cause "${id}".`);
          seen.push(id);
        });
      });
      need(causes.some((c) => c.confirm === check.id), `Check "${check.id}" confirms no cause: it is filler.`);
    });

    // Causes: one confirming check each, whose finding no other cause shares.
    causes.forEach((cause) => {
      const where = `Cause "${cause.id}"`;
      text(cause.theory, 60, `${where} theory`);
      text(cause.fix, 60, `${where} fix`);
      text(cause.note, 100, `${where} note`);
      minutes(cause.minutes, where);
      need(words(cause.theory || "") >= 4 && words(cause.theory || "") <= 10, `${where}: write the theory in 4 to 10 words.`);
      const check = byId(checks, cause.confirm);
      if (!check) { say(`${where}: confirm must name one of the checks.`); return; }
      const group = (check.findings || []).find((f) => f.causes.includes(cause.id));
      need(!!group, `${where}: its confirming check "${check.id}" shows the normal result for it.`);
      need(!group || group.causes.length === 1,
        `${where}: its confirming check "${check.id}" shows the same finding for another cause, so the evidence doesn't single it out.`);
      need(Array.isArray(cause.giveaways) && cause.giveaways.length >= 2,
        `${where}: list at least two giveaway words or phrases that the user must not say.`);
      // The user never says the cause's own giveaway words.
      const spoken = [ticket.opening, ...asks.map((ask) => answerFor(ticket, ask.id, cause.id))].join(" \n ").toLowerCase();
      (cause.giveaways || []).forEach((word) => {
        need(!spoken.includes(String(word).toLowerCase()),
          `${where}: the user says the giveaway "${word}". Describe what they noticed, not the cause.`);
      });
    });

    // The theories look alike: none stands out by its length.
    const lengths = causes.map((c) => (c.theory || "").length);
    need(Math.max(...lengths) <= 2 * Math.min(...lengths), "The theories differ too much in length: the longest is over twice the shortest.");

    // Any two causes can be told apart by the checks.
    const evidence = (id) => checks.map((check) => findingFor(ticket, check.id, id)).join(" | ");
    ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
      need(evidence(a) !== evidence(b), `Causes "${a}" and "${b}" show the same result on every check.`);
    }));

    // Verification.
    const v = ticket.verify || {};
    text(v.label, 70, "verify label");
    text(v.pass, 150, "verify pass");
    text(v.callback, 200, "verify callback");
    minutes(v.minutes, "verify");
    minutes(v.callbackMinutes, "verify callbackMinutes");
    if (!v.residual) say("verify needs a residual: what verifying sometimes finds.");
    else {
      text(v.residual.found, 200, "verify residual found");
      minutes(v.residual.minutes, "verify residual");
      need(v.callbackMinutes >= v.minutes + v.residual.minutes + 5,
        "Skipping the verification must cost clearly more than doing it: raise callbackMinutes.");
    }

    // Guessing at fixes has to cost more than working the steps.
    if (!problems.length) {
      const mean = (f) => ids.reduce((sum, id) => sum + f(id), 0) / ids.length;
      const worked = mean((id) => par(ticket, id, false) - ticket.verify.minutes);
      const guessed = mean((id) => guessMinutes(ticket, id));
      need(guessed >= worked + 4,
        `Guessing at fixes averages ${guessed.toFixed(1)} minutes against ${worked.toFixed(1)} for working the steps. Guessing must cost at least 4 minutes more: the fixes are too quick, or the questions and checks too slow.`);
    }
    return problems;
  }

  // ---- A shift: which calls come in, drawn from the game code ----

  // The tickets a page may use: its own lecture's and earlier ones, never a later one's.
  const ticketsFor = (tickets, lecture) => tickets.filter((t) => t.lecture <= lecture);

  // The order the tickets come up in. Where only some of the tickets fit in the shift, the
  // page's own lecture always has a call.
  function ticketOrder(r, tickets, calls, lecture) {
    const own = tickets.filter((t) => t.lecture === lecture);
    if (!own.length || tickets.length <= calls || own.length === tickets.length) return r.shuffle(tickets);
    const earlier = r.shuffle(tickets.filter((t) => t.lecture !== lecture));
    return r.shuffle([...r.shuffle(own), ...earlier].slice(0, calls));
  }

  // CALLS draws, each { ticket, cause, residual, theories, notes }. No fault comes twice,
  // and tickets repeat only when there are fewer tickets than calls.
  function drawCalls(code, tickets, count, lecture) {
    const r = Play.rng(KIND, code, "calls");
    const used = {};
    const draws = [];
    const order = ticketOrder(r, tickets, count || CALLS, lecture);
    for (let i = 0; i < (count || CALLS); i++) {
      const ticket = order[i % order.length];
      const left = ticket.causes.filter((c) => !(used[ticket.id] || []).includes(c.id));
      const cause = r.pick(left.length ? left : ticket.causes);
      used[ticket.id] = (used[ticket.id] || []).concat(cause.id);
      draws.push({
        ticket: ticket.id,
        cause: cause.id,
        residual: r.chance(0.5),
        theories: r.shuffle(ticket.causes.map((c) => c.id)), // the order the theories are listed in
        notes: r.shuffle(ticket.causes.map((c) => c.id)),
      });
    }
    return draws;
  }

  // ---- One call: a plain object, changed only by act() ----

  function newCall(draw) {
    return { ...draw, minutes: 0, phase: "diagnose", events: [], log: [], verified: false, calledBack: false, note: null };
  }

  const did = (call, type, id) => call.events.some((e) => e.type === type && e.id === id);

  // Do one thing. action: { type: "ask" | "check" | "fix" | "note", id } or
  // { type: "verify" } or { type: "close" }. Anything that doesn't fit the phase, or was
  // already done, changes nothing.
  function act(call, ticket, action) {
    const { type, id } = action;
    const next = { ...call, events: call.events.slice(), log: call.log.slice() };
    const record = (step, label, text, minutes, tone) => {
      next.minutes += minutes;
      next.events.push({ type, id: id || null });
      next.log.push({ step, label, text, minutes, tone: tone || "" });
      return next;
    };

    if (call.phase === "diagnose") {
      if (type === "ask" && byId(ticket.asks, id) && !did(call, "ask", id)) {
        const ask = byId(ticket.asks, id);
        return record(1, ask.label, `"${answerFor(ticket, id, call.cause)}"`, ask.minutes);
      }
      if (type === "check" && byId(ticket.checks, id) && !did(call, "check", id)) {
        const check = byId(ticket.checks, id);
        return record(3, check.label, findingFor(ticket, id, call.cause), check.minutes);
      }
      if (type === "fix" && causeOf(ticket, id) && !did(call, "fix", id)) {
        const theory = causeOf(ticket, id);
        if (id === call.cause) {
          next.phase = "verify";
          return record(4, theory.fix, ticket.fixed, theory.minutes, "ok");
        }
        return record(4, theory.fix, `${ticket.notFixed} You put things back as they were.`, theory.minutes + UNDO_MINUTES, "bad");
      }
      return call;
    }

    if (call.phase === "verify") {
      const v = ticket.verify;
      if (type === "verify") {
        next.verified = true;
        next.phase = "document";
        return call.residual
          ? record(5, v.label, v.residual.found, v.minutes + v.residual.minutes, "ok")
          : record(5, v.label, v.pass, v.minutes, "ok");
      }
      if (type === "close") {
        next.phase = "document";
        if (!call.residual) return record(5, "Closed without verifying", "Nothing came back this time.", 0);
        next.calledBack = true;
        return record(5, "Closed without verifying", v.callback, v.callbackMinutes, "bad");
      }
      return call;
    }

    if (call.phase === "document" && type === "note" && causeOf(ticket, id)) {
      next.note = id;
      next.phase = "closed";
      const right = id === call.cause;
      return record(6, "Ticket note", causeOf(ticket, id).note + (right ? "" : " (That isn't what happened: the next technician starts from the wrong place.)"),
        right ? 0 : WRONG_NOTE_MINUTES, right ? "ok" : "bad");
    }
    return call;
  }

  // How a finished call went, step by step, and its stars.
  function report(call, ticket) {
    const firstFix = call.events.findIndex((e) => e.type === "fix");
    const before = call.events.slice(0, firstFix < 0 ? call.events.length : firstFix);
    const firstTheory = firstFix < 0 ? null : causeOf(ticket, call.events[firstFix].id);
    const target = par(ticket, call.cause, call.residual);
    const over = call.minutes - target;
    return {
      minutes: call.minutes,
      par: target,
      // Three stars takes a check before the first fix: a lucky guess is quick, but isn't the method.
      stars: over <= STAR_SLACK[0] && before.some((e) => e.type === "check") ? 3 : over <= STAR_SLACK[1] ? 2 : 1,
      steps: {
        identify: before.some((e) => e.type === "ask"),
        // Before the first fix, did the student check the thing their theory was about?
        tested: !!firstTheory && before.some((e) => e.type === "check" && e.id === firstTheory.confirm),
        firstTry: !!firstTheory && firstTheory.id === call.cause,
        verified: call.verified,
        documented: call.note === call.cause,
      },
    };
  }

  const STEP_LINES = {
    identify: ["1. Identify", "You asked the user before you changed anything.", "You changed something before asking the user anything."],
    tested: ["2 and 3. Theory, then test", "You checked your theory before you acted on it.", "You acted on a theory you hadn't tested."],
    firstTry: ["4. Fix", "Your first fix was the right one.", "A fix that missed cost its own time, plus the time to undo it."],
    verified: ["5. Verify", "You checked the user's own work, not just the test.", "You closed the ticket without checking the user's own work."],
    documented: ["6. Document", "Your note says what was wrong and what fixed it.", "Your note doesn't match what happened."],
  };

  // A shift's score, packed into one whole number for the completion code.
  const packScore = (stars, minutes) => stars * 1000 + Math.min(999, minutes);
  const describeScore = (score) => `${Math.floor(score / 1000)} of ${CALLS * 3} stars in ${score % 1000} minutes`;

  const logic = {
    KIND, CALLS, UNDO_MINUTES, WRONG_NOTE_MINUTES, STAR_SLACK, CAST, STEP_LINES,
    answerFor, findingFor, par, guessMinutes, audit, drawCalls, ticketsFor, newCall, act, report, packScore, describeScore,
  };

  if (inNode) {
    module.exports = logic;
    return;
  }

  // ---- DOM ----

  const PHASE_STEP = { diagnose: "", verify: "Step 5: verify", document: "Step 6: document", closed: "" };
  const stars = (n) => "★".repeat(n) + "☆".repeat(3 - n);
  const mins = (n) => (n === 1 ? "1 minute" : `${n} minutes`);
  const cost = (n) => `${n} min`; // on a button

  // Lecture 6 has the first Help Desk page; a later one says which it is, lecture="7".
  function build(box, all) {
    const lecture = Number(box.dataset.lecture) || FIRST_LECTURE;
    const tickets = ticketsFor(all, lecture);
    // Each page's completion codes are its own, so one page's code can't be handed in for another's.
    const kind = lecture === FIRST_LECTURE ? KIND : `${KIND}-${lecture}`;
    const { element } = Play;
    const root = box.dataset.root || "";
    let shift = null; // { code, draws, index, call, reports }

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(kind, { onStart: start, describe: describeScore });
    const callStat = element("span", { class: "game-stat" });
    const clock = element("span", { class: "game-stat hd-clock" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "Help Desk" }),
      controls.label, callStat, clock, controls.fresh, controls.toggle]);
    const ticketBox = element("div", { class: "hd-ticket" });
    const actions = element("div", { class: "hd-actions" });
    const notesList = element("ol", { class: "hd-log" });
    const notes = element("div", { class: "hd-notes" }, [
      element("p", { class: "hd-group-title", text: "Your notes" }), notesList]);
    const live = element("p", { class: "hd-live", "aria-live": "polite" });
    const main = element("div", { class: "hd-main" }, [actions, notes]);
    const note = element("p", { class: "lab-muted game-note",
      text: `Every action costs minutes. A fix that misses costs its own time plus ${UNDO_MINUTES} minutes to undo it. Three stars takes at least one check before your first fix.` });

    const ticketNow = () => tickets.find((t) => t.id === shift.call.ticket);

    function start(code) {
      const draws = drawCalls(code, tickets, CALLS, lecture);
      shift = { code: Play.normalizeCode(code), draws, index: 0, call: newCall(draws[0]), reports: [] };
      render();
    }

    function doAct(action) {
      const before = shift.call;
      shift.call = act(before, ticketNow(), action);
      if (shift.call === before) return;
      if (shift.call.phase === "closed") shift.reports.push(report(shift.call, ticketNow()));
      render(`${action.type}:${action.id || ""}`);
    }

    // One button: a label, an optional second line, and what it costs.
    function actionButton(action, label, cost, options) {
      const o = options || {};
      const children = [element("span", { class: "hd-label", text: label })];
      if (o.second) children.push(element("span", { class: "hd-second", text: o.second }));
      children.push(element("span", { class: "hd-cost" + (o.tone ? " " + o.tone : ""), text: o.done || cost }));
      const button = element("button", {
        type: "button", class: "hd-action" + (o.second ? " hd-two" : ""), "data-key": `${action.type}:${action.id || ""}`,
      }, children);
      if (o.done) button.disabled = true;
      button.addEventListener("click", () => doAct(action));
      return button;
    }

    function group(title, buttons, extraClass) {
      return element("div", { class: "hd-group" + (extraClass ? " " + extraClass : "") }, [
        element("p", { class: "hd-group-title", text: title }),
        element("div", { class: "hd-buttons" }, buttons)]);
    }

    function diagnoseGroups(ticket, call) {
      const asked = (id) => did(call, "ask", id);
      const checked = (id) => did(call, "check", id);
      return [
        group("Step 1: ask the user", ticket.asks.map((ask) =>
          actionButton({ type: "ask", id: ask.id }, ask.label, cost(ask.minutes), { done: asked(ask.id) ? "✓ asked" : "" }))),
        group("Steps 2 and 3: check your theory", ticket.checks.map((check) =>
          actionButton({ type: "check", id: check.id }, check.label, cost(check.minutes), { done: checked(check.id) ? "✓ checked" : "" })), "hd-checks"),
        group("Step 4: act on a theory", call.theories.map((id) => {
          const cause = ticket.causes.find((c) => c.id === id);
          const tried = did(call, "fix", id);
          return actionButton({ type: "fix", id }, cause.theory, cost(cause.minutes),
            { second: `Fix: ${cause.fix}`, done: tried ? "✗ not it" : "", tone: tried ? "lab-bad" : "" });
        }), "hd-fixes"),
      ];
    }

    function verifyGroups(ticket) {
      return [group("Step 5: verify. The quick test passed. Is the job done?", [
        actionButton({ type: "verify" }, ticket.verify.label, cost(ticket.verify.minutes)),
        actionButton({ type: "close" }, "Close the ticket now", "0 min"),
      ])];
    }

    function documentGroups(ticket, call) {
      return [group("Step 6: document. Which note goes in the ticket?", call.notes.map((id) =>
        actionButton({ type: "note", id }, ticket.causes.find((c) => c.id === id).note, "")), "hd-notes-pick")];
    }

    function reportPanel(ticket) {
      const r = shift.reports[shift.reports.length - 1];
      const lines = Object.entries(STEP_LINES).map(([key, [name, good, bad]]) => {
        const ok = r.steps[key];
        return element("li", {}, [
          element("span", { class: ok ? "lab-ok" : "lab-bad", text: ok ? "✓ " : "✗ " }),
          element("strong", { text: name + ": " }),
          element("span", { text: ok ? good : bad })]);
      });
      const children = [
        element("p", { class: "hd-result" }, [
          element("span", { class: "hd-stars", "aria-label": `${r.stars} of 3 stars`, text: stars(r.stars) }),
          element("span", { text: ` Ticket closed in ${mins(r.minutes)}. Working the six steps without a wrong turn takes ${r.par}.` })]),
        element("ul", { class: "hd-steps" }, lines),
      ];
      const last = shift.index === shift.draws.length - 1;
      if (!last) {
        const next = element("button", { type: "button", class: "lab-primary", "data-key": "next:", text: "Next call" });
        next.addEventListener("click", () => {
          shift.index += 1;
          shift.call = newCall(shift.draws[shift.index]);
          render("first");
        });
        children.push(next);
      } else {
        const total = shift.reports.reduce((sum, x) => sum + x.minutes, 0);
        const starTotal = shift.reports.reduce((sum, x) => sum + x.stars, 0);
        const again = element("button", { type: "button", class: "lab-primary", "data-key": "next:", text: "New game" });
        again.addEventListener("click", () => start(Play.randomCode()));
        const same = element("button", { type: "button", text: "Same game again" });
        same.addEventListener("click", () => start(shift.code));
        children.push(element("div", { class: "game-end" }, [
          element("p", {}, [element("span", { class: "lab-ok", text: "✓ Shift over. " }),
            element("span", { text: `${starTotal} of ${shift.draws.length * 3} stars, ${mins(total)} on the clock. A new game brings new faults.` })]),
          element("p", {}, [element("span", { text: "Completion code: " }),
            element("strong", { class: "game-done-code", text: Play.completionCode(kind, shift.code, packScore(starTotal, total)) })]),
          element("p", { class: "game-end-buttons" }, [again, same]),
        ]));
      }
      return [element("div", { class: "hd-group hd-report" }, children)];
    }

    function render(focusKey) {
      const call = shift.call;
      const ticket = ticketNow();
      controls.show(shift.code);
      callStat.textContent = `Call ${shift.index + 1} of ${shift.draws.length}`;
      clock.textContent = `Clock: ${mins(call.minutes)}`;

      ticketBox.replaceChildren(
        element("img", { src: `${root}images/cast/${ticket.caller}.webp`, alt: "", width: "56", height: "56" }),
        element("div", {}, [
          element("p", { class: "hd-from", text: `${ticket.callerName}, ticket: ${ticket.title}` }),
          element("p", { class: "hd-opening", text: `“${ticket.opening}”` }),
          element("p", { class: "hd-setup lab-muted", text: ticket.setup })]));

      const groups = call.phase === "diagnose" ? diagnoseGroups(ticket, call)
        : call.phase === "verify" ? verifyGroups(ticket)
        : call.phase === "document" ? documentGroups(ticket, call)
        : reportPanel(ticket);
      actions.replaceChildren(...groups);

      if (call.log.length === 0) {
        notesList.replaceChildren(element("li", { class: "lab-muted", text: "Nothing yet. What you learn is kept here." }));
      } else {
        notesList.replaceChildren(...call.log.map((entry) => element("li", { class: entry.tone === "bad" ? "hd-bad" : "" }, [
          element("span", { class: "hd-log-label", text: `${entry.label} ` }),
          element("span", { class: "lab-muted", text: `(+${entry.minutes} min)` }),
          element("span", { class: "hd-log-text" + (entry.tone === "ok" ? " lab-ok" : entry.tone === "bad" ? " lab-bad" : ""), text: entry.text })])));
        notesList.scrollTop = notesList.scrollHeight;
        const lastEntry = call.log[call.log.length - 1];
        if (focusKey && focusKey !== "first") live.textContent = `${lastEntry.label}: ${lastEntry.text} ${PHASE_STEP[call.phase]}`;
      }

      if (focusKey) {
        const same = focusKey === "first" ? null : actions.querySelector(`button[data-key="${focusKey}"]:not(:disabled)`);
        const target = same || actions.querySelector("button:not(:disabled)");
        if (target) target.focus();
      }
    }

    box.replaceChildren(bar, controls.form, ticketBox, main, live, note);
    start(Play.randomCode());
  }

  const startAll = () => {
    const tickets = window.CourseTickets || [];
    document.querySelectorAll("div.game[data-kind='helpdesk']").forEach((box) => {
      if (tickets.length) build(box, tickets);
      else box.textContent = "The Help Desk tickets didn't load.";
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
  else startAll();
})();
