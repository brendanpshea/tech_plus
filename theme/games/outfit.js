// Outfit the Office (Lecture 9). A small office needs a software plan for three years. The
// student picks a product and an offer for each task in each person's job, and two for a
// new hire whose job is not known yet, sets three standing answers (a new major version,
// the end of a short contract, help with open-source software), runs the 36 months, reads
// the log, and plans again.
//
// Use: ::: {.game kind="outfit"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. ledger() takes any plan and computes the lost work, the
//     copies without a license, and the cost. play() narrates it and adds what the run's
//     two questions cost. Nothing is keyed by hand.
//   - Every reason in the log is a rule Lecture 9 states (see RULES, in the lecture's words),
//     read with a term printed on a catalog card.
//   - best() finds the cheapest plan with no lost work and a clean audit by search. The
//     "lean" mark is that cost plus a little slack, and the brief states it as a number;
//     the budget is looser.
//   - The plan as first shown (one office suite for everyone, a copy installed with a
//     friend's key) loses work and fails the audit. One-idea shortcuts (open source for
//     every job, the online workspace for everyone, ...) never give a full score, or give
//     one on few codes.
//   - People say what they do, not the kind of software. The log gives causes only after
//     the run.
//
// The plan: setup.plan[p] is a list of offer ids, one for each task in person p's job, in
// the order of people[p].needs. The new hire (row HIRE) has two picks, since the hire's job
// is not known until the hire arrives.
//
// Time is in months, 1 to 36. Log lines carry `month`; their `time` is null, so the shell
// shows no clock, and each line starts with its month.
// Pure logic is exported for Node tests (tests/game-outfit.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "outfit";
  const MAX_STARS = 4;
  const MONTHS = 36;
  const HIRE = 5; // the new hire's row in the plan
  const HIRE_PICKS = 2;

  // ---- Every number the judge uses. Tuning changes COST and nothing else. ----
  // Prices are in dollars; [low, high] is the range a game code draws from.
  const COST = {
    rate: 40,              // an hour of your own time
    auditFee: 300,         // the charge for each copy without a license, on top of a seat's price
    driveHours: 3,         // driving to the other building and back
    remoteHours: 1,        // fixing it with remote support software
    wipeHours: 4,          // wiping and setting up a computer again
    quill_m: [9, 13], quill_1: [200, 280],
    cloud: [12, 15],
    tally: [70, 110],
    plotter_m: [10, 14], plotter_1: [240, 320],
    slidemax: [150, 200],
    upgrade: [0.5, 0.65],  // a version 2 upgrade, as a share of the one-time price
    call: [40, 60],        // one support call, where the maker charges for it
    plan: [9, 12],         // the support plan for open-source software, per person per month
    remote: [15, 30],      // remote support software for one month
    helpHours: [3, 6],     // finding an answer yourself in a community forum
    helpEvents: [8, 11],   // how many times in three years someone needs help
    maxTasks: 8,           // the most tasks the five people's jobs have, so the most picks
    leanSlack: 0.08,       // the lean mark: within this share of the cheapest working plan
    budgetSlack: 0.3,      // the budget: this share above the cheapest working plan, rounded up
  };

  const RULES = {
    kind: "Pick the kind of software built for the output: pages of text (word processing), totals that change (spreadsheet), shapes and connectors (diagramming), voice and video over the internet (conferencing).",
    share: "Attachments make copies that drift apart. Document sharing keeps one copy online that several people edit at once.",
    opens: "Check that the person receiving a file can open it. A product opens only the file types on its card.",
    sub: "A subscription: you pay each month, the right to use it ends when you stop paying, and later versions are included.",
    once: "A one-time purchase pays once for this version. You may use it for good, but a later major version is not included.",
    seats: "Read whether seats can be added, dropped, or passed to another person when the team changes.",
    seat: "Each person or device a license covers is a seat.",
    oss: "Open source software may be used, changed, and shared under its license. Help comes from its community, unless you pay a company for support.",
    maker: "A proprietary maker sells or includes support.",
    key: "A key that works is not proof of a license. Copies without a license get no updates.",
    audit: "An audit counts the installed copies and keys in use against the seats the licenses cover. The office pays for any shortfall.",
    remote: "Remote support software lets a helper see and control a screen, with the user's permission. Never give control to someone who called you.",
  };

  const KINDS = ["W", "S", "D", "C"];
  const KIND_NAME = { W: "word processing", S: "spreadsheet", D: "diagramming", C: "conferencing", P: "slides" };
  const KIND_CARD = { W: "word processing", S: "spreadsheet", D: "diagramming", C: "video calls", P: "slides" };

  // The catalog: six products. Every card has the same facts in the same order.
  const PRODUCTS = {
    quill: { name: "Quillwork Suite", kinds: ["W", "S", "P"], source: "Proprietary", support: "maker", opens: [".docx", ".xlsx", ".pptx", ".odt", ".ods"], share: false },
    cloud: { name: "Cloudbench", kinds: ["W", "S", "C"], source: "Proprietary", support: "maker", opens: [".docx", ".xlsx", ".odt", ".ods"], share: true },
    openleaf: { name: "OpenLeaf Office", kinds: ["W", "S", "P", "C"], source: "Open source", support: "community", opens: [".docx", ".xlsx", ".pptx", ".odt", ".ods", ".odp"], share: false },
    tally: { name: "Tallyline", kinds: ["S"], source: "Proprietary", support: "paid", opens: [".xlsx", ".csv"], share: false },
    plotter: { name: "Plotter Pro", kinds: ["D"], source: "Proprietary", support: "maker", opens: [".vsdx", ".svg", ".pdf"], share: false },
    freeshape: { name: "FreeShape", kinds: ["D"], source: "Open source", support: "community", opens: [".svg", ".odg", ".png"], share: false },
  };
  // What the plan can choose. type: monthly, once (a one-time purchase), open, or pirate.
  const OFFERS = {
    quill_m: { product: "quill", type: "monthly", per: "person", label: "Quillwork Suite, monthly" },
    quill_1: { product: "quill", type: "once", per: "person", label: "Quillwork Suite, one-time" },
    cloud: { product: "cloud", type: "monthly", per: "person", label: "Cloudbench, monthly" },
    openleaf: { product: "openleaf", type: "open", per: "person", label: "OpenLeaf Office, free" },
    tally: { product: "tally", type: "once", per: "device", label: "Tallyline, one-time" },
    plotter_m: { product: "plotter", type: "monthly", per: "person", label: "Plotter Pro, monthly" },
    plotter_1: { product: "plotter", type: "once", per: "person", label: "Plotter Pro, one-time" },
    freeshape: { product: "freeshape", type: "open", per: "person", label: "FreeShape, free" },
    pirate: { product: "plotter", type: "pirate", per: "person", label: "Plotter Pro, the copy already installed" },
  };
  const PICKS = ["quill_m", "quill_1", "cloud", "openleaf", "tally", "plotter_m", "plotter_1", "freeshape"];
  const covers = (offer, k) => !!OFFERS[offer] && PRODUCTS[OFFERS[offer].product].kinds.includes(k);
  const CHOICES = Object.fromEntries(KINDS.map((k) => [k, PICKS.filter((o) => covers(o, k))]));

  // What people say about their work. Each line implies one kind of software and never names it.
  const DUTIES = {
    S: [
      { says: "I total the invoices each week for the accountant", missing: "I am adding up the invoices by hand with a calculator." },
      { says: "I keep the stock counts and work out what to reorder", missing: "I am keeping the stock counts on paper and doing the sums by hand." },
      { says: "I track how each price rise changes the budget", missing: "I redo every total by hand each time a price changes." },
      { says: "I work out the staff hours and the pay each month", missing: "I am adding up the hours by hand, and it takes all day." },
      { says: "I check the bank statements against our sales", missing: "I am ticking off the bank statement line by line with a pencil." },
      { says: "I compare next season's prices with this year's", missing: "I am working out the new prices on paper, one at a time." },
    ],
    W: [
      { says: "I write the letters and quotes we send to clients", missing: "I am writing the quotes by hand and scanning them." },
      { says: "I write the reports and the staff handbook", missing: "I have nothing to write the reports in, so they are not done." },
      { says: "I write the newsletter we mail to customers", missing: "I have nothing to lay out the newsletter in." },
      { says: "I type up the contracts and the meeting notes", missing: "I am writing the meeting notes by hand." },
      { says: "I write the instructions sent with each order", missing: "I am copying out the instructions by hand for each order." },
      { says: "I answer the letters customers send us", missing: "I am answering the customers' letters by hand." },
    ],
    D: [
      { says: "I draw the floor plans we show clients", missing: "I am drawing the floor plans by hand on paper.", client: "a floor plan" },
      { says: "I draw charts of how our computers connect", missing: "I am drawing the network charts by hand.", client: "a network chart" },
      { says: "I draw flowcharts of how an order moves", missing: "I am drawing the flowcharts by hand.", client: "a flowchart" },
    ],
    C: [
      { says: "I talk with our far-away suppliers on camera each week", missing: "The supplier will only meet on camera, and I have nothing to join the call with." },
      { says: "I run the weekly on-screen meeting with our other site", missing: "I have nothing to run the meeting in, so the other site phones me one by one." },
      { says: "I meet new clients on camera before they visit", missing: "A new client wanted to meet on camera, and I had nothing to join with." },
    ],
  };
  // What people cannot find how to do, when they need help.
  const HELP = {
    S: ["make a chart from the weekly totals", "sort a list by date", "copy a formula down a whole column", "add up only the rows for one month", "lock the top row so it stays in view"],
    W: ["put the office's logo at the top of every page", "add page numbers", "set a page in two columns", "track the changes in a contract", "make a table of contents"],
    D: ["line up the shapes on a page", "join two shapes with a connector that stays put", "add a new kind of shape", "print a large drawing on two pages"],
    C: ["share the screen during a call", "record a meeting for someone who missed it", "hide the room in the background of a call", "let someone in from the waiting room"],
  };
  const SHARED_FILE = { S: "the price list", W: "the client proposal" };
  // The lines of the bill, for the summary of where the money went.
  const BILL = {
    plan: "the support plan", upgrade: "version 2 upgrades", call: "support calls", hours: "your own hours finding answers",
    audit: "audit charges", fix: "the computer in the other building", slidemax: "the SlideMax seat",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Kai", "Lia", "Moe", "Nia", "Omar", "Pia", "Raj", "Sam"];

  const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const name = (scn, p) => (p === HIRE ? scn.hire.name : scn.people[p].name);
  const range = (r, [lo, hi]) => r.int(lo, hi);

  // ---- Making a scenario ----

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    const order = r.shuffle([0, 1, 2, 3, 4]);
    const [pat, drawer, caller] = order;
    const rest = [0, 1, 2, 3, 4].filter((p) => p !== pat);
    const needs = [[], [], [], [], []];
    needs[drawer] = ["D"];
    if (r.chance(0.4)) needs[drawer].push("W");
    needs[caller] = ["C"];
    if (r.chance(0.6)) needs[caller].push(r.pick(["W", "S"]));
    needs[pat] = r.shuffle(["W", "S"]).slice(0, r.int(1, 2));
    order.slice(3).forEach((p) => { needs[p] = r.shuffle(["W", "S"]).slice(0, r.int(1, 2)); });

    // Two people (never Pat) edit one file together. They need the same kind for it.
    const shareKind = r.pick(["W", "S"]);
    const pair = r.shuffle(rest).slice(0, 2);
    pair.forEach((p) => {
      if (needs[p].includes(shareKind)) return;
      if (needs[p].length >= 2) needs[p][1] = shareKind;
      else needs[p].push(shareKind);
    });
    if (needs.reduce((a, n) => a + n.length, 0) > COST.maxTasks) return null;
    const desk = r.shuffle(rest).slice(0, 2).sort((a, b) => a - b); // two people share one computer

    const contractEnd = r.int(8, 14);
    const hireMonth = contractEnd + r.int(3, 8);
    const patKinds = needs[pat].slice().sort().join("");
    let hireNeeds;
    do { hireNeeds = r.shuffle(KINDS).slice(0, r.int(1, 2)); } while (hireNeeds.slice().sort().join("") === patKinds);

    // Duties: each person's words, one line for each kind.
    const pool = Object.fromEntries(KINDS.map((k) => [k, r.shuffle(DUTIES[k])]));
    const used = Object.fromEntries(KINDS.map((k) => [k, 0]));
    const duty = (k) => pool[k][used[k]++ % pool[k].length];
    const people = names.slice(0, 5).map((nm, p) => ({ name: nm, needs: needs[p], duties: Object.fromEntries(needs[p].map((k) => [k, duty(k)])) }));
    const hire = { name: names[5], needs: hireNeeds, duties: Object.fromEntries(hireNeeds.map((k) => [k, duty(k)])) };
    const needsOf = (p) => (p === HIRE ? hire.needs : people[p].needs);

    // The version 2 event: someone (not Pat, not for the shared file) gets a client file
    // that only the new version opens.
    const vChoices = [];
    rest.forEach((p) => needs[p].forEach((k) => { if (k !== "C" && !(pair.includes(p) && k === shareKind)) vChoices.push([p, k]); }));
    if (!vChoices.length) return null;
    const [versionWho, versionKind] = r.pick(vChoices);

    // Help: a few times in three years, someone cannot find how to do something.
    const helpable = [];
    [0, 1, 2, 3, 4, HIRE].forEach((p) => needsOf(p).forEach((k) => helpable.push([p, k])));
    const help = [];
    const count = range(r, COST.helpEvents);
    for (let i = 0; i < count; i++) {
      const [p, k] = r.pick(helpable);
      const from = p === HIRE ? hireMonth + 1 : 2, to = p === pat ? contractEnd : MONTHS - 1;
      help.push({ who: p, kind: k, month: r.int(from, to), hours: range(r, COST.helpHours) });
    }
    help.sort((a, b) => a.month - b.month);
    // Each person asks about something different each time.
    const asked = {};
    help.forEach((h) => {
      const key = `${h.who}${h.kind}`;
      if (!asked[key]) asked[key] = r.shuffle(HELP[h.kind]);
      h.task = asked[key][help.filter((x) => x !== h && `${x.who}${x.kind}` === key && x.month <= h.month && help.indexOf(x) < help.indexOf(h)).length % HELP[h.kind].length];
    });

    const one = (key) => range(r, COST[key]);
    const price = {
      quill_m: one("quill_m"), quill_1: 10 * Math.round(one("quill_1") / 10), cloud: one("cloud"),
      tally: 5 * Math.round(one("tally") / 5), plotter_m: one("plotter_m"), plotter_1: 10 * Math.round(one("plotter_1") / 10),
      slidemax: 5 * Math.round(one("slidemax") / 5),
      call: 5 * Math.round(one("call") / 5), plan: one("plan"), remote: 5 * Math.round(one("remote") / 5),
    };
    const up = (p) => 10 * Math.round((p * (COST.upgrade[0] + r.next() * (COST.upgrade[1] - COST.upgrade[0]))) / 10);
    price.quill_up = up(price.quill_1);
    price.tally_up = 5 * Math.round(up(price.tally) / 5);
    price.plotter_up = up(price.plotter_1);

    return {
      code: Play.normalizeCode(code), people, hire, pat, drawer, caller, desk, price,
      pass: { quill_1: r.chance(0.5), plotter_1: r.chance(0.5) },
      share: { kind: shareKind, pair: pair.sort((a, b) => a - b), month: r.int(2, 6) },
      client: { type: r.pick([".vsdx", ".vsdx", ".svg", ".odg"]), month: r.int(3, 10) },
      contractEnd, hireMonth,
      version: { who: versionWho, kind: versionKind, month: r.int(15, 24) },
      friend: { who: r.pick(rest), month: r.int(6, hireMonth + 2) },
      remote: { who: r.pick(rest.filter((p) => !desk.includes(p))), month: r.int(4, 30) },
      audit: r.int(Math.max(hireMonth, 22) + 2, 34),
      help,
    };
  }

  // The plan as it was found: the office suite bought once for all writing and sums, a copy
  // of Plotter Pro that a friend's key unlocked, nothing for calls, and nothing for the hire.
  function firstSetup(scn) {
    const plan = [0, 1, 2, 3, 4].map((p) => scn.people[p].needs.map((k) => (k === "D" ? "pirate" : k === "C" ? "none" : "quill_1")));
    plan.push(Array(HIRE_PICKS).fill("none"));
    return { plan, version: "stay", contract: "keep", help: "self" };
  }

  // ---- The ledger: what a plan costs and what it leaves undone, before the run's questions ----

  const startOf = (scn, p) => (p === HIRE ? scn.hireMonth : 1);
  const endOf = (scn, p) => (p === scn.pat ? scn.contractEnd : MONTHS);
  const device = (scn, p) => (p === HIRE ? `pc${scn.pat}` : scn.desk.includes(p) ? "desk" : `pc${p}`);
  const needsOf = (scn, p) => (p === HIRE ? scn.hire.needs : scn.people[p].needs);
  const offersOf = (setup, p) => [...new Set(setup.plan[p].filter((o) => o && o !== "none"))];
  // The product a person uses for one kind of work: the pick made for that task, if it is
  // that kind of software; if not, any other software the person has that does that kind.
  function use(scn, setup, p, k) {
    const i = p === HIRE ? -1 : needsOf(scn, p).indexOf(k);
    const own = setup.plan[p][i];
    if (own && covers(own, k)) return own;
    return offersOf(setup, p).find((o) => covers(o, k)) || "none";
  }
  const seatPrice = (scn, offer) => (offer === "pirate" ? scn.price.plotter_1 : offer === "slidemax" ? scn.price.slidemax : OFFERS[offer].type === "monthly" ? 12 * scn.price[offer] : scn.price[offer]);
  const upgradePrice = (scn, offer) => scn.price[`${OFFERS[offer].product}_up`];
  const opens = (offer, type) => PRODUCTS[OFFERS[offer].product].opens.includes(type);
  const supportOf = (offer) => (offer === "pirate" ? "none" : PRODUCTS[OFFERS[offer].product].support);
  const everyone = [0, 1, 2, 3, 4, HIRE];

  // The ledger is the judge of a plan. `only` limits it to some people (for the search);
  // each cost and each lost month is tagged with the person it belongs to.
  function ledger(scn, setup, only) {
    const P = only || everyone;
    const L = { items: [], lost: new Map(), short: [], notes: {} };
    const pay = (who, amount, what, month) => { if (amount) L.items.push({ who, amount, what, month }); };
    const lose = (p, from, to) => {
      if (!L.lost.has(p)) L.lost.set(p, new Set());
      for (let m = Math.max(from, startOf(scn, p)); m <= Math.min(to, endOf(scn, p)); m++) L.lost.get(p).add(m);
    };
    const cell = (p, k) => use(scn, setup, p, k);
    const keep = setup.contract === "keep";
    const pat = scn.pat;
    const holds = (p, offer) => offersOf(setup, p).includes(offer);

    // Seats and what they cost.
    Object.keys(OFFERS).forEach((offer) => {
      const o = OFFERS[offer];
      const holders = P.filter((p) => holds(p, offer));
      if (!holders.length) return;
      if (o.type === "monthly") {
        holders.forEach((p) => {
          let months;
          if (p === pat) months = keep ? MONTHS : scn.contractEnd;
          else if (p === HIRE) months = keep && holds(pat, offer) ? 0 : MONTHS - scn.hireMonth + 1;
          else months = MONTHS;
          pay(p, months * scn.price[offer], offer, p === HIRE ? scn.hireMonth : 1);
        });
      } else if (o.type === "once" && o.per === "person") {
        holders.forEach((p) => {
          if (p === HIRE && keep && holds(pat, offer)) {
            if (!scn.pass[offer]) L.short.push({ who: HIRE, offer, why: "passed" });
            return;
          }
          pay(p, scn.price[offer], offer, startOf(scn, p));
        });
      } else if (o.type === "once") {
        const devices = new Map();
        holders.forEach((p) => { const d = device(scn, p); if (!devices.has(d)) devices.set(d, []); devices.get(d).push(p); });
        devices.forEach((ps) => {
          pay(ps[0], scn.price[offer], offer, startOf(scn, ps[0]));
          // Pat's computer goes to the new hire. A dropped seat is given up, so the hire needs a new one.
          if (ps.includes(pat) && ps.includes(HIRE) && !keep) pay(HIRE, scn.price[offer], offer, scn.hireMonth);
        });
      } else if (o.type === "pirate") {
        holders.forEach((p) => { if (scn.audit >= startOf(scn, p) && scn.audit <= endOf(scn, p)) L.short.push({ who: p, offer, why: "key" }); });
      }
    });
    if (setup.help === "plan") {
      P.forEach((p) => {
        if (offersOf(setup, p).some((x) => OFFERS[x].type === "open")) pay(p, scn.price.plan * (endOf(scn, p) - startOf(scn, p) + 1), "plan", startOf(scn, p));
      });
    }

    // Work that cannot be done.
    P.forEach((p) => needsOf(scn, p).forEach((k) => { if (cell(p, k) === "none") lose(p, 1, MONTHS); }));
    const sh = scn.share;
    const shareOk = sh.pair.every((p) => cell(p, sh.kind) === "cloud");
    if (!shareOk) sh.pair.forEach((p) => { if (P.includes(p)) lose(p, sh.month, MONTHS); });
    L.notes.shareOk = shareOk;
    const dr = scn.drawer;
    if (P.includes(dr) && cell(dr, "D") !== "none" && !opens(cell(dr, "D"), scn.client.type)) lose(dr, scn.client.month, MONTHS);

    // The new major version.
    const v = scn.version;
    if (P.includes(v.who)) {
      const offer = cell(v.who, v.kind);
      let outcome = "none";
      if (offer !== "none") {
        const o = OFFERS[offer];
        if (o.type === "pirate") { outcome = "pirate"; lose(v.who, v.month + 1, MONTHS); }
        else if (o.type !== "once") outcome = "included";
        else if (setup.version === "stay") { outcome = "stay"; lose(v.who, v.month + 1, MONTHS); }
        else if (setup.version === "only") { outcome = "only"; pay(v.who, upgradePrice(scn, offer), "upgrade", v.month); }
        else {
          outcome = "all";
          const present = everyone.filter((p) => holds(p, offer) && startOf(scn, p) <= v.month && endOf(scn, p) >= v.month);
          const seats = o.per === "device" ? [...new Set(present.map((p) => device(scn, p)))].map((d) => present.find((p) => device(scn, p) === d)) : present;
          seats.forEach((p) => pay(p, upgradePrice(scn, offer), "upgrade", v.month));
          L.notes.allSeats = seats.length;
        }
      }
      L.notes.version = { offer, outcome };
    }

    // Help, under each card's support term.
    L.notes.help = scn.help.map((h) => {
      if (!P.includes(h.who)) return null;
      const offer = cell(h.who, h.kind);
      if (offer === "none") return { ...h, offer, outcome: "none", cost: 0 };
      const s = supportOf(offer);
      let cost = 0, outcome = s;
      if (s === "paid") cost = scn.price.call;
      else if (s === "community" && setup.help === "plan") outcome = "plan";
      else if (s === "community" || s === "none") cost = h.hours * COST.rate;
      pay(h.who, cost, s === "paid" ? "call" : "hours", h.month);
      return { ...h, offer, outcome, cost };
    });

    // The audit charges for each copy without a license.
    L.short.forEach((s) => pay(s.who, seatPrice(scn, s.offer) + COST.auditFee, "audit", scn.audit));

    L.cost = L.items.reduce((a, x) => a + x.amount, 0);
    L.lostMonths = [...L.lost.values()].reduce((a, s) => a + s.size, 0);
    return L;
  }

  // ---- One run ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const L = ledger(scn, setup);
    const totals = { lost: [], lostMonths: 0, short: [], cost: 0, bill: [] };
    const lostSet = new Map([...L.lost].map(([p, s]) => [p, new Set(s)]));
    const extra = []; // costs from the answers to the run's questions
    const say = (month, text, kind) => {
      const m = Math.max(month, log.length ? log[log.length - 1].month : 1);
      log.push({ time: null, month: m, text: `Month ${m}: ${text}`, kind: kind || "info" });
    };
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const nm = (p) => name(scn, p);
    const cell = (p, k) => use(scn, setup, p, k);
    const prod = (offer) => PRODUCTS[OFFERS[offer].product].name;
    const events = [];
    const at = (month, run) => events.push({ month, run, order: events.length });
    const losses = []; // [person, text] for the summary
    const pat = scn.pat;
    const keep = setup.contract === "keep";
    const present = (p, m) => m >= startOf(scn, p) && m <= endOf(scn, p);

    // Month 1: the purchases, and everyone starts work.
    at(1, (m) => {
      const team = [0, 1, 2, 3, 4];
      const parts = [];
      Object.keys(OFFERS).forEach((offer) => {
        const o = OFFERS[offer];
        const ps = team.filter((p) => offersOf(setup, p).includes(offer));
        if (!ps.length || o.type === "pirate") return;
        if (o.type === "open") parts.push(`${prod(offer)} for ${plural(ps.length, "person").replace("persons", "people")}, free`);
        else if (o.type === "monthly") parts.push(`${o.label}: ${plural(ps.length, "seat")}, ${money(ps.length * scn.price[offer])} a month`);
        else {
          const seats = o.per === "device" ? new Set(ps.map((p) => device(scn, p))).size : ps.length;
          parts.push(`${o.label}: ${plural(seats, "seat")}${o.per === "device" ? " (one for each computer)" : ""}, ${money(seats * scn.price[offer])}`);
        }
      });
      say(m, parts.length ? `You buy the plan. ${parts.join(". ")}.` : "The plan buys nothing.", "cost");
      if (setup.help === "plan") {
        const ps = team.filter((p) => offersOf(setup, p).some((x) => OFFERS[x].type === "open"));
        if (ps.length) say(m, `The support plan for open-source software covers ${list(ps.map(nm))}: ${money(ps.length * scn.price.plan)} a month.`, "cost");
      }
      team.forEach((p) => startWork(p, m));
    });

    function startWork(p, m) {
      const missing = needsOf(scn, p).filter((k) => cell(p, k) === "none");
      const tools = needsOf(scn, p).filter((k) => cell(p, k) !== "none").map((k) => prod(cell(p, k)));
      const person = p === HIRE ? scn.hire : scn.people[p];
      if (!missing.length) { say(m, `${nm(p)} starts work with ${list([...new Set(tools)])}.`, "ok"); return; }
      missing.forEach((k) => {
        const picked = p === HIRE ? null : setup.plan[p][needsOf(scn, p).indexOf(k)];
        const why = picked && picked !== "none" ? `${prod(picked)} is not ${KIND_NAME[k]} software` : `the plan gives ${nm(p)} no ${KIND_NAME[k]} software`;
        say(m, `${nm(p)} says: "${person.duties[k].missing}"`, "bad");
        say(m, `${nm(p)}'s work needs ${KIND_NAME[k]} software, and ${why}. This goes on every month. ${RULES.kind}`, "bad");
        losses.push([p, `${nm(p)} had no ${KIND_NAME[k]} software`]);
      });
    }

    // Two people edit one file.
    const sh = scn.share;
    at(sh.month, (m) => {
      const [a, b] = sh.pair.map(nm);
      const file = SHARED_FILE[sh.kind];
      if (L.notes.shareOk) { say(m, `${a} and ${b} both work on ${file} this week. They edit the one shared copy in Cloudbench.`, "ok"); return; }
      say(m, `${a} and ${b} both work on ${file} this week. ${b} says: "My copy says the delivery charge is $12. ${a}'s copy says $15. Which one is right?"`, "bad");
      const how = sh.pair.map((p) => (cell(p, sh.kind) === "none" ? `${nm(p)} has no ${KIND_NAME[sh.kind]} software` : `${nm(p)} uses ${prod(cell(p, sh.kind))}`));
      say(m, `They work on ${file} every week, so this goes on every month. ${list(how)}, and they send copies by email. ${RULES.share}`, "bad");
      losses.push([sh.pair[0], `${a} and ${b} had two copies of ${file}`]);
    });

    // A client sends a diagram.
    const dr = scn.drawer;
    at(scn.client.month, (m) => {
      const offer = cell(dr, "D");
      const what = scn.people[dr].duties.D.client;
      if (offer === "none") { say(m, `A client sends ${nm(dr)} ${what} as a ${scn.client.type} file. ${nm(dr)} has no diagramming software to open it.`, "bad"); return; }
      if (opens(offer, scn.client.type)) { say(m, `A client sends ${nm(dr)} ${what} as a ${scn.client.type} file. ${nm(dr)} opens it in ${prod(offer)}.`, "ok"); return; }
      say(m, `A client sends ${nm(dr)} ${what} as a ${scn.client.type} file. ${nm(dr)} says: "It will not open. The program shows an error."`, "bad");
      say(m, `${prod(offer)} opens ${list(PRODUCTS[OFFERS[offer].product].opens)}. The client sends a file like this every month. ${RULES.opens}`, "bad");
      losses.push([dr, `${nm(dr)} could not open the client's ${scn.client.type} files`]);
    });

    // Help.
    L.notes.help.forEach((h) => {
      if (!h || h.outcome === "none") return;
      at(h.month, (m) => {
        const p = prod(h.offer);
        const head = `${nm(h.who)} cannot find how to ${h.task} in ${p}.`;
        if (h.outcome === "maker") say(m, `${head} You call ${p}'s support. They help at no charge: support is part of the price. ${RULES.maker}`, "ok");
        else if (h.outcome === "paid") say(m, `${head} You call ${p}'s support. The call costs ${money(h.cost)}. ${RULES.maker}`, "cost");
        else if (h.outcome === "plan") say(m, `${head} The support company answers under your support plan. ${RULES.oss}`, "ok");
        else if (h.outcome === "community") say(m, `${head} There is no maker to call. You find the answer in its community forums: ${plural(h.hours, "hour")} of your time, ${money(h.cost)}. ${RULES.oss}`, "cost");
        else say(m, `${head} This copy has no license, so the maker will not help. You find the answer yourself: ${plural(h.hours, "hour")}, ${money(h.cost)}.`, "cost");
      });
    });

    // Pat's contract ends.
    at(scn.contractEnd, (m) => {
      const mine = offersOf(setup, pat);
      if (!mine.length) { say(m, `${nm(pat)}'s contract ends. ${nm(pat)} had no seats.`); return; }
      const monthly = mine.filter((x) => OFFERS[x].type === "monthly");
      if (keep) {
        say(m, `${nm(pat)}'s contract ends. You keep ${nm(pat)}'s seats for the next person: ${list(mine.map((x) => OFFERS[x].label))}.${monthly.length ? ` The subscriptions stay paid: ${money(monthly.reduce((a, x) => a + scn.price[x], 0))} a month.` : ""}`, monthly.length ? "cost" : "info");
      } else {
        say(m, `${nm(pat)}'s contract ends. You drop ${nm(pat)}'s seats: ${list(mine.map((x) => OFFERS[x].label))}.${monthly.length ? " The subscriptions stop." : ""}${mine.some((x) => OFFERS[x].type === "once") ? " The one-time seats are given up." : ""}`);
      }
    });

    // The new hire.
    at(scn.hireMonth, (m) => {
      const h = scn.hire;
      say(m, `${h.name} joins the team and works at ${nm(pat)}'s old computer. ${h.name} says: "${h.needs.map((k) => h.duties[k].says).join(". ")}."`);
      say(m, `So ${h.name}'s work needs ${list(h.needs.map((k) => KIND_NAME[k]))} software.`);
      const mine = offersOf(setup, HIRE);
      const reused = mine.filter((x) => keep && offersOf(setup, pat).includes(x) && OFFERS[x].type !== "open");
      const fresh = mine.filter((x) => !reused.includes(x) && OFFERS[x].type !== "open");
      if (reused.length) say(m, `${h.name} uses the ${list(reused.map(prod))} ${reused.length === 1 ? "seat" : "seats"} kept from ${nm(pat)}.`);
      if (fresh.length) say(m, `You add ${h.name}'s ${fresh.length === 1 ? "seat" : "seats"}: ${list(fresh.map((x) => OFFERS[x].label))}.`, "cost");
      startWork(HIRE, m);
    });

    // The new major version.
    const v = scn.version;
    if (L.notes.version && L.notes.version.offer !== "none") {
      const { offer, outcome } = L.notes.version;
      const p = prod(offer);
      at(v.month, (m) => {
        const head = `Version 2 of ${p} comes out. Next month a client starts sending ${nm(v.who)} files that only version 2 opens.`;
        if (outcome === "included") say(m, `${head} ${nm(v.who)}'s ${p} updates to version 2 at no extra cost. ${OFFERS[offer].type === "open" ? `${p}'s card says version 2 is free.` : RULES.sub}`, "ok");
        else if (outcome === "only") say(m, `${head} You buy version 2 for ${nm(v.who)} only: ${money(upgradePrice(scn, offer))}. ${RULES.once}`, "cost");
        else if (outcome === "all") say(m, `${head} You buy version 2 for everyone with ${OFFERS[offer].label}: ${plural(L.notes.allSeats, "seat")}, ${money(L.notes.allSeats * upgradePrice(scn, offer))}. ${RULES.once}`, "cost");
        else say(m, head);
      });
      if (outcome === "stay" || outcome === "pirate") {
        at(v.month + 1, (m) => {
          say(m, `${nm(v.who)} says: "The client's file will not open. It says it needs a newer version."`, "bad");
          say(m, outcome === "pirate"
            ? `${nm(v.who)}'s ${p} is the copy installed with a friend's key. There is no license to upgrade. ${RULES.key}`
            : `You stayed on version 1, and ${OFFERS[offer].label} does not include a later major version. This goes on every month. ${RULES.once}`, "bad");
          losses.push([v.who, `${nm(v.who)} could not open the client's version 2 files`]);
        });
      }
    }

    // A friend's copy.
    const fr = scn.friend;
    let installed = false;
    at(fr.month, (m) => {
      const q = nm(fr.who);
      const suite = offersOf(setup, fr.who).find((x) => covers(x, "P"));
      const pick = ask({
        title: `Month ${m}. A copy from a friend`,
        text: `${q} has to give a talk to a client and needs slides. ${q} says: "My friend sent me SlideMax and a product key. The key works. Can I install it?"`,
        table: null,
        options: [
          { id: "install", label: "Install it. The key works." },
          { id: "buy", label: `Say no, and buy one SlideMax seat (${money(scn.price.slidemax)}).` },
          { id: "suite", label: `Say no, and make the slides in an office suite: the one ${q} has, or OpenLeaf Office.` },
        ],
        ideal: "suite",
      });
      if (!["install", "buy", "suite"].includes(pick)) throw new Error(`"${pick}" is not one of the options.`);
      if (pick === "install") { installed = true; say(m, `${q} installs SlideMax with the friend's key. It works, and the talk goes well.`); }
      else if (pick === "buy") { extra.push({ amount: scn.price.slidemax, what: "slidemax" }); say(m, `You buy one SlideMax seat for ${q}: ${money(scn.price.slidemax)}. The talk goes well.`, "cost"); }
      else say(m, `${q} makes the slides in ${suite ? prod(suite) : "OpenLeaf Office, which is open source and free to install"}. The talk goes well.`, "ok");
    });

    // A computer in another building.
    const rm = scn.remote;
    at(rm.month, (m) => {
      const q = nm(rm.who);
      const pick = ask({
        title: `Month ${m}. A computer in another building`,
        text: `${q} works in the storage building across town and calls you: "The computer will not print. Also, a man just phoned me. He says he is from the maker's help desk and can fix it from where he is, for free."`,
        table: null,
        options: [
          { id: "drive", label: `Drive over and fix it there: ${COST.driveHours} hours of your time (${money(COST.driveHours * COST.rate)}).` },
          { id: "remote", label: `Fix it with remote support software, with ${q}'s permission: ${money(scn.price.remote)} for one month and ${plural(COST.remoteHours, "hour")} of your time.` },
          { id: "caller", label: "Let the man who phoned connect and fix it for free." },
        ],
        ideal: "remote",
      });
      if (!["drive", "remote", "caller"].includes(pick)) throw new Error(`"${pick}" is not one of the options.`);
      if (pick === "drive") { extra.push({ amount: COST.driveHours * COST.rate, what: "fix" }); say(m, `You drive over and fix the printer setting: ${COST.driveHours} hours, ${money(COST.driveHours * COST.rate)}.`, "cost"); }
      else if (pick === "remote") {
        const c = scn.price.remote + COST.remoteHours * COST.rate;
        extra.push({ amount: c, what: "fix" });
        say(m, `${q} lets you connect. You see the screen and fix the printer setting: ${money(c)} in all. ${RULES.remote}`, "ok");
      } else {
        const c = COST.wipeHours * COST.rate;
        extra.push({ amount: c, what: "fix" });
        if (!lostSet.has(rm.who)) lostSet.set(rm.who, new Set());
        lostSet.get(rm.who).add(m);
        losses.push([rm.who, `${q}'s computer was wiped`]);
        say(m, `The man takes control of ${q}'s computer. ${q} says: "Things I did not click are opening, and my files have odd names now."`, "bad");
        say(m, `The computer has to be wiped and set up again. ${q} loses a month of work, and you spend ${COST.wipeHours} hours (${money(c)}). ${RULES.remote}`, "bad");
      }
    });

    // The audit.
    const shorts = () => [...L.short, ...(installed && present(fr.who, scn.audit) ? [{ who: fr.who, offer: "slidemax", why: "friend" }] : [])];
    at(scn.audit, (m) => {
      say(m, "A software audit. The auditor counts the installed copies and keys in use against the seats you own.");
      const found = shorts();
      if (!found.length) { say(m, `Every installed copy has a seat. The audit passes. ${RULES.audit}`, "ok"); return; }
      found.forEach((s) => {
        const charge = money(seatPrice(scn, s.offer) + COST.auditFee);
        if (s.why === "key") say(m, `Plotter Pro on ${nm(s.who)}'s computer was installed with a key a friend shared. No seat covers it. ${RULES.key} You pay for a seat and the charge: ${charge}.`, "bad");
        else if (s.why === "friend") say(m, `SlideMax on ${nm(s.who)}'s computer was installed with a friend's key. No seat covers it. ${RULES.key} You pay for a seat and the charge: ${charge}.`, "bad");
        else say(m, `${nm(HIRE)} uses the ${OFFERS[s.offer].label} seat bought for ${nm(pat)}. Its card says a one-time seat stays with the person it was sold to, so no seat covers ${nm(HIRE)}'s copy. ${RULES.seats} You pay for a seat and the charge: ${charge}.`, "bad");
      });
      say(m, RULES.audit, "bad");
    });

    // The end of the plan.
    at(MONTHS, (m) => {
      const unused = [];
      everyone.forEach((p) => offersOf(setup, p).forEach((o) => {
        if (!needsOf(scn, p).some((k) => cell(p, k) === o)) unused.push(`${nm(p)}'s ${prod(o)}`);
      }));
      if (unused.length) say(m, `Software no one's work needed: ${list(unused)}. Where it had a seat of its own, you paid for that seat.`, "cost");
      if (keep) {
        const idle = offersOf(setup, pat).filter((x) => OFFERS[x].type === "monthly" && !offersOf(setup, HIRE).includes(x));
        if (idle.length) say(m, `${nm(pat)}'s ${list(idle.map(prod))} ${idle.length === 1 ? "seat was" : "seats were"} paid every month after the contract ended, and no one used ${idle.length === 1 ? "it" : "them"}.`, "cost");
        const waited = offersOf(setup, pat).filter((x) => OFFERS[x].type === "monthly" && offersOf(setup, HIRE).includes(x));
        if (waited.length) say(m, `${list(waited.map(prod))}: you paid for ${nm(pat)}'s kept ${waited.length === 1 ? "seat" : "seats"} for ${plural(scn.hireMonth - scn.contractEnd - 1, "month")} before ${nm(HIRE)} started. ${RULES.sub}`, "cost");
      }
      const final = shorts();
      totals.short = final.map((s) => `${OFFERS[s.offer] ? prod(s.offer) : "SlideMax"} on ${nm(s.who)}'s computer`);
      const installedCharge = installed && present(fr.who, scn.audit) ? scn.price.slidemax + COST.auditFee : 0;
      totals.cost = L.cost + extra.reduce((a, x) => a + x.amount, 0) + installedCharge;
      totals.lostMonths = [...lostSet.values()].reduce((a, s) => a + s.size, 0);
      totals.lost = [...new Set(losses.map(([, t]) => t))];
      // The bill, by line, biggest first.
      const bill = new Map();
      const add = (what, amount) => {
        const label = OFFERS[what] ? `${OFFERS[what].label} seats` : BILL[what];
        bill.set(label, (bill.get(label) || 0) + amount);
      };
      L.items.forEach((x) => add(x.what, x.amount));
      extra.forEach((x) => add(x.what, x.amount));
      if (installedCharge) add("audit", installedCharge);
      totals.bill = [...bill].sort((a, b) => b[1] - a[1]);
      say(m, `The plan ends. Three years cost ${money(totals.cost)}. The budget was ${money(scn.budget)}.`, totals.cost <= scn.budget ? "ok" : "bad");
    });

    events.sort((x, y) => x.month - y.month || x.order - y.order);
    try {
      events.forEach((e) => e.run(e.month));
    } catch (stop) {
      if (!(stop instanceof Stop)) throw stop;
      return { log, pending: stop.pending, done: false, totals: null };
    }
    return { log, pending: null, done: true, totals };
  }

  // ---- The judge ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Compare two runs: lost work first, then copies without a license, then cost.
  const worse = (a, b) => a.lostMonths - b.lostMonths || a.short.length - b.short.length || a.cost - b.cost;
  const works = (totals) => totals.lostMonths === 0 && totals.short.length === 0;
  const clean = (scn, totals) => works(totals) && totals.cost <= scn.lean;
  // Staying cheap counts only when the work is done: doing less is always cheaper.
  function stars(scn, totals) {
    return (totals.lostMonths === 0 ? 1 : 0) + (totals.short.length === 0 ? 1 : 0) +
      (totals.lostMonths === 0 && totals.cost <= scn.budget ? 1 : 0) + (clean(scn, totals) ? 1 : 0);
  }

  // The best plan, by search. The people fall into groups whose costs do not touch: the two
  // who share a computer, Pat with the new hire (who takes Pat's computer and maybe Pat's
  // seats), and everyone else alone. Each group is searched in every way, for each answer
  // to the contract and the help question. Buying version 2 only for the person who needs
  // it is never worse than the other two answers, so the search uses it. A pick that is not
  // the kind a task needs only costs more, so each task is searched over the products of
  // its kind, and the hire's two picks over the products that cover the hire's tasks.
  function best(scn) {
    const background = () => everyone.map((p) => (p === HIRE ? Array(HIRE_PICKS).fill("none") : needsOf(scn, p).map((k) => (scn.share.pair.includes(p) && k === scn.share.kind ? "cloud" : "none"))));
    const rows = (p) => {
      let out = [[]];
      needsOf(scn, p).forEach((k) => {
        const opts = scn.share.pair.includes(p) && k === scn.share.kind ? ["cloud"] : CHOICES[k];
        out = out.flatMap((row) => opts.map((o) => [...row, o]));
      });
      if (p !== HIRE) return out;
      const seen = new Set();
      return out.map((row) => [...new Set(row)]).filter((row) => row.length <= HIRE_PICKS && !seen.has(row.join()) && seen.add(row.join()))
        .map((row) => [...row, ...Array(HIRE_PICKS - row.length).fill("none")]);
    };
    const groups = [scn.desk, [scn.pat, HIRE], ...[0, 1, 2, 3, 4].filter((p) => p !== scn.pat && !scn.desk.includes(p)).map((p) => [p])];
    let top = null;
    ["drop", "keep"].forEach((contract) => ["self", "plan"].forEach((help) => {
      const plan = background();
      let ok = true;
      groups.forEach((g) => {
        let pick = null, low = Infinity;
        const combos = g.reduce((acc, p) => acc.flatMap((c) => rows(p).map((row) => [...c, row])), [[]]);
        combos.forEach((combo) => {
          g.forEach((p, i) => { plan[p] = combo[i]; });
          const L = ledger(scn, { plan, version: "only", contract, help }, g);
          if (L.lostMonths || L.short.length) return;
          if (L.cost < low) { low = L.cost; pick = combo; }
        });
        if (!pick) ok = false;
        else g.forEach((p, i) => { plan[p] = pick[i]; });
      });
      if (!ok) return;
      const setup = { plan: plan.map((row) => row.slice()), version: "only", contract, help };
      const totals = finish(scn, setup);
      if (!top || worse(totals, top.totals) < 0) top = { setup, totals };
    }));
    return top;
  }

  // The scenario for a game code: the first draft whose best plan works.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      if (!scn) continue;
      scn.budget = Infinity; scn.lean = Infinity;
      const top = best(scn);
      if (!top || !works(top.totals)) continue;
      scn.bestCost = top.totals.cost;
      scn.lean = 10 * Math.floor((top.totals.cost * (1 + COST.leanSlack)) / 10);
      scn.budget = 100 * Math.ceil((top.totals.cost * (1 + COST.budgetSlack)) / 100);
      return scn;
    }
  }

  // Where the money went: the two biggest lines of the bill.
  const biggest = (totals) => (totals.bill.length ? list(totals.bill.slice(0, 2).map(([label, amount]) => `${label} (${money(amount)})`)) : "none");

  function summary(scn, totals) {
    return [
      { label: "Lost work", value: totals.lostMonths ? `${plural(totals.lostMonths, "person-month")}` : "none", ok: totals.lostMonths === 0, note: totals.lost.length ? `(${totals.lost.join("; ")})` : "" },
      { label: "The audit", value: totals.short.length ? `${plural(totals.short.length, "copy")} without a license`.replace("copys", "copies") : "passed", ok: totals.short.length === 0, note: totals.short.length ? `(${totals.short.join("; ")})` : "" },
      { label: "Cost over three years", value: money(totals.cost), ok: totals.lostMonths === 0 && totals.cost <= scn.budget, note: `(${totals.cost <= scn.budget && totals.lostMonths ? `within the budget of ${money(scn.budget)}, but the star needs no lost work` : `the budget: ${money(scn.budget)}`}. The two biggest costs: ${biggest(totals)}.)` },
      { label: "A lean plan", value: money(totals.cost), ok: clean(scn, totals), note: `(the target: ${money(scn.lean)} or less, with no lost work and a clean audit)` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "4 of 4 stars, a lean plan that works" : `${n} of ${MAX_STARS} stars`);

  // ---- What the panels say, as plain text too ----

  const setting = () => "You look after a small office's computers. Plan its software for three years: pick software for each task, run the three years, read the log, and change the plan.";

  function facts(scn) {
    const pat = scn.people[scn.pat].name;
    const [a, b] = scn.desk.map((p) => scn.people[p].name);
    return [
      `${a} and ${b} share one computer. ${pat}'s contract ends in month ${scn.contractEnd}. Later a new hire takes ${pat}'s computer. You learn their job when they arrive.`,
      `Your time costs ${money(COST.rate)} an hour. An audit charges a seat plus ${money(COST.auditFee)} for each copy without a license. You pay for every seat you buy, even if no one's work needs it.`,
      `Stars: no lost work; a clean audit; within the budget of ${money(scn.budget)}; and a lean plan, at ${money(scn.lean)} or less.`,
    ];
  }

  // One card's facts, in order: what it does, source and help, price and seats, version 2,
  // and (for diagramming) the files it opens.
  function card(scn, id) {
    const p = PRODUCTS[id], pr = scn.price;
    const does = `${p.kinds.map((k) => KIND_CARD[k]).join(", ")}${p.share ? ", with one shared copy online for many editors" : ""}.`.replace(/^./, (c) => c.toUpperCase());
    const help = { maker: "Proprietary; the maker helps free.", paid: `Proprietary; the maker helps for ${money(pr.call)} a call.`, community: "Open source; help from forums, in your own time." }[p.support];
    const keeps = (offer) => (scn.pass[offer] ? "can pass to a new person" : "stays with its person");
    const price = {
      quill: `${money(pr.quill_m)} a month, or ${money(pr.quill_1)} one-time, per person. A one-time seat ${keeps("quill_1")}.`,
      cloud: `${money(pr.cloud)} a month per person.`,
      openleaf: "Free for anyone.",
      tally: `${money(pr.tally)} one-time per computer, for all its users.`,
      plotter: `${money(pr.plotter_m)} a month, or ${money(pr.plotter_1)} one-time, per person. A one-time seat ${keeps("plotter_1")}.`,
      freeshape: "Free for anyone.",
    }[id];
    const version = {
      quill: `Version 2: free monthly; ${money(pr.quill_up)} a seat one-time.`,
      tally: `Version 2: ${money(pr.tally_up)} a seat.`,
      plotter: `Version 2: free monthly; ${money(pr.plotter_up)} a seat one-time.`,
    }[id] || "Version 2: free.";
    return [does, help, price, version, ...(p.kinds.includes("D") ? [`Opens ${p.opens.join(" ")}.`] : [])];
  }

  const VERSION = [["all", "Buy it for everyone who has the old version"], ["only", "Buy it only for people whose work needs it"], ["stay", "Stay on the old version"]];
  const CONTRACT = [["drop", "Drop the seats"], ["keep", "Keep the seats for the next person"]];
  const helpChoices = (scn) => [["self", "Find answers yourself, in your own time"], ["plan", `A support plan: ${money(scn.price.plan)} a month for each person with open-source software`]];
  const optionsFor = (scn, p, k) => [["none", "None"], ...(p === scn.drawer && k === "D" ? [["pirate", "Plotter Pro, the copy already installed (a friend's key)"]] : []), ...PICKS.map((o) => [o, OFFERS[o].label])];
  // The picks in the plan, one for each task: [person, words, kind or null].
  const tasks = (scn) => [
    ...[0, 1, 2, 3, 4].flatMap((p) => scn.people[p].needs.map((k, i) => [p, i, `"${scn.people[p].duties[k].says}."`, k])),
    ...Array.from({ length: HIRE_PICKS }, (_, i) => [HIRE, i, i ? "(second pick)" : "(job not known yet; first pick)", null]),
  ];

  // The seats and the first-year cost, as the plan adds them up. The new hire's start is
  // not known, so the hire is not counted.
  function firstYear(scn, setup) {
    const team = [0, 1, 2, 3, 4];
    const seats = [];
    let cost = 0;
    Object.keys(OFFERS).forEach((offer) => {
      const o = OFFERS[offer];
      const ps = team.filter((p) => offersOf(setup, p).includes(offer));
      if (!ps.length || o.type === "pirate") return;
      if (o.type === "open") { seats.push(`${prod(offer)}: ${ps.length} (free)`); return; }
      const n = o.per === "device" ? new Set(ps.map((p) => device(scn, p))).size : ps.length;
      seats.push(`${o.label}: ${n}`);
      if (o.type === "once") cost += n * scn.price[offer];
      else ps.forEach((p) => { cost += scn.price[offer] * (p === scn.pat && setup.contract === "drop" ? Math.min(12, scn.contractEnd) : 12); });
    });
    if (setup.help === "plan") team.forEach((p) => { if (offersOf(setup, p).some((x) => OFFERS[x].type === "open")) cost += scn.price.plan * (p === scn.pat ? Math.min(12, scn.contractEnd) : 12); });
    return { seats, cost };
  }
  const prod = (offer) => PRODUCTS[OFFERS[offer].product].name;
  const firstYearText = (scn, setup) => {
    const f = firstYear(scn, setup);
    return `Seats: ${f.seats.length ? f.seats.join("; ") : "none"}. First-year cost: ${money(f.cost)}.`;
  };

  function brief(scn) {
    const pat = scn.people[scn.pat].name;
    return [
      setting(scn), ...facts(scn),
      "", "THE CATALOG",
      ...Object.keys(PRODUCTS).map((id) => `  ${PRODUCTS[id].name}. ${card(scn, id).join(" ")}`),
      "", `THE PLAN (setup.plan: a list per person, one pick per task): none, ${PICKS.join(", ")}, or for ${scn.people[scn.drawer].name}'s drawing pirate (the copy installed with a friend's key).`,
      ...[0, 1, 2, 3, 4].map((p) => `  ${p}. ${scn.people[p].name}: ${scn.people[p].needs.map((k) => `"${scn.people[p].duties[k].says}."`).join(" ")}`),
      `  5. The new hire: ${HIRE_PICKS} picks.`,
      `setup.version (new major version): all, only (whose work needs it), or stay. setup.contract (when ${pat} leaves): drop or keep the seats. setup.help (open source): self, or plan (${money(scn.price.plan)} a month a person).`,
    ].join("\n");
  }

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: setting(scn) }),
      el("ul", { class: "outfit-facts" }, facts(scn).map((f) => el("li", { text: f }))),
      el("p", { class: "run-facts", text: "The plan below is what the office has now." }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;
    const costLine = el("p", { class: "outfit-cost" });
    const showCost = () => { costLine.textContent = firstYearText(scn, setup); };
    showCost();
    const catalog = el("ul", { class: "outfit-catalog" }, Object.keys(PRODUCTS).map((id) => el("li", {}, [
      el("strong", { text: `${PRODUCTS[id].name}. ` }), el("span", { text: card(scn, id).join(" ") })])));

    box.append(
      w.panel("The catalog", "six products", [catalog]),
      w.panel("The plan", "one pick for each task", [
        w.note("A suite covers several tasks with one seat."),
        w.rows(tasks(scn).map(([p, i, words, k]) => ({
          text: [p === HIRE ? "New hire" : name(scn, p), words],
          control: w.select(optionsFor(scn, p, k), () => setup.plan[p][i], (v) => { setup.plan[p][i] = v; showCost(); }, `${p === HIRE ? "New hire" : name(scn, p)}: pick ${i + 1}`),
        }))),
        costLine]),
      w.panel("A new major version", "one-time or subscription", [
        w.choice(VERSION, () => setup.version, (v) => { setup.version = v; }, "A new major version")]),
      w.panel(`When ${scn.people[scn.pat].name}'s contract ends`, "seats", [
        w.choice(CONTRACT, () => setup.contract, (v) => { setup.contract = v; showCost(); }, "When the contract ends")]),
      w.panel("Help with open-source software", "support", [
        w.choice(helpChoices(scn), () => setup.help, (v) => { setup.help = v; showCost(); }, "Help with open-source software")]),
    );
  }

  const game = {
    KIND, title: "Outfit the Office", MAX_STARS, runLabel: "Run the three years",
    endNote: "One star each for: no lost work, a clean audit, staying within the budget, and a lean plan. The team and the catalog stay the same until you start a new game, so read the log and change the plan.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, RULES, PRODUCTS, OFFERS, PICKS, CHOICES, KINDS, HIRE, HIRE_PICKS, DUTIES, draft, ledger, use, firstYear, best, clean, works, ideal, worse, finish, card, needsOf, offersOf, tasks };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='outfit']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
