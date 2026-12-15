// Course practice: a "Your turn" problem with the student's own numbers. In a lecture, write
//
//   ::: {.game kind="practice" problem="download"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. A fixed problem on a slide is used up by the first student to call
// out the answer; here every student gets different numbers, types an answer, and only
// then sees the worked steps, in the lecture's own Step | Work form. "New numbers" gives
// another, and three right in a row is the goal.
//
// The problems (PROBLEMS, below) follow the rules in docs/games.md:
//   - The answer is computed from the numbers drawn, and comes out round.
//   - The student types the answer, so there is nothing to pick from or cross off.
//   - Each problem lists the answers that named mistakes would give (forgetting the x 8,
//     using the phone's total instead of its free space), so a wrong answer gets a note
//     about what probably happened.
//
// Problems are grouped by lecture in PROBLEMS, below. Each lecture's problems are tested in
// tests/game-practice*.test.js.
// The logic is plain functions, tested in tests/game-practice.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "practice";
  const GOAL = 3;          // right in a row
  const TOLERANCE = 0.005; // an answer within half a percent counts

  // 900000 -> "900,000"; 62.5 -> "62.5".
  function fmt(n) {
    return Number(n.toPrecision(6)).toLocaleString("en-US", { maximumFractionDigits: 6 });
  }
  const plural = (n, one, many) => (n === 1 ? one : many);
  const twice = (steps) => (steps === 1 ? "" : " twice");

  // "2.5 x 1,000 = 2,500" or, for two steps, "750,000 / 1,000 = 750; 750 / 1,000 = 0.75".
  function chain(value, steps, sign) {
    const parts = [];
    let v = value;
    for (let i = 0; i < steps; i++) {
      const next = sign === "×" ? v * 1000 : v / 1000;
      parts.push(`${fmt(v)} ${sign} 1,000 = ${fmt(next)}`);
      v = next;
    }
    return parts.join("; ");
  }

  const UNITS = ["KB", "MB", "GB", "TB"];

  const PROBLEMS = {
    // ==== Lecture 2: number systems ====
    // (problems for Lecture 2 go here)
    //
    //

    // ==== Lecture 3: units of measure ====

    // Lecture 3, "How to convert storage units": count the steps, multiply or divide.
    convert: {
      title: "Convert the units",
      make(r) {
        const steps = r.chance(0.65) ? 1 : 2;
        const down = r.chance(0.5); // to a smaller unit
        const big = r.int(steps, UNITS.length - 1);
        const small = big - steps;
        // The amount in the bigger unit; the amount in the smaller one follows from it.
        const inBig = r.pick([0.25, 0.5, 0.75, 1.5, 2.5, 3, 4.5, 6, 8, 12, 40, 64]);
        const inSmall = inBig * Math.pow(1000, steps);
        const [value, from, to, answer] = down
          ? [inBig, UNITS[big], UNITS[small], inSmall]
          : [inSmall, UNITS[small], UNITS[big], inBig];
        const sign = down ? "×" : "÷";
        return {
          text: `What is ${fmt(value)} ${from} in ${to}?`,
          unit: to,
          answer,
          steps: [
            [`${from} to ${to}: ${steps === 1 ? "one step" : "two steps"} ${down ? "down" : "up"}`,
              `${down ? "multiply" : "divide"} by 1,000${twice(steps)}`],
            [down ? "Multiply" : "Divide", chain(value, steps, sign)],
            ["Check", `a ${down ? "smaller" : "bigger"} unit needs a ${down ? "bigger" : "smaller"} number: ` +
              `${fmt(answer)} is ${down ? "more" : "less"} than ${fmt(value)}`],
          ],
          result: `${fmt(value)} ${from} = ${fmt(answer)} ${to}`,
          mistakes: [
            [down ? value / Math.pow(1000, steps) : value * Math.pow(1000, steps),
              `Going to a ${down ? "smaller" : "bigger"} unit, ${down ? "multiply" : "divide"}: a ${down ? "smaller" : "bigger"} unit needs a ${down ? "bigger" : "smaller"} number.`],
            [answer * 1000, `Count the steps from ${from} to ${to}: each step is 1,000.`],
            [answer / 1000, `Count the steps from ${from} to ${to}: each step is 1,000.`],
          ],
        };
      },
    },

    // Lecture 3, worked example 3 and "Your turn": how many files fit in the free space?
    fit: {
      title: "How many fit?",
      make(r) {
        const item = r.pick([
          { one: "photo", many: "photos", sizes: [2, 3, 4, 5, 6] },
          { one: "song", many: "songs", sizes: [3, 4, 5, 6, 8] },
          { one: "video", many: "videos", sizes: [200, 250, 400, 500] },
        ]);
        const size = r.pick(item.sizes);
        const total = r.pick([64, 128, 256, 512]);
        let free;
        do { free = r.pick([6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60]); }
        while (free >= total / 2 || !Number.isInteger((free * 1000) / size));
        const answer = (free * 1000) / size;
        return {
          text: `A ${total} GB phone has ${free} GB free. About how many ${fmt(size)} MB ${item.many} will fit?`,
          unit: item.many,
          answer,
          steps: [
            ["Put both in the same unit", `${free} GB = ${fmt(free * 1000)} MB`],
            [`Divide the space by one ${item.one}'s size`, `${fmt(free * 1000)} ÷ ${fmt(size)} = ${fmt(answer)}`],
            ["Leave out", `the phone's ${total} GB total: only the free space counts`],
          ],
          result: `About ${fmt(answer)} ${plural(answer, item.one, item.many)} fit.`,
          mistakes: [
            [(total * 1000) / size, `That is the phone's whole ${total} GB. Only the ${free} GB of free space counts.`],
            [free / size, `Put both in the same unit first: ${free} GB is ${fmt(free * 1000)} MB.`],
            [free * 1000 * size, "Divide the space by the size of one file; don't multiply."],
          ],
        };
      },
    },

    // Lecture 3, "How to work out a download time": size in bits, then divide by the speed.
    download: {
      title: "How long is the download?",
      make(r) {
        for (;;) {
          const seconds = r.pick([20, 24, 32, 40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480]);
          const mbps = r.pick([10, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500]);
          const mb = (seconds * mbps) / 8; // the file's size in megabytes
          const inGb = mb >= 1000;
          const n = inGb ? mb / 1000 : mb;
          // Round sizes only: 1.2 GB or 300 MB, not 93.75 MB.
          if (Math.abs(n - Number(n.toPrecision(2))) > 1e-9 || (!inGb && (!Number.isInteger(n) || n < 20))) continue;
          const unit = inGb ? "GB" : "MB";
          const noun = mb >= 20000 ? "game" : mb >= 1000 ? "movie" : "video";
          const megabits = mb * 8;
          const steps = inGb
            ? [["Put the size in bits", `${fmt(n)} GB × 8 = ${fmt(n * 8)} Gb`],
              ["Match the prefix to Mbps", `${fmt(n * 8)} Gb = ${fmt(megabits)} Mb`]]
            : [["Put the size in bits", `${fmt(n)} MB × 8 = ${fmt(megabits)} Mb`]];
          steps.push(["Divide by the speed", `${fmt(megabits)} Mb ÷ ${fmt(mbps)} Mbps = ${fmt(seconds)} seconds`]);
          const mistakes = [
            [seconds / 8, "That is what you get if you forget the × 8: the size is in bytes, and the speed is in bits."],
            [seconds * 8, "Multiply the size by 8 once, to turn bytes into bits. Then divide by the speed."],
          ];
          if (inGb) {
            mistakes.push([seconds / 1000, `Match the prefix: ${fmt(n * 8)} Gb is ${fmt(megabits)} Mb.`]);
            mistakes.push([seconds / 8000, `Two things to fix: multiply the size by 8 to get bits, and turn Gb into Mb.`]);
          }
          return {
            text: `How long does a ${fmt(n)} ${unit} ${noun} take to download on ${/^8/.test(String(mbps)) ? "an" : "a"} ${fmt(mbps)} Mbps connection, at best?`,
            unit: "seconds",
            answer: seconds,
            steps,
            result: `About ${fmt(seconds)} seconds, and longer in practice.`,
            mistakes,
          };
        }
      },
    },

    // ==== Lecture 4: components and storage ====

    // Lecture 4, "How to work out how many discs or drives you need": same unit, divide,
    // round up. The capacities are the lecture's. Answers stay at 30 or under, and a
    // quotient that needs rounding sits well clear of a whole number, so the answer, the
    // one below it, and the unrounded quotient can't be taken for one another.
    need: {
      title: "How many do you need?",
      make(r) {
        const MEDIA = [
          { one: "CD", many: "CDs", cap: 700, unit: "MB" },
          { one: "DVD", many: "DVDs", cap: 4.7, unit: "GB" },
          { one: "dual-layer DVD", many: "dual-layer DVDs", cap: 8.5, unit: "GB" },
          { one: "Blu-ray disc", many: "Blu-ray discs", cap: 25, unit: "GB" },
          { one: "dual-layer Blu-ray disc", many: "dual-layer Blu-ray discs", cap: 50, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 8, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 32, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 64, unit: "GB" },
        ];
        const NOUNS = ["photo library", "video project", "game library", "music collection"];
        for (;;) {
          const media = r.pick(MEDIA);
          const capMb = media.unit === "MB" ? media.cap : media.cap * 1000;
          // The data: in GB, or (for the big media) sometimes in TB, so the units differ.
          const inTb = media.cap >= 25 && r.chance(0.4);
          const amount = inTb ? r.pick([0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5]) : r.pick([5, 6, 8, 10, 12, 15, 20, 30, 40, 60, 80, 100, 120, 150, 200, 250, 300, 400]);
          const dataUnit = inTb ? "TB" : "GB";
          const dataMb = amount * (inTb ? 1e6 : 1e3);
          const raw = dataMb / capMb;
          const answer = Math.ceil(raw - 1e-9);
          const whole = Math.abs(raw - Math.round(raw)) < 1e-9;
          if (answer < 2 || answer > 30) continue;
          if (!whole && (answer - raw < 0.2 || raw - Math.floor(raw) < 0.1)) continue;

          const sameUnit = dataUnit === media.unit;
          // Both amounts in the disc's or drive's own unit.
          const dataIn = media.unit === "MB" ? dataMb : dataMb / 1000;
          const shown = whole ? fmt(Math.round(raw)) : (Math.round(raw * 10) / 10).toFixed(1);
          const mistakes = [];
          if (!whole) {
            mistakes.push([Math.floor(raw), `Round up, not down: ${shown} means ${fmt(answer - 1)} full and one more partly filled, and a partly filled ${media.one} is still a whole one.`]);
            mistakes.push([raw, `Round up to a whole number: you can't use part of a ${media.one}.`]);
          }
          if (!sameUnit) {
            const naive = amount / media.cap;
            const note = `Put both in the same unit first: ${fmt(amount)} ${dataUnit} is ${fmt(dataIn)} ${media.unit}.`;
            mistakes.push([naive, note], [Math.ceil(naive), note]);
          }
          const flipped = capMb / dataMb;
          const flipNote = `Divide the data by the size of one ${media.one}, not the other way around.`;
          mistakes.push([flipped, flipNote]);
          return {
            text: `A ${fmt(amount)} ${dataUnit} ${r.pick(NOUNS)} needs backing up. How many ${fmt(media.cap)} ${media.unit} ${media.many} would it take?`,
            unit: media.many,
            answer,
            steps: [
              ["Put both in the same unit", sameUnit ? `both in ${media.unit} already` : `${fmt(amount)} ${dataUnit} = ${fmt(dataIn)} ${media.unit}`],
              ["Divide", `${fmt(dataIn)} \u00f7 ${fmt(media.cap)} = ${shown}`],
              ["Round up", whole ? `exactly ${fmt(answer)} (nothing to round)` : `${fmt(answer)}: a partly filled ${media.one} is still a whole one`],
            ],
            result: `It takes ${fmt(answer)} ${media.many}.`,
            mistakes,
          };
        }
      },
    },

    // ==== Lecture 5: ports and connectors ====
    // (problems for Lecture 5 go here)
    //
    //
  };

  // Problem number n for a code. The same code and number always give the same problem.
  function makeProblem(type, code, n) {
    const spec = PROBLEMS[type];
    if (!spec) return null;
    const problem = spec.make(Play.rng(KIND, code, `${type}:${n}`));
    problem.type = type;
    // A mistake that happens to give the right answer isn't a mistake.
    problem.mistakes = problem.mistakes.filter(([value]) => !close(value, problem.answer));
    return problem;
  }

  const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * TOLERANCE;

  // What the student typed, as a number: commas and spaces are fine. null if it isn't one.
  function readNumber(text) {
    const tidy = String(text || "").replace(/[,\s]/g, "");
    if (!/^\d*\.?\d+$|^\d+\.$/.test(tidy)) return null;
    return Number(tidy);
  }

  // { ok, value, note }: note names the likely mistake when the answer matches one.
  function grade(problem, text) {
    const value = readNumber(text);
    if (value === null) return { ok: false, value: null, note: "" };
    if (close(value, problem.answer)) return { ok: true, value, note: "" };
    const mistake = problem.mistakes.find(([wrong]) => close(value, wrong));
    return { ok: false, value, note: mistake ? mistake[1] : "" };
  }

  // The run of right answers: a wrong one starts it again.
  const streakAfter = (streak, ok) => (ok ? streak + 1 : 0);

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    const type = box.dataset.problem;
    const spec = PROBLEMS[type];
    if (!spec) { box.textContent = `No practice problem is called "${type}".`; return; }

    const code = Play.randomCode();
    let n = 0;
    let problem = makeProblem(type, code, n);
    let result = null; // the grade, once the student has checked an answer
    let streak = 0;

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const run = element("span", { class: "game-stat practice-run" });
    const fresh = element("button", { type: "button", text: "New numbers" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: spec.title }), run, fresh]);
    const ask = element("p", { class: "practice-ask" });
    const input = element("input", { type: "text", inputmode: "decimal", class: "game-code-input practice-input", autocomplete: "off" });
    const unit = element("span", { class: "practice-unit" });
    const check = element("button", { type: "button", class: "lab-primary", text: "Check" });
    const row = element("div", { class: "practice-row" }, [input, unit, check]);
    const status = element("div", { class: "lab-status practice-status", "aria-live": "polite" });

    function submit() {
      if (result) return;
      const graded = grade(problem, input.value);
      if (graded.value === null) {
        status.replaceChildren(element("p", { class: "lab-warn", text: "Type a number, such as 2,500 or 0.75." }));
        return;
      }
      result = graded;
      streak = streakAfter(streak, graded.ok);
      render();
      fresh.focus();
    }

    function next() {
      n += 1;
      problem = makeProblem(type, code, n);
      result = null;
      input.value = "";
      render();
      input.focus();
    }

    function render() {
      run.textContent = `In a row: ${Math.min(streak, GOAL)} of ${GOAL}${streak >= GOAL ? " ✓" : ""}`;
      run.className = "game-stat practice-run" + (streak >= GOAL ? " lab-ok" : "");
      ask.textContent = problem.text;
      unit.textContent = problem.unit;
      input.setAttribute("aria-label", `Your answer, in ${problem.unit}`);
      input.disabled = !!result;
      check.disabled = !!result;
      if (!result) {
        status.replaceChildren(element("p", { class: "lab-muted", text: "Work it out on paper, then type your answer. The steps appear after you check." }));
        return;
      }
      const head = element("p", {}, [
        element("span", { class: result.ok ? "lab-ok" : "lab-bad", text: result.ok ? "✓ Right. " : "✗ Not quite. " }),
        element("span", { text: problem.result + (result.note ? " " + result.note : "") })]);
      const parts = [head, Play.stepsTable(problem.steps)];
      if (result.ok && streak === GOAL) {
        parts.push(element("p", { class: "lab-ok", text: `✓ ${GOAL} in a row: you have the method. Keep going if you like.` }));
      }
      status.replaceChildren(...parts);
    }

    check.addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    fresh.addEventListener("click", next);

    box.replaceChildren(bar, ask, row, status);
    render();
  }

  if (inNode) {
    module.exports = { KIND, GOAL, TOLERANCE, PROBLEMS, fmt, makeProblem, readNumber, grade, streakAfter };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='practice']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
