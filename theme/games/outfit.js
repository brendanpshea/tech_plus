// Outfit the Office (Lecture 9). A small office needs a software plan for three years. The
// student picks, for each person, a product and an offer for each kind of software their
// job needs, sets three standing answers (a new major version, the end of a short
// contract, help with open-source software), runs the 36 months, reads the log, and plans
// again.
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
//     "lean" mark is that cost plus a little slack; the budget is looser.
//   - The plan as first shown (one office suite for everyone, a copy installed with a
//     friend's key) loses work and fails the audit. One-idea shortcuts (open source for
//     every job, every kind for everyone, the online workspace for everyone, ...) never give
//     a full score, or give one on few codes.
//   - People say what they noticed. The log gives causes only after the run.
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

  // ---- Every number the judge uses. Tuning changes COST and nothing else. ----
  // Prices are in dollars; [low, high] is the range a game code draws from.
  const COST = {
    rate: 40,              // an hour of your own time
    auditFee: 300,         // the charge for each copy without a license, on top of a seat's price
    driveHours: 3,         // driving to the other building and back
    remoteHours: 1,        // fixing it with remote support software
    wipeHours: 4,          // wiping and setting up a computer again
    quill_m: [9, 13], quill_1: [200, 280],
    cloud: [11, 14],
    pagewise: [5, 7],
    tally: [70, 110],
    plotter_m: [10, 14], plotter_1: [220, 300],
    sketch: [180, 240],
    meet: [7, 10],
    slidemax: [150, 200],
    upgrade: [0.5, 0.65],  // a version 2 upgrade, as a share of the one-time price
    call: [40, 60],        // one support call, where the maker charges for it
    plan: [7, 10],         // the support plan for open-source software, per person per month
    remote: [15, 30],      // remote support software for one month
    helpHours: [3, 6],     // finding an answer yourself in a community forum
    helpEvents: [8, 11],   // how many times in three years someone needs help
    leanSlack: 0.05,       // the lean mark: within this share of the cheapest working plan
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
    oss: "Open source software is free to use and share. Help comes from its community, unless you pay a company for support.",
    maker: "A proprietary maker sells or includes support.",
    key: "A key that works is not proof of a license. Copies without a license get no updates.",
    audit: "An audit counts the installed copies and keys in use against the seats the licenses cover. The office pays for any shortfall.",
    remote: "Remote support software lets a helper see and control a screen, with the user's permission. Never give control to someone who called you.",
  };

  const KINDS = ["W", "S", "D", "C"];
  const KIND_NAME = { W: "word processing", S: "spreadsheet", D: "diagramming", C: "conferencing", P: "presentation" };
  const KIND_HEAD = { W: "Word processing", S: "Spreadsheet", D: "Diagramming", C: "Video calls (conferencing)" };

  // The catalog. Every card has the same fields in the same order.
  const PRODUCTS = {
    quill: { name: "Quillwork Suite", kinds: ["W", "S", "P"], source: "Proprietary", support: "maker", opens: [".docx", ".xlsx", ".pptx", ".odt", ".ods"], share: false },
    cloud: { name: "Cloudbench", kinds: ["W", "S", "C"], source: "Proprietary", support: "maker", opens: [".docx", ".xlsx", ".odt", ".ods"], share: true },
    openleaf: { name: "OpenLeaf Office", kinds: ["W", "S", "P"], source: "Open source", support: "community", opens: [".docx", ".xlsx", ".pptx", ".odt", ".ods", ".odp"], share: false },
    pagewise: { name: "Pagewise", kinds: ["W"], source: "Proprietary", support: "maker", opens: [".docx", ".odt", ".pdf"], share: false },
    tally: { name: "Tallyline", kinds: ["S"], source: "Proprietary", support: "paid", opens: [".xlsx", ".csv"], share: false },
    plotter: { name: "Plotter Pro", kinds: ["D"], source: "Proprietary", support: "maker", opens: [".vsdx", ".svg", ".pdf"], share: false },
    freeshape: { name: "FreeShape", kinds: ["D"], source: "Open source", support: "community", opens: [".svg", ".odg", ".png"], share: false },
    sketch: { name: "Sketchboard", kinds: ["D"], source: "Proprietary", support: "paid", opens: [".vsdx", ".svg", ".png"], share: false },
    meet: { name: "MeetSpace", kinds: ["C"], source: "Proprietary", support: "maker", opens: [], share: false },
    opencall: { name: "OpenCall", kinds: ["C"], source: "Open source", support: "community", opens: [], share: false },
    slidemax: { name: "SlideMax", kinds: ["P"], source: "Proprietary", support: "maker", opens: [".pptx"], share: false },
  };
  // What the plan can choose. type: monthly, once (a one-time purchase), open, or pirate.
  const OFFERS = {
    quill_m: { product: "quill", type: "monthly", per: "person", label: "Quillwork Suite, monthly" },
    quill_1: { product: "quill", type: "once", per: "person", label: "Quillwork Suite, one-time" },
    cloud: { product: "cloud", type: "monthly", per: "person", label: "Cloudbench, monthly" },
    openleaf: { product: "openleaf", type: "open", per: "person", label: "OpenLeaf Office, open source" },
    pagewise: { product: "pagewise", type: "monthly", per: "person", label: "Pagewise, monthly" },
    tally: { product: "tally", type: "once", per: "device", label: "Tallyline, one-time" },
    plotter_m: { product: "plotter", type: "monthly", per: "person", label: "Plotter Pro, monthly" },
    plotter_1: { product: "plotter", type: "once", per: "person", label: "Plotter Pro, one-time" },
    freeshape: { product: "freeshape", type: "open", per: "person", label: "FreeShape, open source" },
    sketch: { product: "sketch", type: "once", per: "device", label: "Sketchboard, one-time" },
    meet: { product: "meet", type: "monthly", per: "person", label: "MeetSpace, monthly" },
    opencall: { product: "opencall", type: "open", per: "person", label: "OpenCall, open source" },
    pirate: { product: "plotter", type: "pirate", per: "person", label: "Plotter Pro, the copy already installed" },
  };
  const CHOICES = {
    W: ["quill_m", "quill_1", "cloud", "openleaf", "pagewise"],
    S: ["quill_m", "quill_1", "cloud", "openleaf", "tally"],
    D: ["plotter_m", "plotter_1", "freeshape", "sketch"],
    C: ["cloud", "meet", "opencall"],
  };
  const covers = (offer, k) => PRODUCTS[OFFERS[offer].product].kinds.includes(k);

  // What people say about their work. Each line implies one kind of software and never names it.
  const DUTIES = {
    S: [
      { says: "I total the invoices each week and send the numbers to the accountant", missing: "I am adding up the invoices by hand with a calculator." },
      { says: "I keep the stock counts and work out what to reorder", missing: "I am keeping the stock counts on paper and doing the sums by hand." },
      { says: "I track the budget and see what changes when a price goes up", missing: "I redo every total by hand each time a price changes." },
      { says: "I work out the staff hours and the pay each month", missing: "I am adding up the hours by hand, and it takes all day." },
      { says: "I check the bank statements against our sales each month", missing: "I am ticking off the bank statement line by line with a pencil." },
      { says: "I plan next season's prices and compare them with this year's", missing: "I am working out the new prices on paper, one at a time." },
    ],
    W: [
      { says: "I write the letters and quotes we send to clients", missing: "I am writing the quotes by hand and scanning them." },
      { says: "I write the reports and keep the staff handbook up to date", missing: "I have nothing to write the reports in, so they are not done." },
      { says: "I write the newsletter we mail to customers", missing: "I have nothing to lay out the newsletter in." },
      { says: "I type up the contracts and the meeting notes", missing: "I am writing the meeting notes by hand." },
      { says: "I write the instructions that go out with each order", missing: "I am copying out the instructions by hand for each order." },
      { says: "I answer the letters customers send us", missing: "I am answering the customers' letters by hand." },
    ],
    D: [
      { says: "I draw the floor plans we show clients", missing: "I am drawing the floor plans by hand on paper.", client: "a floor plan" },
      { says: "I draw the charts of how our computers and printers connect", missing: "I am drawing the network charts by hand.", client: "a network chart" },
      { says: "I draw the flowcharts of how an order moves through the office", missing: "I am drawing the flowcharts by hand.", client: "a flowchart" },
    ],
    C: [
      { says: "I talk with our suppliers on camera every week, because they are far away", missing: "The supplier will only meet on camera, and I have nothing to join the call with." },
      { says: "I run the weekly meeting with our other site, where we all see each other on screen", missing: "I have nothing to run the meeting in, so the other site phones me one by one." },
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
      quill_m: one("quill_m"), quill_1: 10 * Math.round(one("quill_1") / 10), cloud: one("cloud"), pagewise: one("pagewise"),
      tally: 5 * Math.round(one("tally") / 5), plotter_m: one("plotter_m"), plotter_1: 10 * Math.round(one("plotter_1") / 10),
      sketch: 5 * Math.round(one("sketch") / 5), meet: one("meet"), slidemax: 5 * Math.round(one("slidemax") / 5),
      call: 5 * Math.round(one("call") / 5), plan: one("plan"), remote: 5 * Math.round(one("remote") / 5),
    };
    const up = (p) => 10 * Math.round((p * (COST.upgrade[0] + r.next() * (COST.upgrade[1] - COST.upgrade[0]))) / 10);
    price.quill_up = up(price.quill_1);
    price.tally_up = 5 * Math.round(up(price.tally) / 5);
    price.plotter_up = up(price.plotter_1);
    price.sketch_up = 5 * Math.round(up(price.sketch) / 5);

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

  // The plan as it was found: the office suite bought once for everyone, for both writing
  // and sums, and a copy of Plotter Pro that a friend's key unlocked. Nothing else.
  function firstSetup(scn) {
    const plan = [0, 1, 2, 3, 4, HIRE].map((p) => ({
      W: p === HIRE ? "none" : "quill_1", S: p === HIRE ? "none" : "quill_1", D: p === scn.drawer ? "pirate" : "none", C: "none",
    }));
    return { plan, version: "stay", contract: "keep" };
  }

  // ---- The ledger: what a plan costs and what it leaves undone, before the run's questions ----

  const startOf = (scn, p) => (p === HIRE ? scn.hireMonth : 1);
  const endOf = (scn, p) => (p === scn.pat ? scn.contractEnd : MONTHS);
  const device = (scn, p) => (p === HIRE ? `pc${scn.pat}` : scn.desk.includes(p) ? "desk" : `pc${p}`);
  const needsOf = (scn, p) => (p === HIRE ? scn.hire.needs : scn.people[p].needs);
  const offersOf = (setup, p) => [...new Set(KINDS.map((k) => setup.plan[p][k]).filter((o) => o !== "none"))];
  const seatPrice = (scn, offer) => {
    const o = OFFERS[offer];
    if (offer === "pirate") return scn.price.plotter_1;
    if (o.product === "slidemax") return scn.price.slidemax;
    return o.type === "monthly" ? 12 * scn.price[offer] : scn.price[offer];
  };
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
    const cell = (p, k) => setup.plan[p][k];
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
      pay(h.who, cost, "help", h.month);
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
    const totals = { lost: [], lostMonths: 0, short: [], cost: 0 };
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
    const cell = (p, k) => setup.plan[p][k];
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
        if (o.type === "open") parts.push(`${o.label} for ${plural(ps.length, "person").replace("persons", "people")}, free`);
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
        say(m, `${nm(p)} says: "${person.duties[k].missing}"`, "bad");
        say(m, `${nm(p)}'s work needs ${KIND_NAME[k]} software, and the plan gives ${nm(p)} none. This goes on every month. ${RULES.kind}`, "bad");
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
        if (outcome === "included") say(m, `${head} ${nm(v.who)}'s ${p} updates to version 2 at no extra cost. ${OFFERS[offer].type === "open" ? `${p}'s card says later versions are included, free.` : RULES.sub}`, "ok");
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
      else if (pick === "buy") { extra.push({ who: fr.who, amount: scn.price.slidemax }); say(m, `You buy one SlideMax seat for ${q}: ${money(scn.price.slidemax)}. The talk goes well.`, "cost"); }
      else say(m, `${q} makes the slides in ${suite ? PRODUCTS[OFFERS[suite].product].name : "OpenLeaf Office, which is open source and free to install"}. The talk goes well.`, "ok");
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
      if (pick === "drive") { extra.push({ amount: COST.driveHours * COST.rate }); say(m, `You drive over and fix the printer setting: ${COST.driveHours} hours, ${money(COST.driveHours * COST.rate)}.`, "cost"); }
      else if (pick === "remote") {
        const c = scn.price.remote + COST.remoteHours * COST.rate;
        extra.push({ amount: c });
        say(m, `${q} lets you connect. You see the screen and fix the printer setting: ${money(c)} in all. ${RULES.remote}`, "ok");
      } else {
        const c = COST.wipeHours * COST.rate;
        extra.push({ amount: c });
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
        const charge = money((s.offer === "slidemax" ? scn.price.slidemax : seatPrice(scn, s.offer)) + COST.auditFee);
        if (s.why === "key") say(m, `Plotter Pro on ${nm(s.who)}'s computer was installed with a key a friend shared. No seat covers it. ${RULES.key} You pay for a seat and the charge: ${charge}.`, "bad");
        else if (s.why === "friend") say(m, `SlideMax on ${nm(s.who)}'s computer was installed with a friend's key. No seat covers it. ${RULES.key} You pay for a seat and the charge: ${charge}.`, "bad");
        else say(m, `${nm(HIRE)} uses the ${OFFERS[s.offer].label} seat bought for ${nm(pat)}. Its card says a seat stays with the person it was sold to, so no seat covers ${nm(HIRE)}'s copy. ${RULES.seats} You pay for a seat and the charge: ${charge}.`, "bad");
      });
      say(m, RULES.audit, "bad");
    });

    // The end of the plan.
    at(MONTHS, (m) => {
      const unused = [];
      [...[0, 1, 2, 3, 4], HIRE].forEach((p) => KINDS.forEach((k) => {
        if (cell(p, k) !== "none" && !needsOf(scn, p).includes(k)) unused.push(`${nm(p)}'s ${KIND_NAME[k]} (${prod(cell(p, k))})`);
      }));
      if (unused.length) say(m, `Software no one's work needed: ${list(unused)}. Where it had a seat of its own, you paid for that seat.`, "cost");
      if (keep) {
        const idle = offersOf(setup, pat).filter((x) => OFFERS[x].type === "monthly" && !offersOf(setup, HIRE).includes(x));
        if (idle.length) say(m, `${nm(pat)}'s ${list(idle.map(prod))} ${idle.length === 1 ? "seat was" : "seats were"} paid every month after the contract ended, and no one used ${idle.length === 1 ? "it" : "them"}.`, "cost");
        const waited = offersOf(setup, pat).filter((x) => OFFERS[x].type === "monthly" && offersOf(setup, HIRE).includes(x));
        if (waited.length) say(m, `${list(waited.map(prod))}: you paid for ${nm(pat)}'s kept ${waited.length === 1 ? "seat" : "seats"} for ${plural(scn.hireMonth - scn.contractEnd - 1, "month")} before ${nm(HIRE)} started. ${RULES.sub}`, "cost");
      }
      const final = shorts();
      totals.short = final.map((s) => `${OFFERS[s.offer] ? PRODUCTS[OFFERS[s.offer].product].name : "SlideMax"} on ${nm(s.who)}'s computer`);
      const installedCharge = installed && present(fr.who, scn.audit) ? scn.price.slidemax + COST.auditFee : 0;
      totals.cost = L.cost + extra.reduce((a, x) => a + x.amount, 0) + installedCharge;
      totals.lostMonths = [...lostSet.values()].reduce((a, s) => a + s.size, 0);
      totals.lost = [...new Set(losses.map(([, t]) => t))];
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
  // it is never worse than the other two answers, so the search uses it.
  function best(scn) {
    const background = () => everyone.map((p) => {
      const row = { W: "none", S: "none", D: "none", C: "none" };
      if (scn.share.pair.includes(p)) row[scn.share.kind] = "cloud";
      return row;
    });
    const rows = (p) => {
      let out = [{ W: "none", S: "none", D: "none", C: "none" }];
      needsOf(scn, p).forEach((k) => {
        const opts = scn.share.pair.includes(p) && k === scn.share.kind ? ["cloud"] : CHOICES[k];
        out = out.flatMap((row) => opts.map((o) => ({ ...row, [k]: o })));
      });
      return out;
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
      const setup = { plan: plan.map((row) => ({ ...row })), version: "only", contract, help };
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
      scn.lean = Math.floor(top.totals.cost * (1 + COST.leanSlack));
      scn.budget = 100 * Math.ceil((top.totals.cost * (1 + COST.budgetSlack)) / 100);
      return scn;
    }
  }

  function summary(scn, totals) {
    return [
      { label: "Lost work", value: totals.lostMonths ? `${plural(totals.lostMonths, "person-month")}` : "none", ok: totals.lostMonths === 0, note: totals.lost.length ? `(${totals.lost.join("; ")})` : "" },
      { label: "The audit", value: totals.short.length ? `${plural(totals.short.length, "copy")} without a license`.replace("copys", "copies") : "passed", ok: totals.short.length === 0, note: totals.short.length ? `(${totals.short.join("; ")})` : "" },
      { label: "Cost over three years", value: money(totals.cost), ok: totals.lostMonths === 0 && totals.cost <= scn.budget, note: totals.cost <= scn.budget && totals.lostMonths ? `(within the budget of ${money(scn.budget)}, but the star needs no lost work)` : `(the budget: ${money(scn.budget)})` },
      { label: "A lean plan", value: money(totals.cost), ok: clean(scn, totals), note: `(a lean plan here costs ${money(scn.lean)} or less, with no lost work and a clean audit)` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "4 of 4 stars, a lean plan that works" : `${n} of ${MAX_STARS} stars`);

  // ---- What the panels say, as plain text too ----

  const setting = (scn) => `You look after the computers in a small office. The owner wants a software plan for the next three years that stays inside a budget of ${money(scn.budget)}. Pick software for each person's job, run the three years, read what happened, and change the plan.`;

  function facts(scn) {
    const pat = scn.people[scn.pat].name;
    const [a, b] = scn.desk.map((p) => scn.people[p].name);
    return [
      `${a} and ${b} share one computer at the front desk. Everyone else has their own.`,
      `${pat} is on a short contract that ends in month ${scn.contractEnd}. Later, the owner will hire one more person, who will use ${pat}'s computer.`,
      `Your own time costs the office ${money(COST.rate)} an hour. If an audit finds a copy without a license, the office pays for a seat plus a charge of ${money(COST.auditFee)}.`,
    ];
  }

  // One card's fields, in order: [product, kinds, source, offers, seat rule, later major
  // version, when the team changes, support, opens and saves, document sharing].
  function card(scn, id) {
    const p = PRODUCTS[id], pr = scn.price;
    const kinds = list(p.kinds.map((k) => KIND_NAME[k]));
    const sub = "Seats can be added, dropped, or moved to another person any month.";
    const pass = (offer) => (scn.pass[offer] ? "One-time: a seat can be passed to another person." : "One-time: a seat stays with the person it was sold to.");
    const rows = {
      quill: [`${money(pr.quill_m)} a month, or ${money(pr.quill_1)} one-time`, "Per person", `Monthly: included. One-time: not included; version 2 costs ${money(pr.quill_up)} a seat`, `Monthly: ${sub.toLowerCase()} ${pass("quill_1")}`],
      cloud: [`${money(pr.cloud)} a month`, "Per person", "Included", sub],
      openleaf: ["Free", "Any number of people", "Included, free", "Nothing to pass on: anyone may install it"],
      pagewise: [`${money(pr.pagewise)} a month`, "Per person", "Included", sub],
      tally: [`${money(pr.tally)} one-time`, "Per device (one seat for each computer)", `Not included; version 2 costs ${money(pr.tally_up)} a seat`, "A seat stays with its computer"],
      plotter: [`${money(pr.plotter_m)} a month, or ${money(pr.plotter_1)} one-time`, "Per person", `Monthly: included. One-time: not included; version 2 costs ${money(pr.plotter_up)} a seat`, `Monthly: ${sub.toLowerCase()} ${pass("plotter_1")}`],
      freeshape: ["Free", "Any number of people", "Included, free", "Nothing to pass on: anyone may install it"],
      sketch: [`${money(pr.sketch)} one-time`, "Per device (one seat for each computer)", `Not included; version 2 costs ${money(pr.sketch_up)} a seat`, "A seat stays with its computer"],
      meet: [`${money(pr.meet)} a month`, "Per person", "Included", sub],
      opencall: ["Free", "Any number of people", "Included, free", "Nothing to pass on: anyone may install it"],
      slidemax: [`${money(pr.slidemax)} one-time`, "Per person", "Not included", "A seat stays with the person it was sold to"],
    }[id];
    const support = { maker: "The maker, included in the price", paid: `The maker, ${money(pr.call)} a call`, community: "Its community forums; no company" }[p.support];
    return [p.name, kinds, p.source, rows[0], rows[1], rows[2], rows[3], support, p.opens.length ? p.opens.join(" ") : "(calls, not files)", p.share ? "Yes: one copy online, many editors" : "No: files are sent as copies"];
  }
  const CARD_FIELDS = ["Product", "Kinds", "Source", "Price", "Seat rule", "Later major version", "When the team changes", "Support", "Opens and saves", "Document sharing"];

  const VERSION = [["all", "Buy it for everyone who has the old version"], ["only", "Buy it only for people whose work needs it"], ["stay", "Stay on the old version"]];
  const CONTRACT = [["drop", "Drop the seats"], ["keep", "Keep the seats for the next person"]];
  const helpChoices = (scn) => [["self", `Find the answers yourself, in your own time (${money(COST.rate)} an hour)`], ["plan", `Buy a support plan from a support company: ${money(scn.price.plan)} a month for each person who has open-source software`]];
  const rowLabel = (scn, p) => (p === HIRE ? ["New hire", "(starts later; job not known yet)"] : [scn.people[p].name, `"${scn.people[p].needs.map((k) => scn.people[p].duties[k].says).join(". ")}."`]);
  const optionsFor = (scn, p, k) => [["none", "None"], ...(p === scn.drawer && k === "D" ? [["pirate", "Plotter Pro, the copy already installed (a friend's key)"]] : []), ...CHOICES[k].map((o) => [o, OFFERS[o].label])];

  // The seats and the first-year cost, as the plan table adds them up. The new hire's start
  // is not known, so the hire is not counted.
  function firstYear(scn, setup) {
    const team = [0, 1, 2, 3, 4];
    const seats = [];
    let cost = 0;
    Object.keys(OFFERS).forEach((offer) => {
      const o = OFFERS[offer];
      const ps = team.filter((p) => offersOf(setup, p).includes(offer));
      if (!ps.length || o.type === "pirate") return;
      if (o.type === "open") { seats.push(`${o.label}: ${ps.length} (free)`); return; }
      const n = o.per === "device" ? new Set(ps.map((p) => device(scn, p))).size : ps.length;
      seats.push(`${o.label}: ${n}`);
      if (o.type === "once") cost += n * scn.price[offer];
      else ps.forEach((p) => { cost += scn.price[offer] * (p === scn.pat && setup.contract === "drop" ? Math.min(12, scn.contractEnd) : 12); });
    });
    if (setup.help === "plan") team.forEach((p) => { if (offersOf(setup, p).some((x) => OFFERS[x].type === "open")) cost += scn.price.plan * (p === scn.pat ? Math.min(12, scn.contractEnd) : 12); });
    return { seats, cost };
  }
  const firstYearText = (scn, setup) => {
    const f = firstYear(scn, setup);
    return `Seats: ${f.seats.length ? f.seats.join("; ") : "none"}. First-year cost: ${money(f.cost)}.`;
  };

  function brief(scn) {
    return [
      setting(scn), "", ...facts(scn),
      "", `THE CATALOG. Each card: ${CARD_FIELDS.join(" | ")}`,
      ...Object.keys(PRODUCTS).map((id) => `  ${card(scn, id).join(" | ")}`),
      "", "THE PLAN (setup.plan: one row for each person, in this order, with W, S, D, C for word processing, spreadsheet, diagramming, and video calls). Each value is \"none\" or an offer id:",
      ...KINDS.map((k) => `  ${k} (${KIND_HEAD[k]}): ${CHOICES[k].join(", ")}`),
      `  The row for ${scn.people[scn.drawer].name} may also have D: "pirate", Plotter Pro, the copy already installed (a friend's key). A suite covers several kinds with one seat.`,
      ...[0, 1, 2, 3, 4, HIRE].map((p) => `  ${p}. ${rowLabel(scn, p).join(" ")}`),
      "", `A NEW MAJOR VERSION (setup.version): ${VERSION.map(([v, t]) => `"${v}" ${t}`).join("; ")}.`,
      `WHEN ${scn.people[scn.pat].name.toUpperCase()}'S CONTRACT ENDS (setup.contract): ${CONTRACT.map(([v, t]) => `"${v}" ${t}`).join("; ")}.`,
      `HELP WITH OPEN-SOURCE SOFTWARE (setup.help): ${helpChoices(scn).map(([v, t]) => `"${v}" ${t}`).join("; ")}.`,
      "", `The plan table shows, for the plan as it is now: ${firstYearText(scn, firstSetup(scn))}`,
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
    const person = (p) => { const [a, b] = rowLabel(scn, p); return el("div", { class: "outfit-person" }, [el("strong", { text: a }), el("span", { text: ` ${b}` })]); };

    box.append(
      w.panel("The catalog", "read each card", [w.table(CARD_FIELDS, Object.keys(PRODUCTS).map((id) => card(scn, id)))]),
      w.panel("The plan", "one row for each person", [
        w.note("For each kind of work a person's job needs, pick a product and an offer. A suite covers several kinds with one seat."),
        w.table(["Person", ...KINDS.map((k) => KIND_HEAD[k])], [0, 1, 2, 3, 4, HIRE].map((p) => [person(p), ...KINDS.map((k) =>
          w.select(optionsFor(scn, p, k), () => setup.plan[p][k], (v) => { setup.plan[p][k] = v; showCost(); }, `${rowLabel(scn, p)[0]}: ${KIND_HEAD[k]}`))])),
        costLine]),
      w.panel("A new major version", "one-time or subscription", [
        w.note("If a new major version comes out while the plan runs:"),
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

  const api = { ...game, COST, RULES, PRODUCTS, OFFERS, CHOICES, KINDS, HIRE, DUTIES, draft, ledger, firstYear, best, clean, works, ideal, worse, finish, card, needsOf, offersOf };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='outfit']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
