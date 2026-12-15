// Course game: Bigger or Faster? (Lecture 3). In a lecture, write
//
//   ::: {.game kind="bigger"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. Two cards appear; the student picks the bigger amount of data, the
// faster connection, or the download that finishes first. Twelve rounds in three levels,
// three lives. Early rounds can be judged by eye; later ones are close enough to need the
// lecture's methods (convert the units, divide bits by 8, work out the download time).
//
// Every round is generated from the game code (theme/games/play.js), so the answers are
// computed, never written by hand, and two students with different codes can't copy.
// The rules each round keeps (docs/games.md):
//   - One clear answer: the two sides differ by at least 20%, in the lecture's decimal
//     units (1 GB = 1,000 MB), so rounding never decides a round.
//   - No giveaway: the shortcuts a student might try ("the bigger number wins", "bits and
//     bytes are the same", "the smaller file finishes first") are each right only about
//     half the time. Each round records which shortcuts pick the wrong card (traps), and
//     tests/game-bigger.test.js plays each shortcut through thousands of games.
//
// The logic is plain functions, tested in tests/game-bigger.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "bigger";
  const ROUNDS = 12;
  const LIVES = 3;
  const MIN_GAP = 1.2; // the bigger side is at least 20% bigger

  // Each level: the kinds of round it draws (shuffled), and how far apart the two sides
  // are, as a ratio. Closer is harder.
  const LEVELS = [
    { name: "Level 1: units", band: [2, 8],
      rounds: [["units", "storage", 1], ["units", "rate", 1], ["units", "clock", 1], ["units", "either", 1]] },
    { name: "Level 2: bits and bytes", band: [1.5, 4],
      rounds: [["units", "storage", 2], ["bits", false], ["collection"], ["bits", false]] },
    { name: "Level 3: two steps", band: [1.25, 2],
      rounds: [["download"], ["download"], ["bits", true], ["collection"]] },
  ];

  const FAMILIES = {
    storage: {
      ask: "Which is more data?", more: "more data", sub: "",
      units: [["KB", 1e3], ["MB", 1e6], ["GB", 1e9], ["TB", 1e12], ["PB", 1e15]],
    },
    rate: {
      ask: "Which moves data faster?", more: "faster", sub: "",
      units: [["Kbps", 1e3], ["Mbps", 1e6], ["Gbps", 1e9], ["Tbps", 1e12]],
    },
    clock: {
      ask: "Which clock ticks more times each second?", more: "more ticks each second", sub: "a processor's clock",
      units: [["MHz", 1e6], ["GHz", 1e9]],
    },
  };

  // Typical sizes from the lecture's "How big is that?" slide, varied a little.
  const ITEMS = [
    { one: "page of text", many: "pages of text", unit: "KB", bytes: 1e3, sizes: [2, 3, 4] },
    { one: "photo", many: "photos", unit: "MB", bytes: 1e6, sizes: [2, 3, 4, 5, 6] },
    { one: "song", many: "songs", unit: "MB", bytes: 1e6, sizes: [3, 4, 5] },
    { one: "HD movie", many: "HD movies", unit: "GB", bytes: 1e9, sizes: [2, 3, 4, 5] },
    { one: "big game", many: "big games", unit: "GB", bytes: 1e9, sizes: [50, 80, 100, 120, 150] },
  ];

  // Network speeds that divide by 8 without a long decimal.
  const NET_MBPS = [8, 10, 16, 20, 24, 40, 48, 50, 80, 100, 160, 200, 240, 400, 480, 500, 800];
  const NET_GBPS = [1, 2, 4, 8, 10];
  const PREFIXES = [["K", 1e3], ["M", 1e6], ["G", 1e9]];

  // Download speeds in Mbps, and times in seconds, that give round file sizes.
  const PLAN_MBPS = [5, 8, 10, 16, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500, 1000, 2000];
  const TIMES = [20, 24, 30, 32, 40, 48, 50, 60, 64, 80, 96, 100, 120, 160, 200, 240, 300, 400, 480, 600, 800];

  const MANTISSAS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 9, 10];

  // The nearest "round" number: one of MANTISSAS times a power of ten.
  function clean(x) {
    const e = Math.floor(Math.log10(x));
    const m = x / Math.pow(10, e);
    let best = MANTISSAS[0];
    MANTISSAS.forEach((c) => { if (Math.abs(Math.log(c / m)) < Math.abs(Math.log(best / m))) best = c; });
    return Number((best * Math.pow(10, e)).toPrecision(3));
  }

  // 900000 -> "900,000"; 62.5 -> "62.5"; 0.9 -> "0.9".
  function fmt(n) {
    return Number(n.toPrecision(6)).toLocaleString("en-US", { maximumFractionDigits: 4 });
  }

  const ratioOf = (a, b) => Math.max(a, b) / Math.min(a, b);
  const inBand = (ratio, band) => ratio >= Math.max(MIN_GAP, band[0] * 0.9) && ratio <= band[1] * 1.15;
  const compare = (a, b, unit) => `${fmt(a)} ${unit} is ${a > b ? "more" : "less"} than ${fmt(b)} ${unit}`;
  const times = (steps) => (steps === 1 ? "" : " twice");

  // "900,000 KB ÷ 1,000 = 900; 900 ÷ 1,000 = 0.9 GB": one division per step up.
  function divideWork(value, fromUnit, toUnit, steps) {
    const parts = [];
    let v = value;
    for (let i = 0; i < steps; i++) {
      const next = v / 1000;
      parts.push(`${fmt(v)}${i === 0 ? " " + fromUnit : ""} ÷ 1,000 = ${fmt(next)}${i === steps - 1 ? " " + toUnit : ""}`);
      v = next;
    }
    return parts.join("; ");
  }

  // Put the two sides in a random order. sides[0] is the winner going in.
  function finish(r, round, winner, loser) {
    const winnerFirst = r.chance(0.5);
    round.cards = winnerFirst ? [winner.card, loser.card] : [loser.card, winner.card];
    round.answer = winnerFirst ? 0 : 1;
    round.ratio = ratioOf(winner.value, loser.value);
    // Each shortcut names the side it would pick ("winner" or "loser"); turn that into
    // the card's position, and list the shortcuts that pick the wrong card.
    round.naive = {};
    round.traps = [];
    Object.entries(round.shortcuts).forEach(([name, pick]) => {
      round.naive[name] = pick === "winner" ? round.answer : 1 - round.answer;
      if (pick === "loser") round.traps.push(name);
    });
    delete round.shortcuts;
    return round;
  }

  // Two amounts in different units of one family: 900,000 KB or 0.5 TB?
  function unitsRound(r, familyName, steps, band) {
    const name = familyName === "either" ? r.pick(["storage", "rate"]) : familyName;
    const family = FAMILIES[name];
    const smallWins = r.chance(0.5); // drawn once, so a retry can't tilt the odds
    for (;;) {
      const hi = r.int(steps, family.units.length - 1);
      const lo = hi - steps;
      const [hiUnit, hiSize] = family.units[hi];
      const [loUnit, loSize] = family.units[lo];
      const big = name === "clock" ? clean(r.between(1, 5)) : clean(r.between(0.25, 8));
      const ratio = r.between(band[0], band[1]);
      const small = clean((big * hiSize / loSize) * (smallWins ? ratio : 1 / ratio));
      const bigValue = big * hiSize;
      const smallValue = small * loSize;
      if (!inBand(ratioOf(bigValue, smallValue), band)) continue;

      const converted = smallValue / hiSize; // the small-unit amount, in the bigger unit
      // Real clocks: from a few hundred MHz to about 6 GHz.
      if (name === "clock" && (converted < 0.3 || converted > 6)) continue;
      const bigSide = { value: bigValue, card: { main: `${fmt(big)} ${hiUnit}`, sub: family.sub } };
      const smallSide = { value: smallValue, card: { main: `${fmt(small)} ${loUnit}`, sub: family.sub } };
      const winner = smallWins ? smallSide : bigSide;
      const round = {
        type: "units", family: name, ask: family.ask,
        steps: [
          [`${loUnit} to ${hiUnit}: ${steps === 1 ? "one step" : "two steps"} up`, `divide by 1,000${times(steps)}`],
          ["Divide", divideWork(small, loUnit, hiUnit, steps)],
          ["Compare", compare(converted, big, hiUnit)],
        ],
        result: `${winner.card.main} is ${family.more}.`,
        // The amount in the smaller unit always shows the bigger number.
        shortcuts: { number: smallWins ? "winner" : "loser" },
      };
      return finish(r, round, winner, smallWins ? bigSide : smallSide);
    }
  }

  // A network speed in bits per second against a copy speed in bytes per second.
  // mismatch: the prefixes differ too (Gbps against MB/s), as in the lecture's check.
  function bitsRound(r, mismatch, band) {
    const netWins = r.chance(0.5);
    for (;;) {
      const netPrefix = r.chance(0.35) ? 2 : 1; // Gbps or Mbps
      const net = r.pick(netPrefix === 2 ? NET_GBPS : NET_MBPS);
      const drivePrefix = mismatch ? netPrefix - 1 : netPrefix;
      const [netLetter, netSize] = PREFIXES[netPrefix];
      const [driveLetter, driveSize] = PREFIXES[drivePrefix];
      const netBytes = (net * netSize) / 8; // bytes per second
      const ratio = r.between(band[0], band[1]);
      const drive = clean((netBytes / driveSize) * (netWins ? 1 / ratio : ratio));
      const driveBytes = drive * driveSize;
      if (!inBand(ratioOf(netBytes, driveBytes), band)) continue;
      if (drive > 9000 || drive < 0.5) continue;

      const inDriveUnit = netBytes / driveSize; // the network speed, in the drive's unit
      const netInDrivePrefix = (net * netSize) / driveSize; // still bits, in the drive's prefix
      const netSide = { value: netBytes, card: { main: `${fmt(net)} ${netLetter}bps`, sub: "a network connection" } };
      const driveSide = { value: driveBytes, card: { main: `${fmt(drive)} ${driveLetter}B/s`, sub: "a drive copying files" } };
      const work = mismatch
        ? `${fmt(net)} ${netLetter}bps = ${fmt(netInDrivePrefix)} ${driveLetter}bps; ${fmt(netInDrivePrefix)} ÷ 8 = ${fmt(inDriveUnit)} ${driveLetter}B/s`
        : `${fmt(net)} ${netLetter}bps ÷ 8 = ${fmt(inDriveUnit)} ${driveLetter}B/s`;
      const winner = netWins ? netSide : driveSide;
      const round = {
        type: "bits", mismatch, ask: "Which moves data faster?",
        steps: [
          ["Bits to bytes", "divide by 8: there are 8 bits in a byte"],
          ["Divide", work],
          ["Compare", compare(inDriveUnit, drive, `${driveLetter}B/s`)],
        ],
        result: `${winner.card.main} is faster.`,
        shortcuts: {
          // "The bigger number wins."
          number: (net > drive) === netWins ? "winner" : "loser",
          // "Mbps and MB/s are the same thing": right about prefixes, wrong about bits.
          sameUnit: (net * netSize > drive * driveSize) === netWins ? "winner" : "loser",
        },
      };
      return finish(r, round, winner, netWins ? driveSide : netSide);
    }
  }

  // Many small things against a few big ones: 5,000 photos or 3 movies?
  function collectionRound(r, band) {
    const manyWins = r.chance(0.5);
    for (;;) {
      const [a, b] = r.shuffle(ITEMS);
      const aSize = r.pick(a.sizes);
      const bSize = r.pick(b.sizes);
      const aEach = aSize * a.bytes;
      const bEach = bSize * b.bytes;
      // Neighbors on the lecture's ladder: far enough apart to matter, close enough that
      // the counts stay believable (thousands of photos, not millions of pages).
      if (ratioOf(aEach, bEach) < 10 || ratioOf(aEach, bEach) > 2500) continue;
      const [few, fewSize, fewEach, many, manySize, manyEach] =
        aEach > bEach ? [a, aSize, aEach, b, bSize, bEach] : [b, bSize, bEach, a, aSize, aEach];
      const fewCount = clean(r.between(1, 40));
      const ratio = r.between(band[0], band[1]);
      const manyCount = clean((fewCount * fewEach / manyEach) * (manyWins ? ratio : 1 / ratio));
      if (!Number.isInteger(fewCount) || !Number.isInteger(manyCount) || manyCount <= fewCount) continue;
      if (manyCount > 60000) continue;
      const fewTotal = fewCount * fewEach;
      const manyTotal = manyCount * manyEach;
      if (!inBand(ratioOf(fewTotal, manyTotal), band)) continue;

      const label = (count, item) => `${fmt(count)} ${count === 1 ? item.one : item.many}`;
      const fewSide = { value: fewTotal, card: { main: label(fewCount, few), sub: `at ${fmt(fewSize)} ${few.unit} each` } };
      const manySide = { value: manyTotal, card: { main: label(manyCount, many), sub: `at ${fmt(manySize)} ${many.unit} each` } };
      const manyInOwn = manyCount * manySize; // in the small item's unit
      const fewInOwn = fewCount * fewSize;
      const unitSteps = Math.round(Math.log10(few.bytes / many.bytes) / 3);
      const manyInFew = manyTotal / few.bytes;
      const steps = [
        ["Multiply each", `${fmt(manyCount)} × ${fmt(manySize)} ${many.unit} = ${fmt(manyInOwn)} ${many.unit}; ` +
          `${fmt(fewCount)} × ${fmt(fewSize)} ${few.unit} = ${fmt(fewInOwn)} ${few.unit}`],
      ];
      if (unitSteps > 0) steps.push(["Put both in the same unit", divideWork(manyInOwn, many.unit, few.unit, unitSteps)]);
      steps.push(["Compare", compare(manyInFew, fewInOwn, few.unit)]);
      const winner = manyWins ? manySide : fewSide;
      const round = {
        type: "collection", ask: "Which takes more storage?",
        steps,
        result: `${winner.card.main} take${winner === fewSide && fewCount === 1 ? "s" : ""} more storage.`,
        shortcuts: {
          count: manyWins ? "winner" : "loser", // "more things is more data"
          each: manyWins ? "loser" : "winner",  // "the bigger thing wins"
        },
      };
      return finish(r, round, winner, manyWins ? fewSide : manySide);
    }
  }

  // "1.2 GB" or "300 MB" for a size in megabytes, or null when it isn't a round number.
  function fileSize(mb) {
    const [n, unit] = mb >= 1000 ? [mb / 1000, "GB"] : [mb, "MB"];
    if (Math.abs(n - Number(n.toPrecision(2))) > 1e-9) return null;
    if (unit === "MB" && !Number.isInteger(n)) return null;
    return { n, unit, mb, text: `${fmt(n)} ${unit}` };
  }

  const planText = (mbps) => (mbps >= 1000 ? `${fmt(mbps / 1000)} Gbps` : `${fmt(mbps)} Mbps`);
  // "an 8 Mbps connection", "a 20 Mbps connection".
  const article = (text) => (/^(8|11\b|18\b)/.test(text) ? "an" : "a");

  // Two downloads. The bigger file is always on the faster connection, so neither "the
  // smaller file" nor "the faster plan" is a safe guess: only the two times decide it.
  function downloadRound(r, band) {
    const bigFirst = r.chance(0.5); // does the bigger file finish first?
    for (;;) {
      const firstTime = r.pick(TIMES);
      const ratio = r.between(band[0], band[1]);
      const lastTime = TIMES.reduce((best, t) =>
        (Math.abs(Math.log(t / (firstTime * ratio))) < Math.abs(Math.log(best / (firstTime * ratio))) ? t : best));
      if (!inBand(lastTime / firstTime, band)) continue;
      const [slowPlan, fastPlan] = r.shuffle(PLAN_MBPS).slice(0, 2).sort((x, y) => x - y);
      // The bigger file gets the faster plan.
      const big = { time: bigFirst ? firstTime : lastTime, mbps: fastPlan };
      const small = { time: bigFirst ? lastTime : firstTime, mbps: slowPlan };
      big.size = fileSize((big.time * big.mbps) / 8);
      small.size = fileSize((small.time * small.mbps) / 8);
      if (!big.size || !small.size) continue;
      if (big.size.mb < small.size.mb * 1.5 || big.size.mb > 200000 || small.size.mb < 10) continue;

      const side = (d) => ({
        value: d.time,
        card: {
          main: `${article(d.size.text) === "an" ? "An" : "A"} ${d.size.text} file`,
          sub: `on ${article(planText(d.mbps))} ${planText(d.mbps)} connection`,
        },
      });
      const work = (d) => {
        const megabits = d.size.mb * 8;
        const toMb = d.size.unit === "GB"
          ? `${d.size.text} = ${fmt(d.size.mb)} MB; ${fmt(d.size.mb)} × 8 = ${fmt(megabits)} Mb`
          : `${d.size.text} × 8 = ${fmt(megabits)} Mb`;
        const speed = d.mbps >= 1000 ? `${fmt(d.mbps)} Mbps (${planText(d.mbps)})` : `${fmt(d.mbps)} Mbps`;
        return [
          [`${d.size.text}: put the size in megabits`, toMb],
          [`${d.size.text}: divide by the speed`, `${fmt(megabits)} Mb ÷ ${speed} = ${fmt(d.time)} seconds`],
        ];
      };
      const [winner, loser] = bigFirst ? [big, small] : [small, big];
      const round = {
        type: "download", ask: "Which download finishes first, at best?",
        steps: [...work(winner), ...work(loser),
          ["Compare", `${fmt(winner.time)} seconds is less than ${fmt(loser.time)} seconds`]],
        result: `The ${winner.size.text} file finishes first.`,
        shortcuts: {
          size: bigFirst ? "loser" : "winner",  // "the smaller file finishes first"
          speed: bigFirst ? "winner" : "loser", // "the faster connection finishes first"
        },
      };
      // For a download, the smaller time wins; finish() only needs winner and loser.
      const made = finish(r, round, side(winner), side(loser));
      made.ratio = loser.time / winner.time;
      return made;
    }
  }

  // What to say after a wrong pick, by the shortcut that most likely led there.
  const TRAP_NOTES = {
    number: "The bigger number isn't always the bigger amount. Read the unit first.",
    sameUnit: "A small b is bits and a big B is bytes: divide the bits by 8 before you compare.",
    count: "More things isn't more data when each one is much smaller.",
    each: "One big thing can be outweighed by thousands of small ones.",
    size: "The bigger file was on a faster connection. Work out both times.",
    speed: "The faster connection had a bigger file to move. Work out both times.",
  };
  const TRAP_ORDER = ["sameUnit", "number", "count", "each", "size", "speed"];
  function trapNote(round) {
    const name = TRAP_ORDER.find((t) => round.traps.includes(t));
    return name ? TRAP_NOTES[name] : "";
  }

  function makeRound(r, spec, band) {
    if (spec[0] === "units") return unitsRound(r, spec[1], spec[2], band);
    if (spec[0] === "bits") return bitsRound(r, spec[1], band);
    if (spec[0] === "collection") return collectionRound(r, band);
    return downloadRound(r, band);
  }

  // The twelve rounds for a game code.
  function makeRounds(code) {
    const r = Play.rng(KIND, code, "rounds");
    const rounds = [];
    LEVELS.forEach((level, at) => {
      r.shuffle(level.rounds).forEach((spec) => {
        const round = makeRound(r, spec, level.band);
        round.level = at + 1;
        rounds.push(round);
      });
    });
    return rounds;
  }

  // ---- The game: a plain object, changed only by choose() and advance() ----

  function newGame(code) {
    return {
      code: Play.normalizeCode(code), rounds: makeRounds(code), index: 0, lives: LIVES,
      correct: 0, streak: 0, best: 0, picked: null, over: false, won: false,
    };
  }

  // Pick card 0 or 1 in the current round. A wrong pick costs a life.
  function choose(game, side) {
    if (game.over || game.picked !== null || (side !== 0 && side !== 1)) return game;
    const right = side === game.rounds[game.index].answer;
    const next = { ...game, picked: side };
    if (right) {
      next.correct += 1;
      next.streak += 1;
      next.best = Math.max(next.best, next.streak);
    } else {
      next.lives -= 1;
      next.streak = 0;
    }
    if (next.lives === 0) next.over = true;
    else if (game.index === game.rounds.length - 1) { next.over = true; next.won = true; }
    return next;
  }

  function advance(game) {
    if (game.over || game.picked === null) return game;
    return { ...game, index: game.index + 1, picked: null };
  }

  const describeScore = (score) => `${score} of ${ROUNDS} right` + (score >= ROUNDS - LIVES + 1 ? ", all rounds finished" : "");

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    let game = newGame(Play.randomCode());

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: start, describe: describeScore });
    const lives = element("span", { class: "game-stat" });
    const progress = element("span", { class: "game-stat" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "Bigger or Faster?" }),
      controls.label, progress, lives, controls.fresh, controls.toggle]);

    const ask = element("p", { class: "bigger-ask" });
    const cards = [0, 1].map((side) => {
      const button = element("button", { type: "button", class: "bigger-card" });
      button.addEventListener("click", () => { game = choose(game, side); render(true); });
      return button;
    });
    const stage = element("div", { class: "bigger-stage" }, [cards[0], element("span", { class: "bigger-or", text: "or" }), cards[1]]);
    const status = element("div", { class: "lab-status bigger-status", "aria-live": "polite" });
    const nextButton = element("button", { type: "button", class: "lab-primary", text: "Next round" });
    nextButton.addEventListener("click", () => { game = advance(game); render(); cards[0].focus(); });
    const note = element("p", { class: "lab-muted game-note",
      text: "1 GB = 1,000 MB, and 8 bits = 1 byte. Download times are at best. A wrong pick costs a life." });

    function start(code) {
      game = newGame(code);
      render();
    }

    function render(justPicked) {
      const round = game.rounds[game.index];
      const answered = game.picked !== null;
      controls.show(game.code);
      progress.textContent = `Round ${game.index + 1} of ${ROUNDS}`;
      lives.textContent = `Lives: ${"♥".repeat(game.lives)}${"♡".repeat(LIVES - game.lives)}`;
      lives.setAttribute("aria-label", `${game.lives} of ${LIVES} lives left`);
      ask.textContent = round.ask;

      cards.forEach((button, side) => {
        const card = round.cards[side];
        const isAnswer = side === round.answer;
        const children = [element("span", { class: "bigger-main", text: card.main })];
        if (card.sub) children.push(element("span", { class: "bigger-sub", text: card.sub }));
        let cls = "bigger-card";
        if (answered) {
          const mine = side === game.picked;
          cls += isAnswer ? " bigger-right" : mine ? " bigger-wrong" : " bigger-other";
          const tag = isAnswer ? "✓ " + (mine ? "Your pick" : "The answer") : mine ? "✗ Your pick" : "";
          if (tag) children.push(element("span", { class: "bigger-tag", text: tag }));
        }
        button.className = cls;
        button.disabled = answered;
        button.replaceChildren(...children);
      });

      const parts = [];
      if (!answered) {
        parts.push(element("p", { class: "lab-muted", text: LEVELS[round.level - 1].name + ". Pick a card." }));
      } else {
        const right = game.picked === round.answer;
        const head = element("p", {}, [
          element("span", { class: right ? "lab-ok" : "lab-bad", text: right ? "✓ Right. " : "✗ Not this time. " }),
          element("span", { text: round.result + (right ? "" : " " + trapNote(round)) }),
        ]);
        parts.push(head, Play.stepsTable(round.steps));
        if (game.over) parts.push(endPanel());
        else parts.push(nextButton);
      }
      status.replaceChildren(...parts);
      if (justPicked) (game.over ? status.querySelector("button") : nextButton).focus();
    }

    function endPanel() {
      const again = element("button", { type: "button", class: "lab-primary", text: "New game" });
      again.addEventListener("click", () => start(Play.randomCode()));
      const same = element("button", { type: "button", text: "Same game again" });
      same.addEventListener("click", () => start(game.code));
      const words = game.won
        ? `You finished all ${ROUNDS} rounds with ${game.correct} right. Best streak: ${game.best}.`
        : `Out of lives in round ${game.index + 1}, with ${game.correct} right. A new game has new numbers.`;
      return element("div", { class: "game-end" }, [
        element("p", {}, [element("span", { class: game.won ? "lab-ok" : "lab-warn", text: game.won ? "✓ Game complete. " : "Game over. " }),
          element("span", { text: words })]),
        element("p", {}, [element("span", { text: "Completion code: " }),
          element("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, game.correct) })]),
        element("p", { class: "game-end-buttons" }, [again, same]),
      ]);
    }

    box.replaceChildren(bar, controls.form, ask, stage, status, note);
    render();
  }

  if (inNode) {
    module.exports = {
      KIND, ROUNDS, LIVES, MIN_GAP, LEVELS, TRAP_NOTES, clean, fmt, fileSize, makeRounds, newGame, choose, advance,
      trapNote, describeScore,
    };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='bigger']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
