// Build It for the Client (Lecture 4). Three clients say what they do, in their own words,
// and what they can spend. The student picks parts from a shelf and hands the build over
// once; it is then judged against the client's need and the money.
//
// Use: ::: {.game kind="build"}
//
// The rules (docs/games.md):
//   - Every judgment is a rule Lecture 4 states (see RULES below, in the lecture's words).
//   - A client never names a part. Each client is a structured need (how much is open at
//     once, how much is saved, how the computer is treated, what the work is); what the
//     build must have is computed from that need by requirements(), never keyed by hand.
//   - Each client is made backward from a build that passes, so one always exists. The
//     budget is the leanest passing build plus a little slack, so more than one build can
//     pass, and buying the most of everything never does.
//   - One hand-over per client: 3 stars for the leanest build that works, 2 for a build
//     that works but spends more than it needs to, none for a build that breaks a rule.
//
// Pure logic is exported for Node tests (tests/game-build.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "build";
  const CLIENTS = 3;
  const STARS_EACH = 3;
  const MAX_STARS = CLIENTS * STARS_EACH;
  const MAX_COPIES = 99;

  const fmt = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  const money = (n) => `$${fmt(n)}`;
  // A size in gigabytes, the way the lecture writes it: 650 GB, 1.4 TB.
  const size = (gb) => (gb >= 1000 ? `${fmt(gb / 1000)} TB` : `${fmt(gb)} GB`);

  // ---- The shelf: what there is to choose from. Prices are drawn per client. ----

  const FAMILIES = { arm: "ARM processor", x86: "x86 processor" };
  const CPU_PRICES = [120, 130, 140, 150, 160, 170, 180];
  const RAM = [
    { gb: 8, prices: [110, 120, 130] },
    { gb: 16, prices: [220, 240, 260] },
    { gb: 32, prices: [420, 450, 480] },
    { gb: 64, prices: [880, 940, 990] },
  ];
  // What a client might keep open at once, for each size of RAM that it calls for.
  const OPEN_GB = { 8: [5, 6], 16: [10, 11, 12], 32: [20, 22, 24, 25], 64: [40, 44, 48, 50] };
  // Per gigabyte, every hard drive here is cheaper than every SSD, as the lecture says.
  const STORAGE = [
    { id: "hdd1", kind: "hdd", gb: 1000, label: "1 TB hard drive", prices: [40, 45, 50] },
    { id: "hdd2", kind: "hdd", gb: 2000, label: "2 TB hard drive", prices: [60, 65, 70] },
    { id: "hdd4", kind: "hdd", gb: 4000, label: "4 TB hard drive", prices: [90, 100, 110] },
    { id: "ssd05", kind: "ssd", gb: 500, label: "500 GB SSD", prices: [80, 90, 100] },
    { id: "ssd1", kind: "ssd", gb: 1000, label: "1 TB SSD", prices: [135, 145, 160] },
    { id: "ssd2", kind: "ssd", gb: 2000, label: "2 TB SSD", prices: [220, 250, 270] },
  ];
  const CARD_PRICES = [150, 180, 200, 220, 250];
  // For the spare copy: discs and drives from the lecture's "Discs and flash drives you
  // can carry" slide and its backup examples.
  const MEDIA = [
    { one: "Blu-ray disc", many: "Blu-ray discs", gb: 25, label: "25 GB Blu-ray discs", prices: [2, 3, 4] },
    { one: "dual-layer Blu-ray disc", many: "dual-layer Blu-ray discs", gb: 50, label: "50 GB dual-layer Blu-ray discs", prices: [4, 5, 6] },
    { one: "flash drive", many: "flash drives", gb: 64, label: "64 GB flash drives", prices: [8, 10, 12] },
    { one: "portable drive", many: "portable drives", gb: 1000, label: "1 TB portable drives", prices: [50, 60, 70] },
  ];
  const storageById = (id) => STORAGE.find((s) => s.id === id);

  // ---- The clients' words. A job says who is talking and what the work is; everything
  //      else a client says comes from the need, through the lines below. ----

  // work: "office" (everyday work), "frames" (every pixel in a frame), "ai" (the math behind AI).
  const JOBS = [
    { cast: "owner", who: "Shop owner", says: [
      ["I run a bakery. This computer takes the orders and keeps the books.", "office"],
      ["I run a small studio. We edit wedding videos, frame by frame.", "frames"],
      ["My shop trains its own AI model on our sales numbers, right on this computer.", "ai"],
    ] },
    { cast: "office-worker", who: "Office worker", says: [
      ["I do payroll: spreadsheets, email and the web, all day.", "office"],
      ["I make the 3D walk-throughs our architects show to buyers.", "frames"],
      ["I answer customer email and write the weekly reports.", "office"],
    ] },
    { cast: "student", who: "Student", says: [
      ["I write essays and look things up on the web.", "office"],
      ["After homework I play the newest 3D games.", "frames"],
      ["For my course I run AI models on my own computer, not online.", "ai"],
    ] },
    { cast: "steward", who: "Archive steward", says: [
      ["I keep the town archive: scanned letters and records, mostly reading and filing.", "office"],
      ["I restore old films for the archive, one frame at a time.", "frames"],
    ] },
    { cast: "technician", who: "Technician", says: [
      ["I fix phones at a market stall and type up my repair notes.", "office"],
      ["I build game levels and test them at full detail.", "frames"],
      ["I run AI models that look for faults in photos of circuit boards.", "ai"],
    ] },
  ];

  const LINES = {
    open: [
      (n) => `With everything I keep open at once, my old computer showed about ${n} GB in use.`,
      (n) => `I never close anything. What I have open at the same time comes to about ${n} GB.`,
      (n) => `The programs and files I work in at any one moment add up to about ${n} GB.`,
    ],
    files: [
      (a) => `Everything I have saved comes to about ${a}, and it all has to stay on it.`,
      (a) => `I need to keep about ${a} of saved files on it.`,
      (a) => `My saved work is about ${a} so far, and none of it can go.`,
    ],
    moves: ["It rides around in my bag and gets knocked about.", "It will bounce around in a van all day."],
    quiet: ["It sits right beside a microphone, so it must not hum or click.", "I work in a silent room, so nothing in it may whir."],
    quick: ["Opening and saving my files has to be quick. I can't sit and wait.", "I open huge files all day, and waiting for each one to load costs me."],
    // The battery lines must not suggest travel: only `moves` may call for a tough SSD.
    calm: ["It will sit on one desk and never move.", "I don't mind waiting a moment for a file to open.", ""],
    battery: ["There is no plug where I work, so it has to last from morning to night on one charge.", "I can't plug in while I work, so battery life matters most."],
    legacy: [
      (y) => `Everything depends on one old program from ${y}. Its maker never made a new version, and it fails in every translator.`,
      (y) => `I still need a program from ${y} that was never updated. No translator can run it.`,
    ],
    backup: ["I also want a second copy of everything I have saved, to keep somewhere safe.", "And I want a spare copy of all my saved files, kept away from the computer."],
    covered: ["My files are already copied somewhere safe, so I don't need a spare copy.", ""],
  };

  // ---- The rules, in Lecture 4's words. Every failed build names one of these. ----

  const RULES = {
    ram: "RAM holds what you're working on right now. More RAM means more can be open at once.",
    storage: "Storage keeps everything, so it has to hold everything.",
    moves: "A hard drive's moving parts can break. An SSD has no moving parts: it is tougher.",
    quiet: "A hard drive spins, and an arm swings across it. An SSD has no moving parts: it is quieter.",
    quick: "A hard drive is cheap per gigabyte, but slower. An SSD is faster.",
    frames: "A GPU does the same simple job on lots of data at once, such as every pixel in a frame. Heavy graphics gets its own card.",
    ai: "A GPU does the same simple job on lots of data at once, such as the math behind AI. That work gets its own card.",
    battery: "ARM is known for doing more work per watt, for long battery life.",
    legacy: "x86 is known for running decades of older software, and software is built for one family.",
    copies: "Same unit, divide, then round up: a partly filled disc or drive is still a whole one.",
  };

  // What a build must have, worked out from the need alone.
  function requirements(need) {
    const reason = ["moves", "quiet", "quick"].find((k) => need[k]) || null;
    return {
      ramGb: need.openGb,                       // RAM at least what is open at once
      storageGb: need.filesGb,                  // storage at least what is saved
      ssd: reason,                              // why it must be an SSD, or null
      card: need.work === "office" ? null : need.work, // why it needs its own card, or null
      family: need.battery ? "arm" : need.legacy ? "x86" : null,
      copies: need.backup ? Math.ceil(need.filesGb / need.mediumGb - 1e-9) : 0,
    };
  }

  function cost(shelf, build) {
    return shelf.cpu[build.cpu] + shelf.ram[build.ram] + shelf.storage[build.storage] +
      (build.card ? shelf.card : 0) + build.copies * shelf.medium.price;
  }

  // The cheapest build that meets every requirement. The rows don't depend on one
  // another, so it is the cheapest good choice in each row.
  function leanest(client) {
    const { shelf } = client;
    const req = requirements(client.need);
    const families = Object.keys(FAMILIES).filter((f) => !req.family || f === req.family);
    const cpu = families.reduce((a, b) => (shelf.cpu[b] < shelf.cpu[a] ? b : a));
    const ram = RAM.map((x) => x.gb).filter((gb) => gb >= req.ramGb)
      .reduce((a, b) => (shelf.ram[b] < shelf.ram[a] ? b : a));
    const storage = STORAGE.filter((s) => s.gb >= req.storageGb && (!req.ssd || s.kind === "ssd"))
      .reduce((a, b) => (shelf.storage[b.id] < shelf.storage[a.id] ? b : a)).id;
    return { cpu, ram, storage, card: Boolean(req.card), copies: req.copies };
  }

  // Judge a build: one line per row of the shelf, and one for the money.
  // verdict: "ok", "broken" (a stated rule is broken), or "extra" (works, costs more than needed).
  function judge(client, build) {
    const { need, shelf, budget } = client;
    const req = requirements(need);
    const best = leanest(client);
    const lines = [];
    const add = (part, verdict, text, rule) => lines.push({ part, verdict, text, rule: rule || null });
    const more = (mine, lean) => `${money(mine - lean)} more than needed`;

    // Processor.
    if (req.family && build.cpu !== req.family) {
      add("Processor", "broken", req.family === "arm"
        ? "This client can't plug in all day, and this is the x86 processor."
        : "This client's old program has no new version and no translator can run it, and this is the ARM processor.", req.family === "arm" ? "battery" : "legacy");
    } else if (shelf.cpu[build.cpu] > shelf.cpu[best.cpu]) {
      add("Processor", "extra", `Either family works for this client, and the ${FAMILIES[best.cpu]} costs less: ${more(shelf.cpu[build.cpu], shelf.cpu[best.cpu])}.`);
    } else {
      add("Processor", "ok", req.family === "arm" ? "ARM, for long battery life."
        : req.family === "x86" ? "x86, to run the old program." : "Either family works here, and this one costs no more.");
    }

    // RAM.
    if (build.ram < req.ramGb) {
      add("RAM", "broken", `${build.ram} GB can't hold the ${need.openGb} GB this client keeps open at once.`, "ram");
    } else if (shelf.ram[build.ram] > shelf.ram[best.ram]) {
      add("RAM", "extra", `${best.ram} GB already holds the ${need.openGb} GB open at once: ${more(shelf.ram[build.ram], shelf.ram[best.ram])}.`);
    } else {
      add("RAM", "ok", `${build.ram} GB holds the ${need.openGb} GB open at once.`);
    }

    // Storage: big enough, and the right kind.
    const drive = storageById(build.storage);
    const bestDrive = storageById(best.storage);
    if (drive.gb < req.storageGb) {
      const units = need.filesGb >= 1000 && drive.gb < 1000 ? ` (${size(need.filesGb)} is ${fmt(need.filesGb)} GB)` : "";
      add("Storage", "broken", `A ${drive.label} can't keep ${size(need.filesGb)} of saved files${units}.`, "storage");
    } else if (req.ssd && drive.kind !== "ssd") {
      add("Storage", "broken", { moves: "This computer gets knocked about, and this is a hard drive.",
        quiet: "This computer must stay silent, and this is a hard drive.",
        quick: "This client can't wait on files, and this is a hard drive." }[req.ssd], req.ssd);
    } else if (shelf.storage[drive.id] > shelf.storage[bestDrive.id]) {
      const why = drive.kind === "ssd" && bestDrive.kind === "hdd"
        ? " A hard drive is cheap per gigabyte, and nothing here calls for an SSD." : "";
      add("Storage", "extra", `A ${bestDrive.label} keeps the ${size(need.filesGb)} too: ${more(shelf.storage[drive.id], shelf.storage[bestDrive.id])}.${why}`);
    } else {
      add("Storage", "ok", `A ${drive.label} keeps the ${size(need.filesGb)}` +
        (req.ssd ? { moves: ", and an SSD is tougher.", quiet: ", and an SSD is quieter.", quick: ", and an SSD is faster." }[req.ssd] : "."));
    }

    // Graphics.
    if (req.card && !build.card) {
      add("Graphics", "broken", req.card === "ai"
        ? "This client's work is the math behind AI, and the build has only built-in graphics."
        : "This client's work is drawing every pixel of frame after frame, and the build has only built-in graphics.", req.card);
    } else if (!req.card && build.card) {
      add("Graphics", "extra", `Nothing this client does is heavy graphics or AI math, so built-in graphics is enough: ${more(shelf.card, 0)}.`);
    } else {
      add("Graphics", "ok", req.card ? "Its own card, for the same simple job on lots of data at once." : "Built in is enough for everyday work.");
    }

    // The spare copy.
    const m = shelf.medium;
    const quotient = need.filesGb / m.gb;
    const work = `${size(need.filesGb)} ÷ ${size(m.gb)}` +
      ((need.filesGb >= 1000) !== (m.gb >= 1000) ? ` = ${fmt(need.filesGb)} GB ÷ ${fmt(m.gb)} GB` : "") +
      ` = ${Number.isInteger(quotient) ? fmt(quotient) : quotient.toFixed(1)}, so ${fmt(req.copies)}`;
    if (build.copies < req.copies) {
      add("Spare copy", "broken", build.copies === 0
        ? `This client asked for a second copy of everything saved. ${work} ${m.many}.`
        : `${fmt(build.copies)} ${build.copies === 1 ? m.one : m.many} can't hold it all. ${work} ${m.many}.`, "copies");
    } else if (build.copies > req.copies) {
      add("Spare copy", "extra", req.copies === 0
        ? `This client didn't ask for a spare copy: ${more(build.copies * m.price, 0)}.`
        : `${work} ${m.many} is enough: ${more(build.copies * m.price, req.copies * m.price)}.`);
    } else {
      add("Spare copy", "ok", req.copies === 0 ? "None asked for, none bought." : `${work} ${m.many}.`);
    }

    const total = cost(shelf, build);
    const leanCost = cost(shelf, best);
    const over = total > budget;
    if (over) add("Budget", "broken", `The build costs ${money(total)}: ${money(total - budget)} over the ${money(budget)} this client has.`);
    const pass = !lines.some((l) => l.verdict === "broken");
    return {
      lines, pass, over, cost: total, left: budget - total, leanCost,
      broken: lines.filter((l) => l.verdict === "broken").map((l) => l.rule || "budget"),
      stars: !pass ? 0 : total === leanCost ? STARS_EACH : STARS_EACH - 1,
    };
  }

  // ---- Making a client, backward from a build that passes ----

  const pickLine = (r, list, ...args) => {
    const line = r.pick(list);
    return typeof line === "function" ? line(...args) : line;
  };

  function makeShelf(r) {
    const shelf = { cpu: {}, ram: {}, storage: {}, card: r.pick(CARD_PRICES) };
    Object.keys(FAMILIES).forEach((f) => { shelf.cpu[f] = r.pick(CPU_PRICES); });
    RAM.forEach((x) => { shelf.ram[x.gb] = r.pick(x.prices); });
    STORAGE.forEach((s) => { shelf.storage[s.id] = r.pick(s.prices); });
    return shelf;
  }

  // level 0 is the first client: no processor family to work out, and no spare copy.
  function makeClient(r, job, level) {
    for (;;) {
      const shelf = makeShelf(r);

      // The build this client will need, chosen first.
      const ram = RAM[r.pick([0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3])].gb;
      const needsSsd = r.chance(0.5);
      const drive = r.pick(STORAGE.filter((s) => s.kind === (needsSsd ? "ssd" : "hdd")));
      const [intro, work] = r.pick(job.says);
      const family = level === 0 ? null : r.pick(["arm", "x86", null]);
      const backup = level > 0 && r.chance(0.7);

      // Then the need that calls for exactly that build. What is open at once fills 60%
      // to 80% of the RAM, and what is saved fills 60% to 80% of the drive, so the next
      // size down is at least 20% too small and this size has room to spare.
      const openGb = r.pick(OPEN_GB[ram]);
      const step = drive.gb >= 2000 ? 100 : 50;
      const filesGb = Math.round((drive.gb * r.pick([0.6, 0.65, 0.7, 0.75, 0.8])) / step) * step;
      const media = MEDIA.filter((m) => {
        const q = filesGb / m.gb;
        const part = q - Math.floor(q);
        return Math.ceil(q) >= 2 && Math.ceil(q) <= 40 && (part === 0 || (part >= 0.1 && part <= 0.8));
      });
      if (!media.length) continue;
      const medium = r.pick(media);
      shelf.medium = { ...medium, price: r.pick(medium.prices) };
      delete shelf.medium.prices;

      const reason = needsSsd ? r.pick(["moves", "quiet", "quick"]) : null;
      const need = {
        openGb, filesGb, work,
        moves: reason === "moves", quiet: reason === "quiet", quick: reason === "quick",
        battery: family === "arm", legacy: family === "x86",
        backup, mediumGb: medium.gb,
      };

      const client = { cast: job.cast, who: job.who, need, shelf };
      const best = leanest(client);
      const leanCost = cost(shelf, best);
      client.budget = Math.ceil(leanCost / 10) * 10 + r.pick([0, 10, 20, 30, 50, 70]);

      // No shortcut may pass: the cheapest of everything, or the dearest of everything.
      const dear = (prices) => Object.keys(prices).reduce((a, b) => (prices[b] > prices[a] ? b : a));
      const cheap = (prices) => Object.keys(prices).reduce((a, b) => (prices[b] < prices[a] ? b : a));
      const cheapest = { cpu: cheap(shelf.cpu), ram: Number(cheap(shelf.ram)), storage: cheap(shelf.storage), card: false, copies: 0 };
      const dearest = { cpu: dear(shelf.cpu), ram: Number(dear(shelf.ram)), storage: dear(shelf.storage), card: true, copies: best.copies };
      if (judge(client, cheapest).pass || judge(client, dearest).pass) continue;

      // What the client says: who they are first, the money last, the rest in any order.
      const middle = [
        pickLine(r, LINES.open, openGb),
        pickLine(r, LINES.files, size(filesGb)),
        reason ? pickLine(r, LINES[reason]) : pickLine(r, LINES.calm),
        need.battery ? pickLine(r, LINES.battery) : need.legacy ? pickLine(r, LINES.legacy, r.pick([2004, 2006, 2008, 2009, 2011])) : "",
        backup ? pickLine(r, LINES.backup) : level > 0 ? pickLine(r, LINES.covered) : "",
      ].filter(Boolean);
      client.speech = [intro, ...r.shuffle(middle), `I have ${money(client.budget)} to spend.`];
      client.target = best;
      return client;
    }
  }

  // The three clients for a game code: three different people.
  function makeClients(code) {
    const r = Play.rng(KIND, code, "clients");
    return r.shuffle(JOBS).slice(0, CLIENTS).map((job, level) => makeClient(r, job, level));
  }

  // ---- The game: a plain object, changed only by handOver() and advance() ----

  function newGame(code) {
    return { code: Play.normalizeCode(code), clients: makeClients(code), index: 0, results: [], judged: null, over: false };
  }

  const complete = (build) => Boolean(build) && Boolean(FAMILIES[build.cpu]) && RAM.some((x) => x.gb === build.ram) &&
    Boolean(storageById(build.storage)) && typeof build.card === "boolean" &&
    Number.isInteger(build.copies) && build.copies >= 0 && build.copies <= MAX_COPIES;

  // Hand the build to the current client. One try: there is no taking it back.
  function handOver(game, build) {
    if (game.over || game.judged || !complete(build)) return game;
    const judged = judge(game.clients[game.index], build);
    return { ...game, judged, results: [...game.results, judged.stars] };
  }

  function advance(game) {
    if (game.over || !game.judged) return game;
    if (game.index === game.clients.length - 1) return { ...game, over: true, judged: null };
    return { ...game, index: game.index + 1, judged: null };
  }

  const score = (game) => game.results.reduce((a, b) => a + b, 0);
  const describeScore = (n) => `${n} of ${MAX_STARS} stars`;

  // ---- DOM ----

  function build(box) {
    const el = Play.element;
    const root = box.dataset.root || "";
    let game = null;
    let picks = null;
    let started = false; // the first game starts itself, and must not take the focus
    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: start, describe: describeScore });
    const clientStat = el("span", { class: "game-stat" });
    const starStat = el("span", { class: "game-stat" });
    const bar = el("div", { class: "lab-bar" }, [
      el("p", { class: "lab-title", text: "Build It for the Client" }),
      controls.label, clientStat, starStat, controls.fresh, controls.toggle,
    ]);

    const face = el("img", { alt: "", width: "64", height: "64" });
    const who = el("p", { class: "build-who" });
    const speech = el("p", { class: "build-speech" });
    const clientBox = el("div", { class: "build-client" }, [el("div", { class: "build-head" }, [face, who]), speech]);

    const shelfBox = el("div", { class: "build-shelf" });
    const verdictBox = el("div", { class: "build-verdict", "aria-live": "polite" });
    const stage = el("div", { class: "build-stage" }, [clientBox, shelfBox, verdictBox]);
    const endBox = el("div", { class: "game-end" });
    box.append(bar, controls.form, stage, endBox);

    // Rebuilding a part of the page drops the keyboard focus, and the next key would then
    // change the slide. After each step, put the focus on the first of these that exists.
    const focusOn = (where, ...selectors) => {
      const target = selectors.map((s) => where.querySelector(s)).find(Boolean);
      if (target) target.focus();
    };

    const stars = (n) => "★".repeat(n) + "☆".repeat(STARS_EACH - n);

    function start(code) {
      game = newGame(code);
      picks = { cpu: null, ram: null, storage: null, card: null, copies: 0 };
      controls.show(game.code);
      render();
      if (started) focusOn(shelfBox, ".build-option");
      started = true;
    }

    function row(title, options, key) {
      const buttons = options.map(([value, label, price]) => {
        const b = el("button", { type: "button", class: "build-option", "aria-pressed": String(picks[key] === value), "data-pick": `${key}:${value}` }, [
          el("span", { class: "build-label", text: label }), el("span", { class: "build-price", text: money(price) }),
        ]);
        b.addEventListener("click", () => { picks[key] = value; renderShelf(); focusOn(shelfBox, `[data-pick="${key}:${value}"]`); });
        return b;
      });
      return el("div", { class: "build-row" }, [
        el("p", { class: "build-row-title", text: title }),
        el("div", { class: `build-options build-options-${options.length > 4 ? 3 : options.length}` }, buttons),
      ]);
    }

    function renderShelf() {
      const { shelf, budget } = game.clients[game.index];
      const m = shelf.medium;
      const count = el("input", {
        type: "number", class: "build-count", min: "0", max: String(MAX_COPIES), step: "1", value: String(picks.copies),
        "aria-label": `How many ${m.many} to buy`,
      });
      const total = el("strong");
      const hand = el("button", { type: "button", class: "lab-primary", text: "Hand over the build" });
      const tally = () => {
        const sum = (picks.cpu ? shelf.cpu[picks.cpu] : 0) + (picks.ram ? shelf.ram[picks.ram] : 0) +
          (picks.storage ? shelf.storage[picks.storage] : 0) + (picks.card ? shelf.card : 0) + picks.copies * m.price;
        total.textContent = `${money(sum)} of ${money(budget)}`;
        total.className = sum > budget ? "lab-bad" : "";
        hand.disabled = !complete(picks);
      };
      count.addEventListener("input", () => {
        const n = Math.floor(Number(count.value));
        picks.copies = Number.isFinite(n) ? Math.min(MAX_COPIES, Math.max(0, n)) : 0;
        tally();
      });
      // Once the student leaves the box, show the number that is being charged for.
      count.addEventListener("change", () => { count.value = String(picks.copies); });
      hand.addEventListener("click", () => { game = handOver(game, { ...picks }); render(); focusOn(verdictBox, "button"); });
      shelfBox.replaceChildren(
        row("Processor", Object.keys(FAMILIES).map((f) => [f, FAMILIES[f], shelf.cpu[f]]), "cpu"),
        row("RAM", RAM.map((x) => [x.gb, `${x.gb} GB`, shelf.ram[x.gb]]), "ram"),
        row("Storage", STORAGE.map((s) => [s.id, s.label, shelf.storage[s.id]]), "storage"),
        row("Graphics", [[false, "Built in", 0], [true, "Its own card", shelf.card]], "card"),
        el("div", { class: "build-row" }, [
          el("p", { class: "build-row-title", text: "Spare copy" }),
          el("label", { class: "build-copies" }, [count, el("span", { text: ` × ${m.label}, ${money(m.price)} each` })]),
        ]),
        el("div", { class: "build-total" }, [el("span", {}, [el("span", { text: "Total: " }), total]), hand]),
        el("p", { class: "lab-muted game-note", text: "One hand-over per client. Prices are made-up round numbers for the game; real prices change all the time." }),
      );
      tally();
    }

    function renderVerdict() {
      const j = game.judged;
      const last = game.index === game.clients.length - 1;
      const next = el("button", { type: "button", class: "lab-primary", text: last ? "See your score" : "Next client" });
      next.addEventListener("click", () => {
        game = advance(game);
        picks = { cpu: null, ram: null, storage: null, card: null, copies: 0 };
        render();
        focusOn(game.over ? endBox : shelfBox, "button");
      });
      const marks = { ok: ["✓", "lab-ok"], broken: ["✗", "lab-bad"], extra: ["△", "lab-warn"] };
      const headline = !j.pass
        ? `${stars(0)} This build doesn't work for this client.`
        : j.stars === STARS_EACH
          ? `${stars(j.stars)} It works, with ${money(j.left)} left, and nothing costs more than it needs to.`
          : `${stars(j.stars)} It works, with ${money(j.left)} left. A leaner build that works costs ${money(j.leanCost)}.`;
      verdictBox.replaceChildren(
        el("p", { class: `build-headline ${j.pass ? "lab-ok" : "lab-bad"}`, text: headline }),
        el("ul", { class: "build-lines" }, j.lines.map((line) => el("li", { class: "build-line" }, [
          el("span", { class: `build-mark ${marks[line.verdict][1]}`, text: marks[line.verdict][0] }),
          el("span", {}, [
            el("strong", { text: `${line.part}: ` }), el("span", { text: line.text }),
            ...(line.rule ? [el("span", { class: "build-rule", text: ` ${RULES[line.rule]}` })] : []),
          ]),
        ]))),
        next,
      );
    }

    function render() {
      const done = game.over;
      clientStat.textContent = `Client ${Math.min(game.index + 1, CLIENTS)} of ${CLIENTS}`;
      starStat.textContent = `★ ${score(game)}`;
      stage.hidden = done;
      endBox.hidden = !done;
      if (done) {
        const total = score(game);
        const again = el("button", { type: "button", class: "lab-primary", text: "New game" });
        const same = el("button", { type: "button", text: "Same game again" });
        again.addEventListener("click", () => start(Play.randomCode()));
        same.addEventListener("click", () => start(game.code));
        endBox.replaceChildren(
          el("p", { class: "lab-status", text: `You earned ${describeScore(total)}: ${game.results.map(stars).join("  ")}` }),
          el("p", {}, [el("span", { text: "Completion code: " }), el("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, total) })]),
          el("p", { class: "lab-muted game-note", text: "Three stars is the leanest build that works. Two is a build that works but spends more than it needs to. A build that breaks a rule earns none." }),
          el("div", { class: "game-end-buttons" }, [again, same]),
        );
        return;
      }
      const client = game.clients[game.index];
      face.src = `${root}images/cast/${client.cast}.webp`;
      who.textContent = client.who;
      speech.textContent = client.speech.join(" ");
      shelfBox.hidden = Boolean(game.judged);
      verdictBox.hidden = !game.judged;
      if (game.judged) renderVerdict(); else renderShelf();
    }

    start(Play.randomCode());
  }

  const api = {
    KIND, CLIENTS, STARS_EACH, MAX_STARS, MAX_COPIES, FAMILIES, RAM, STORAGE, MEDIA, JOBS, LINES, RULES,
    requirements, cost, leanest, judge, makeClients, newGame, handOver, advance, score, describeScore,
  };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='build']").forEach(build);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
