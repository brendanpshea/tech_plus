// The shared shell for "build, run, revise" games (docs/games.md): the student sets
// something up, runs it, reads a log of what happened, changes the setup, and runs it again.
//
// A game gives the shell an object:
//   KIND, title            its kind name and the name on its top bar
//   MAX_STARS              the most stars one run can earn
//   newScenario(code)      everything drawn for one game code
//   firstSetup(scenario)   the setup the student first sees
//   play(scenario, setup, choices)
//       One run, as a pure function. `choices` is the list of answers the student has
//       given so far to the questions the run asks. It returns
//         { log, pending, done, totals }
//       log      [{ time, text, kind }]   kind: "info", "ok", "cost", "bad"
//       pending  the question the run has stopped at, or null:
//                { title, text, table: { columns, rows, total } or null, options: [{ id, label }] }
//                (total: true when the table's last row is a total, shown in bold)
//       done     true when the run is over; totals is then the game's own summary
//   stars(scenario, totals)       how many stars that run earned
//   summary(scenario, totals)     [{ label, value, ok, note }] shown when a run ends
//   describeScore(n)              the words for a number of stars
//   renderIntro(scenario, el)     DOM nodes that state the setting
//   renderSetup(scenario, setup, el, changed)   DOM nodes for the setup panels; they
//                                 change `setup` in place and call changed()
//
// The same scenario, setup, and choices always give the same run, so tests and the search
// for the best run use play() directly. The logic here is plain functions, tested in
// tests/game-run.test.js.
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  // Play one whole run. chooser(pending, log) returns the id of an option. A run that asks
  // more than `limit` questions is a fault in the game, so it throws.
  function runAll(game, scenario, setup, chooser, limit) {
    const choices = [];
    for (let i = 0; i <= (limit || 60); i++) {
      const result = game.play(scenario, setup, choices);
      if (result.done) return { ...result, choices };
      if (!result.pending) throw new Error("A run stopped without a question and without ending.");
      const pick = chooser(result.pending, result.log);
      if (!result.pending.options.some((o) => o.id === pick)) throw new Error(`"${pick}" is not one of the options.`);
      choices.push(pick);
    }
    throw new Error("A run asked too many questions.");
  }

  // The student's progress on one game code: how many runs, and the best one.
  function newProgress() {
    return { runs: 0, best: null };
  }

  function record(game, scenario, progress, totals) {
    const stars = game.stars(scenario, totals);
    const better = progress.best === null || stars > progress.best.stars;
    return { runs: progress.runs + 1, best: better ? { stars, totals, run: progress.runs + 1 } : progress.best };
  }

  const clock = (minutes) => `${Math.floor(minutes / 60)}:${String(Math.round(minutes % 60)).padStart(2, "0")}`;

  // ---- DOM ----

  function mount(box, game) {
    const el = Play.element;
    let scenario = null;
    let setup = null;
    let progress = null;
    let choices = null; // null: the student is at the setup; a list: a run is under way
    let counted = false; // whether the run on screen has been added to the progress
    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(game.KIND, { onStart: start, describe: game.describeScore });
    const runStat = el("span", { class: "game-stat" });
    const bestStat = el("span", { class: "game-stat" });
    const bar = el("div", { class: "lab-bar" }, [
      el("p", { class: "lab-title", text: game.title }), controls.label, runStat, bestStat, controls.fresh, controls.toggle,
    ]);
    const intro = el("div", { class: "run-intro" });
    const setupBox = el("div", { class: "run-setup" });
    const go = el("button", { type: "button", class: "lab-primary", text: game.runLabel || "Run it" });
    const goRow = el("div", { class: "run-go" }, [go]);
    const dayBox = el("div", { class: "run-day", hidden: "" });
    const logList = el("ol", { class: "run-log", "aria-live": "polite" });
    const askBox = el("div", { class: "run-ask" });
    const endBox = el("div", { class: "run-end" });
    dayBox.append(logList, askBox, endBox);
    box.append(bar, controls.form, intro, setupBox, goRow, dayBox);

    const stars = (n) => "★".repeat(n) + "☆".repeat(game.MAX_STARS - n);

    function start(code) {
      scenario = game.newScenario(code);
      setup = game.firstSetup(scenario);
      progress = newProgress();
      choices = null;
      controls.show(scenario.code);
      intro.replaceChildren();
      game.renderIntro(scenario, intro);
      render();
    }

    function renderStats() {
      runStat.textContent = progress.runs ? `Runs: ${progress.runs}` : "";
      bestStat.textContent = progress.best ? `Best: ${stars(progress.best.stars)}` : "";
    }

    function renderSetup() {
      setupBox.replaceChildren();
      game.renderSetup(scenario, setup, setupBox, () => {});
    }

    function renderLog(log) {
      logList.replaceChildren(...log.map((line) => el("li", { class: `run-line run-${line.kind || "info"}` }, [
        el("span", { class: "run-time", text: line.time === null || line.time === undefined ? "" : clock(line.time) }),
        el("span", { class: "run-text", text: line.text }),
      ])));
    }

    function renderAsk(pending) {
      const parts = [el("p", { class: "run-ask-title", text: pending.title }), el("p", { class: "run-ask-text", text: pending.text })];
      if (pending.table) {
        parts.push(el("table", { class: pending.table.total ? "run-table run-total" : "run-table" }, [
          el("thead", {}, [el("tr", {}, pending.table.columns.map((c) => el("th", { scope: "col", text: c })))]),
          el("tbody", {}, pending.table.rows.map((row) => el("tr", {}, row.map((cell) => el("td", { text: cell }))))),
        ]));
      }
      const buttons = pending.options.map((option) => {
        const b = el("button", { type: "button", class: "run-option", text: option.label });
        b.addEventListener("click", () => { choices = [...choices, option.id]; render(); });
        return b;
      });
      parts.push(el("div", { class: "run-options" }, buttons));
      askBox.replaceChildren(...parts);
      const first = askBox.querySelector("button");
      if (first) first.scrollIntoView({ block: "nearest" });
    }

    function renderEnd(totals) {
      const earned = game.stars(scenario, totals);
      const rows = game.summary(scenario, totals).map((row) => el("li", { class: "run-sum" }, [
        el("span", { class: `run-mark ${row.ok ? "lab-ok" : "lab-bad"}`, text: row.ok ? "✓" : "✗" }),
        el("span", {}, [el("strong", { text: `${row.label}: ` }), el("span", { text: row.value }),
          ...(row.note ? [el("span", { class: "lab-muted", text: ` ${row.note}` })] : [])]),
      ]));
      const change = el("button", { type: "button", class: "lab-primary", text: "Change the setup" });
      const again = el("button", { type: "button", text: "Run the same setup again" });
      const fresh = el("button", { type: "button", text: "New game" });
      change.addEventListener("click", () => { choices = null; render(); setupBox.scrollIntoView({ block: "start" }); });
      again.addEventListener("click", () => { choices = []; counted = false; render(); });
      fresh.addEventListener("click", () => start(Play.randomCode()));
      const best = progress.best;
      endBox.replaceChildren(
        el("p", { class: "lab-status", text: `This run: ${stars(earned)} ${game.describeScore(earned)}.` }),
        el("ul", { class: "run-sums" }, rows),
        el("p", {}, [el("span", { text: `Completion code for your best run (run ${best.run}, ${game.describeScore(best.stars)}): ` }),
          el("strong", { class: "game-done-code", text: Play.completionCode(game.KIND, scenario.code, best.stars) })]),
        el("p", { class: "lab-muted game-note", text: game.endNote || "" }),
        el("div", { class: "game-end-buttons" }, [change, again, fresh]),
      );
    }

    function render() {
      const running = choices !== null;
      setupBox.hidden = running;
      intro.hidden = running;
      goRow.hidden = running;
      dayBox.hidden = !running;
      if (!running) { renderSetup(); renderStats(); return; }
      const result = game.play(scenario, setup, choices);
      renderLog(result.log);
      askBox.hidden = !result.pending;
      endBox.hidden = !result.done;
      if (result.pending) renderAsk(result.pending);
      if (result.done) {
        if (!counted) { progress = record(game, scenario, progress, result.totals); counted = true; }
        renderEnd(result.totals);
      }
      renderStats();
    }

    go.addEventListener("click", () => { choices = []; counted = false; render(); dayBox.scrollIntoView({ block: "start" }); });
    start(Play.randomCode());
  }

  // ---- Parts for a game's setup panels ----
  // widgets(changed) gives a game the pieces its renderSetup is built from, so a game
  // describes its choices and writes no interface code of its own. Each piece changes the
  // game's setup through the get and set functions it is given, then calls changed().
  //   panel(title, tag, children)             a titled box; tag is a short label, or ""
  //   note(text)                              a line of small print
  //   choice(options, get, set, label)        a row of buttons, one pressed
  //   select(options, get, set, label)        a drop-down list
  //   ticks(items, values)                    tick boxes; values[item.id] is true or false
  //   table(columns, rows)                    cells are text or DOM nodes
  //   rows(items)                             a list of { text: [bold, rest], control }
  // options are [value, text] pairs.
  let widgetCount = 0;
  function widgets(changed) {
    const el = Play.element;
    const done = changed || (() => {});
    // A div, not a section: in the slides Reveal.js takes every section for a slide.
    const panel = (title, tag, children) => el("div", { class: "run-panel", role: "group", "aria-label": title }, [
      el("h4", { class: "run-panel-title" }, [el("span", { text: title }), ...(tag ? [el("span", { class: "run-tag", text: tag })] : [])]),
      ...children]);
    const note = (text) => el("p", { class: "lab-muted run-note", text });
    const choice = (options, get, set, label) => {
      const group = el("div", { class: "run-choice", role: "group", "aria-label": label });
      const draw = () => group.replaceChildren(...options.map(([value, text]) => {
        const b = el("button", { type: "button", "aria-pressed": String(get() === value), text });
        b.addEventListener("click", () => { set(value); draw(); done(); });
        return b;
      }));
      draw();
      return group;
    };
    const select = (options, get, set, label) => {
      const list = el("select", { "aria-label": label }, options.map(([value, text]) => el("option", { value: String(value), text })));
      list.value = String(get());
      list.addEventListener("change", () => { set(options.find(([value]) => String(value) === list.value)[0]); done(); });
      return list;
    };
    const ticks = (items, values) => el("ul", { class: "run-ticks" }, items.map((item) => {
      const box = el("input", { type: "checkbox", id: `run-tick-${++widgetCount}` });
      box.checked = Boolean(values[item.id]);
      box.addEventListener("change", () => { values[item.id] = box.checked; done(); });
      return el("li", { class: "run-tick" }, [box, el("label", { for: box.id, text: item.label })]);
    }));
    const cell = (value) => (typeof value === "string" || typeof value === "number" ? el("td", { text: String(value) }) : el("td", {}, [value]));
    const table = (columns, rows) => el("div", { class: "run-scroll" }, [el("table", { class: "run-table run-plain" }, [
      el("thead", {}, [el("tr", {}, columns.map((c) => el("th", { scope: "col", text: c })))]),
      el("tbody", {}, rows.map((row) => el("tr", {}, row.map(cell))))])]);
    const rows = (items) => el("ul", { class: "run-rows" }, items.map((item) => el("li", { class: "run-row" }, [
      el("p", {}, [el("strong", { text: `${item.text[0]} ` }), el("span", { text: item.text[1] || "" })]), item.control])));
    return { el, panel, note, choice, select, ticks, table, rows };
  }

  const api = { runAll, newProgress, record, clock, mount, widgets };
  if (inNode) module.exports = api;
  else window.CourseRun = window.CourseRun || api;
})();
