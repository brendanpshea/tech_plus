// Move the Office to the Cloud, or Not (Lecture 14). A small office runs everything on
// one old desktop under a desk. The student plans where each of its four jobs will run
// this year (shared files, email, the accounts program, the website): on premises, on a
// host the student buys and must size, or rented as IaaS, PaaS, or SaaS. Then the year
// runs, a log says what happened, and the student plans again.
//
// Use: ::: {.game kind="relocate"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. play() takes any plan and any answers and computes three
//     totals over the year: problems (work lost), the year's bills, and the owner's
//     hours. Nothing is keyed by hand.
//   - Every reason in the log is a rule Lecture 14 states (RULES, with the slides in SLIDES).
//   - A clean year exists for every game code: best() searches every plan, and the budget
//     is that plan's bills plus a little slack.
//   - The first plan (everything as a guest on the middle host) never fits. One-idea
//     plans (everything in the cloud, everything on the biggest host, the cheapest of each,
//     ...) never give a clean year, or give one on few codes.
//   - People say what they noticed. The log gives causes only after the run.
//   - One copy is not a backup: data on premises with no second copy is work at risk in
//     every year, so it costs the no-work-lost star even when no drive fails.
//   - The brief is under 350 words, and a log that ends over budget or over the hours
//     names the biggest lines, never the fix.
//
// Money in dollars, memory and storage in GB (1 TB is 1,000 GB), hours in hours.
// Pure logic is exported for Node tests (tests/game-relocate.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "relocate";
  const MAX_STARS = 3;

  // ---- Every number the judge uses. Tuning changes COST and nothing else. ----
  const COST = {
    shareRam: 8,       // GB of memory the host keeps for itself (slide 17)
    shareDisk: 200,    // GB of storage the host keeps for itself (slide 17)
    osMonth: 1,        // hours a month for each operating system the office manages
    nasMonth: 0.5,     // hours a month for a NAS
    osUpdate: 2,       // hours on update day for each operating system the office manages
    nasUpdate: 1,      // hours on update day for a NAS
    restore: 3,        // hours to copy the second copy back after a drive is replaced
    upgrade: 3,        // hours to move the accounts program to its new version
    drive: 150,        // a new drive
    hired: 3,          // people hired during the year
    slack: 0.02,       // the budget is the cheapest clean year's bills plus this share, to the next $50
    staffMonth: 1,     // hours a month one member of staff can give; the owner does the rest
    hourSlack: 3,      // the owner's hours are at most the best year's plus this
  };

  const RULES = {
    fit: "Add up the guests' vCPUs, vRAM, and vHDD. Keep the host's own share of memory and storage. Every total must be no more than what is left.",
    size: "Rented capacity can be made larger or smaller in minutes. Your own host is the size you bought.",
    down: "When the internet is down, cloud services cannot be reached. On-premises ones work inside the building.",
    away: "A cloud service can be reached away from the building. On-premises ones work inside the building.",
    drive: "When a drive fails on your own equipment, it is yours to replace, and the files are gone unless a second copy exists. In the cloud it is the provider's problem, with its copies.",
    layers: "Managing a layer means the hours are yours: installing it, updating it, fixing it when it stops.",
    models: "IaaS: you manage the OS and everything above it. PaaS and SaaS: the provider runs the OS.",
    cost: "On premises is bought once. The cloud is rented every month, at a price the provider sets.",
    where: "A data center stands in one country. On premises means your hardware, in your building.",
    when: "On premises and on IaaS, you choose when to move to a new version. With SaaS the provider moves you.",
    fixes: "An update fixes faults. A version that gets no more updates keeps its faults.",
    full: "A drive can hold only as much as its size.",
    copy: "One copy is not a backup. A drive can fail on any day. Data on your own equipment needs a second copy kept somewhere else.",
  };
  // The slide (or earlier lecture) that states each rule, for the tests and the plan.
  const SLIDES = {
    fit: "17, 18", size: "29", down: "11, 29", away: "11, 29", drive: "10, 11", layers: "23",
    models: "24", cost: "11, 29", where: "29, 30", when: "26, 27", copy: "10, 11",
    fixes: "Lecture 7", full: "Lecture 4",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Lia", "Moe", "Nia", "Omar", "Pia", "Sam"];
  const PROVIDERS = ["Nimbus", "Stratus", "Cirrus", "Skyline"];
  const COUNTRIES = ["Ireland", "Canada", "Sweden", "the Netherlands", "Germany"];
  const MAKERS = ["Ledgerly", "Bookwise", "Tallyman"];
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const WORK = ["files", "email", "accounts"]; // the jobs that can run as guests on the host
  const JOB = { files: "Shared files", email: "Email", accounts: "The accounts program", web: "The website" };
  const GUEST = { files: "file server", email: "email server", accounts: "accounts" };
  const HOSTS = ["small", "medium", "large"];

  const usd = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
  const gbs = (n) => `${n.toLocaleString("en-US")} GB`;
  const hrs = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${n === 1 ? "hour" : "hours"}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const date = (e) => `${e.day} ${MONTHS[e.month - 1]}`;
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // ---- Making a scenario ----

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    const people = r.int(6, 10);
    const keeper = names[0];
    const staffer = r.chance(0.6) ? names[1] : null;
    // A day without the internet is likely. Where it comes, the people at home need only
    // email, since nothing can be both on premises and reached from home.
    const down = r.chance(0.95);
    const homeNeed = down ? null : r.pick(["files", "accounts", null]);
    const home = homeNeed === "accounts" ? [keeper, names[2]] : [names[2], names[3]];
    const newcomer = names[4];
    const records = r.pick(["files", "accounts"]);
    const dataRule = r.chance(0.5);

    // Sizes. The files grow with the people hired; so does the email server.
    const files = 50 * r.int(16, 40);
    const filesAfter = files + 50 * Math.round((files * COST.hired) / people / 50);
    const guests = {
      files: { cpu: 2, ram: r.pick([4, 6]), disk: files + 100 },
      email: { cpu: r.pick([2, 4]), ram: r.pick([8, 10, 12]), disk: 50 * r.int(4, 8) },
      accounts: { cpu: 2, ram: r.pick([4, 6, 8]), disk: 50 * r.int(2, 4) },
    };
    const grown = {
      files: { ...guests.files, disk: filesAfter + 100 },
      email: { ...guests.email, ram: guests.email.ram + 4, disk: guests.email.disk + 100 },
      accounts: { ...guests.accounts },
    };
    const sum = (g, k) => WORK.reduce((s, w) => s + g[w][k], 0);
    // The middle host never holds all three guests; the large one always does, after the hire.
    const ramPre = sum(guests, "ram"), ramPost = sum(grown, "ram"), diskPost = sum(grown, "disk");
    const medRam = [16, 24, 32, 48].filter((x) => x - COST.shareRam < ramPre).pop();
    const largeRam = [32, 48, 64, 96].find((x) => x - COST.shareRam >= ramPost * 1.2);
    const largeDisk = [3000, 4000, 6000, 8000].find((x) => x - COST.shareDisk >= diskPost * 1.15);
    const hosts = {
      small: { cores: 4, ram: Math.max(8, medRam - 8 * r.int(1, 2)), disk: r.pick([1000, 2000]), price: 100 * r.int(11, 15) },
      medium: { cores: 8, ram: medRam, disk: r.pick([2000, 3000, 4000]), price: 100 * r.int(19, 25) },
      large: { cores: r.pick([12, 16]), ram: largeRam, disk: largeDisk, price: 100 * r.int(33, 42) },
    };
    if (hosts.small.ram <= COST.shareRam) hosts.small.ram = 16;
    if (hosts.small.ram >= hosts.medium.ram || hosts.medium.disk > hosts.large.disk) return null;
    if (sum(grown, "cpu") > hosts.large.cores) return null;

    const nasCap = [1000, 1500, 2000, 2500, 3000].find((x) => x >= files * 1.1);
    if (Math.abs(filesAfter - nasCap) < 0.1 * nasCap) return null; // the hire never nearly fills it
    // In most codes the rented email machine costs more than the per-person service today,
    // and less once the new people start.
    const perPerson = r.int(6, 10);
    const flipLow = Math.ceil((perPerson * people * 1.2) / 10), flipHigh = Math.floor((perPerson * (people + COST.hired) * 0.95) / 10);
    const emailIaas = r.chance(0.6) && flipLow <= flipHigh ? 10 * r.int(flipLow, flipHigh) : 10 * r.int(5, 8);
    const prices = {
      nasS: { cap: nasCap, price: 100 * r.int(4, 6) },
      nasL: { cap: nasCap * 2, price: 100 * r.int(8, 11) },
      cloudPer100: r.int(3, 6),      // cloud storage, a month for each 100 GB stored
      emailSaas: perPerson,          // a month for each person
      emailIaas,                     // a month
      accIaas: 10 * r.int(4, 6),     // a month
      webIaas: 5 * r.int(5, 8),
      webPaas: 5 * r.int(10, 14),
      copy: 5 * r.int(6, 9),         // the second copy, a month
      copy100: r.int(1, 3),          // and a month for each 100 GB kept on premises
      busyWeek: 10 * r.int(4, 8),    // the website made larger for a week
      busyMonth: 10 * r.int(3, 5),   // the website made larger, a month
      rise: r.pick([20, 25, 30]),    // percent
    };
    // Options for one job differ by at least 20% in what they cost a month.
    const gap = (a, b) => Math.max(a, b) >= 1.2 * Math.min(a, b);
    if (!gap(prices.webIaas, prices.webPaas) || !gap(prices.emailIaas, prices.emailSaas * people)) return null;
    if (!gap(prices.nasS.price, prices.nasL.price)) return null;

    // The year. These events always happen (the maker's where the program is not the old
    // one, and the day without the internet where it is drawn); one or two more are drawn.
    const optional = ["drive", "home"];
    if (staffer) optional.push("leave");
    const extra = r.shuffle(optional).slice(0, r.int(1, 2));
    const kinds = ["update", "busy", "client", "hire", "rise", "maker", ...(down ? ["down"] : []), ...extra];
    // Each event's month, inside the months where it makes sense. Two may share a month.
    const LAST = { busy: 9, hire: 10, rise: 10, maker: 9, leave: 10 };
    const months = Object.fromEntries(kinds.map((k) => [k, r.int(2, LAST[k] || 12)]));
    const used = new Set();
    const events = kinds.map((kind) => {
      let day = r.int(3, 26);
      while (used.has(months[kind] * 100 + day)) day = day === 26 ? 3 : day + 1;
      used.add(months[kind] * 100 + day);
      return { kind, month: months[kind], day };
    });
    if (months.maker) {
      events.push({ kind: "upgrade", month: months.maker + 1, day: 12 }, { kind: "fault", month: months.maker + 3, day: 9 });
    }
    events.push({ kind: "bills", month: 1, day: 5 }, { kind: "start", month: 1, day: 8 }, { kind: "end", month: 12, day: 31 });
    events.sort((a, b) => a.month - b.month || a.day - b.day);

    return {
      code: Play.normalizeCode(code), people, keeper, staffer, home, homeNeed, newcomer, records, dataRule,
      provider: r.pick(PROVIDERS), country: r.pick(COUNTRIES), maker: r.pick(MAKERS),
      ownerHours: r.pick([15, 18, 24, 30, 36]),
      files, filesAfter, guests, grown, hosts, prices, events, driveOn: r.pick(["host", "nas"]),
      budget: Infinity,
    };
  }

  // The plan the student first sees: everything that can be a guest, on the middle host.
  function firstSetup() {
    return { files: "server", email: "guest", accounts: "guest", web: "iaas", host: "medium", copy: false };
  }

  // ---- Pure sums: fit, place, rent ----

  const onPrem = (setup, w) => (w === "files" ? setup.files !== "cloud" : w === "web" ? false : setup[w] === "guest");
  const asGuest = (setup, w) => (w === "files" ? setup.files === "server" : setup[w] === "guest");

  // Slide 17's steps. `ask` is the guests (each { cpu, ram, disk }); returns the totals,
  // what the host has after its own share, and whether every total fits.
  function fits(host, ask) {
    const need = { cpu: 0, ram: 0, disk: 0 };
    ask.forEach((g) => { need.cpu += g.cpu; need.ram += g.ram; need.disk += g.disk; });
    const left = host ? { cpu: host.cores, ram: host.ram - COST.shareRam, disk: host.disk - COST.shareDisk } : { cpu: 0, ram: 0, disk: 0 };
    return { need, left, ok: need.cpu <= left.cpu && need.ram <= left.ram && need.disk <= left.disk };
  }

  // Start guests in order; a guest starts when it fits beside those already started.
  function startGuests(host, sizes, order) {
    const started = [];
    const refused = [];
    order.forEach((w) => {
      if (fits(host, [...started, w].map((x) => sizes[x])).ok) started.push(w);
      else refused.push(w);
    });
    return { started, refused };
  }

  // The GB kept on premises: what a second copy has to hold.
  function premGb(scn, setup, state) {
    const g = state.grown ? scn.grown : scn.guests;
    return (setup.files !== "cloud" ? state.files : 0) + (setup.email === "guest" ? g.email.disk : 0) + (setup.accounts === "guest" ? g.accounts.disk : 0);
  }

  // What is rented, and what it costs a month, at a given point in the year.
  function rentals(scn, setup, state) {
    const p = scn.prices;
    const items = [];
    if (setup.files === "cloud") items.push(["cloud storage", Math.ceil(state.files / 100) * p.cloudPer100]);
    if (setup.email === "saas") items.push(["email (SaaS)", state.seats * p.emailSaas]);
    if (setup.email === "iaas") items.push(["the email virtual machine (IaaS)", p.emailIaas]);
    if (setup.accounts === "iaas") items.push(["the accounts virtual machine (IaaS)", p.accIaas]);
    items.push([setup.web === "paas" ? "the website platform (PaaS)" : "the website virtual machine (IaaS)", setup.web === "paas" ? p.webPaas : p.webIaas]);
    if (setup.copy) items.push(["the second copy", p.copy + Math.ceil(premGb(scn, setup, state) / 100) * p.copy100]);
    const factor = state.risen ? 1 + p.rise / 100 : 1;
    return items.map(([name, n]) => [name, Math.round(n * factor)]);
  }
  const monthly = (items) => items.reduce((s, [, n]) => s + n, 0);

  // What the office manages, each with its hours a month.
  function managed(setup, running) {
    const out = [];
    if (setup.host !== "none") out.push(["the host", COST.osMonth]);
    WORK.forEach((w) => { if (asGuest(setup, w) && running.has(w)) out.push([`the ${GUEST[w]} guest`, COST.osMonth]); });
    if (setup.files === "nasS" || setup.files === "nasL") out.push(["the NAS", COST.nasMonth]);
    if (setup.email === "iaas") out.push(["the email virtual machine", COST.osMonth]);
    if (setup.accounts === "iaas") out.push(["the accounts virtual machine", COST.osMonth]);
    if (setup.web === "iaas") out.push(["the website virtual machine", COST.osMonth]);
    return out;
  }
  const hoursOf = (items) => items.reduce((s, [, h]) => s + h, 0);

  // ---- One run ----

  function Stop(pending) { this.pending = pending; }

  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const totals = { problems: [], cost: 0, ownerHours: 0, staffHours: 0, ran: true, overBudget: false, overHours: false, bill: {}, hoursBy: {} };
    // Each line of the bill, and where the owner's hours went, for the log at the year's end.
    const charge = (name, n) => { totals.cost += n; totals.bill[name] = (totals.bill[name] || 0) + n; };
    let at = null;
    const say = (text, kind) => log.push({ time: null, day: at.month * 100 + at.day, text: `${date(at)}. ${text}`, kind: kind || "info" });
    // A line that follows another on the same day carries no date; the first line of a day
    // always does, so the log reads in date order with no times (time is null).
    const more = (text, kind) => {
      const day = at.month * 100 + at.day;
      log.push({ time: null, day, text: log.length && log[log.length - 1].day === day ? text : `${date(at)}. ${text}`, kind: kind || "info" });
    };
    const ask = (pending) => {
      if (queue.length) {
        const pick = queue.shift();
        if (!pending.options.some((o) => o.id === pick)) throw new Error(`"${pick}" is not an answer to "${pending.title}".`);
        return pick;
      }
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const problem = (what) => totals.problems.push(what);
    const p = scn.prices;
    const host = setup.host === "none" ? null : scn.hosts[setup.host];
    const nas = setup.files === "nasS" ? p.nasS : setup.files === "nasL" ? p.nasL : null;
    const leaveMonth = scn.events.some((e) => e.kind === "leave") ? scn.events.find((e) => e.kind === "leave").month : 13;
    const whose = (month) => (scn.staffer && month < leaveMonth ? "staff" : "owner");
    // The member of staff gives what is left of the month's hours; the owner does the rest.
    const given = {};
    const spend = (h, month, name) => {
      const staff = whose(month) === "owner" ? 0 : Math.min(h, COST.staffMonth - (given[month] || 0));
      given[month] = (given[month] || 0) + staff;
      totals.staffHours += staff;
      totals.ownerHours += h - staff;
      if (h > staff) totals.hoursBy[name] = (totals.hoursBy[name] || 0) + h - staff;
      return staff === 0 ? "all the owner's" : staff === h ? `all ${scn.staffer}'s` : `${hrs(h - staff)} of it the owner's`;
    };

    // The state of the year as it goes.
    const running = new Set(["files", "email", "accounts", "web"]);
    const state = { seats: scn.people, files: scn.files, risen: false, grown: false, upgrade: null, started: new Set(), lost: new Set() };
    const guestOrder = WORK.filter((w) => asGuest(setup, w));
    const where = (w) => (onPrem(setup, w) ? "in our building" : `in ${scn.provider}'s data center in ${scn.country}`);
    const thing = (w) => (w === "files" ? (nas ? "the NAS" : setup.files === "server" ? "the file server guest" : "cloud storage")
      : setup[w] === "guest" ? `the ${GUEST[w]} guest` : setup[w] === "iaas" ? `the ${w === "web" ? "website" : w} virtual machine (IaaS)` : w === "web" ? "the website platform (PaaS)" : `the ${w === "email" ? "email" : "accounts"} service (SaaS)`);

    // Month by month: bills and routine hours, charged at the start of each month.
    let paidTo = 0;
    const payTo = (month) => {
      for (let m = paidTo + 1; m <= month; m++) {
        rentals(scn, setup, state).forEach(([name, n]) => charge(name, n));
        managed(setup, running).forEach(([name, h]) => spend(h, m, `looking after ${name}`));
      }
      paidTo = Math.max(paidTo, month);
    };

    const handlers = {
      bills() {
        const once = [];
        if (host) once.push(`the ${setup.host} host ${usd(host.price)}`);
        if (nas) once.push(`the NAS ${usd(nas.price)}`);
        if (host) charge(`the ${setup.host} host bought once`, host.price);
        if (nas) charge(`the ${setup.files === "nasS" ? "small" : "large"} NAS bought once`, nas.price);
        const rent = rentals(scn, setup, state);
        say(`The first bills. ${once.length ? `Bought once: ${list(once)}.` : "Nothing was bought."} Rented each month: ${usd(monthly(rent))} (${list(rent.map(([n, v]) => `${n} ${usd(v)}`))}).`, "cost");
        if (setup.copy && !premGb(scn, setup, state)) more("The second copy is for things kept on premises. Nothing is kept on premises.", "cost");
      },
      start() {
        if (!guestOrder.length) {
          if (host) say("The host is switched on. No guest runs on it.", "info");
        } else if (!host) {
          guestOrder.forEach((w) => running.delete(w));
          totals.ran = false;
          guestOrder.forEach((w) => problem(`${JOB[w]} never ran`));
          say(`${cap(list(guestOrder.map((w) => `the ${GUEST[w]} guest`)))} had nowhere to run: the office bought no host.`, "bad");
        } else {
          const { started, refused } = startGuests(host, scn.guests, guestOrder);
          started.forEach((w) => state.started.add(w));
          const all = fits(host, guestOrder.map((w) => scn.guests[w]));
          if (!refused.length) {
            say(`The host is switched on. The guests ask for ${all.need.cpu} vCPUs, ${gbs(all.need.ram)} of vRAM, and ${gbs(all.need.disk)} of vHDD. After its own share the host has ${all.left.cpu} cores, ${gbs(all.left.ram)}, and ${gbs(all.left.disk)}. Every guest starts.`, "ok");
          } else {
            say(`The host is switched on. ${cap(list(started.map((w) => `the ${GUEST[w]} guest`))) || "No guest"} ${started.length === 1 ? "starts" : started.length ? "start" : "starts"}.`, "info");
            refused.forEach((w) => {
              running.delete(w);
              totals.ran = false;
              problem(`${JOB[w]} never ran`);
              const short = ["ram", "disk", "cpu"].filter((k) => all.need[k] > all.left[k]);
              const words = short.map((k) => (k === "cpu" ? `${all.need.cpu} vCPUs (the host has ${all.left.cpu} cores)` : k === "ram" ? `${gbs(all.need.ram)} of memory (${gbs(all.left.ram)} is left after the host's own share)` : `${gbs(all.need.disk)} of storage (${gbs(all.left.disk)} is left after the host's own share)`));
              more(`${w === "email" ? scn.newcomer : scn.keeper} says: "I cannot open ${w === "files" ? "the shared folder" : w === "email" ? "my email" : "the accounts program"}."`, "bad");
              more(`The host would not start the ${GUEST[w]} guest. The guests ask for ${list(words)}. ${RULES.fit}`, "bad");
            });
          }
        }
        const h = managed(setup, running);
        if (h.length) {
          const own = Math.max(0, hoursOf(h) - COST.staffMonth);
          if (scn.staffer) more(`The office looks after ${list(h.map(([n]) => n))}: ${hrs(hoursOf(h))} a month. ${scn.staffer} does ${own ? hrs(COST.staffMonth) : "all"} of it${own ? `, and the owner does the other ${hrs(own)}. ${RULES.layers}` : "."}`, own ? "cost" : "info");
          else more(`Nobody on the staff can look after a server, so the owner looks after ${list(h.map(([n]) => n))}: ${hrs(hoursOf(h))} a month. ${RULES.layers}`, "cost");
        }
      },
      update(e) {
        const items = managed(setup, running);
        const h = items.reduce((s, [n, v]) => s + (v === COST.nasMonth ? COST.nasUpdate : COST.osUpdate), 0);
        if (!items.length) { say("Update day. The provider updates everything you rent as PaaS or SaaS. The office had nothing to do.", "ok"); return; }
        const who = spend(h, e.month, "update day");
        say(`Update day for every operating system the office manages: ${list(items.map(([n]) => n))}. The updates took ${hrs(h)}, ${who}. ${RULES.layers}`, "cost");
      },
      leave() {
        say(`${scn.staffer}, who looked after the office's servers, leaves the office. Nobody else on the staff can do it.`, "info");
        const h = managed(setup, running);
        if (h.length) more(`From now on, the owner looks after ${list(h.map(([n]) => n))}: ${hrs(hoursOf(h))} a month. ${RULES.layers}`, "cost");
        else more("The office manages no servers, so nothing changes.", "ok");
      },
      hire() {
        state.seats += COST.hired;
        state.files = scn.filesAfter;
        state.grown = true;
        say(`${COST.hired} new people start. The office has ${state.seats} people now. The shared files grow from ${gbs(scn.files)} to ${gbs(scn.filesAfter)}.`, "info");
        if (nas && running.has("files")) {
          if (scn.filesAfter > nas.cap) {
            running.delete("files");
            problem("Shared files stopped when the NAS was full");
            more(`${scn.newcomer} says: "I cannot save to the shared folder. It says the drive is full."`, "bad");
            more(`The NAS holds ${gbs(nas.cap)}, and the files need ${gbs(scn.filesAfter)} now. ${RULES.full}`, "bad");
          } else more(`The NAS has room: the files need ${gbs(scn.filesAfter)} of its ${gbs(nas.cap)}.`, "ok");
        }
        const on = guestOrder.filter((w) => running.has(w));
        if (host && on.length) {
          const { refused } = startGuests(host, scn.grown, on);
          const all = fits(host, on.map((w) => scn.grown[w]));
          if (!refused.length && on.some((w) => w !== "accounts")) more(`The guests grow and still fit: they ask for ${gbs(all.need.ram)} of memory and ${gbs(all.need.disk)} of storage, and the host has ${gbs(all.left.ram)} and ${gbs(all.left.disk)} after its own share.`, "ok");
          refused.forEach((w) => {
            running.delete(w);
            problem(`${JOB[w]} stopped after the hire`);
            more(`${scn.newcomer} says: "${w === "files" ? "The shared folder" : w === "email" ? "Email" : "The accounts program"} stopped this morning."`, "bad");
            more(`With more people, the ${GUEST[w]} guest needs more. The guests now ask for ${gbs(all.need.ram)} of memory and ${gbs(all.need.disk)} of storage, and the host has ${gbs(all.left.ram)} and ${gbs(all.left.disk)} after its own share. ${RULES.size}`, "bad");
          });
        }
        const grows = [setup.files === "cloud" ? "cloud storage" : null, setup.email === "saas" ? "email (SaaS)" : null].filter(Boolean);
        if (grows.length) more(`${cap(list(grows))} cost${grows.length === 1 ? "s" : ""} more each month now, with more people and more files.`, "cost");
      },
      rise() {
        const before = monthly(rentals(scn, setup, state));
        state.risen = true;
        const after = monthly(rentals(scn, setup, state));
        say(`${scn.provider} raises its prices by ${p.rise}%. Everything rented by the month costs more from now on: ${usd(before)} a month becomes ${usd(after)}. ${RULES.cost}`, "cost");
      },
      busy(e) {
        const left = 12 - e.month + 1;
        const pick = ask({
          title: `${date(e)}. A busy week for the website`,
          text: `A sale starts on Monday, and the owner expects far more visitors than usual. ${scn.provider} says the website, as it is, will be too slow for them. You can make it larger now.`,
          table: null,
          options: [
            { id: "week", label: `Make it larger for this week only (${usd(p.busyWeek)})` },
            { id: "year", label: `Make it larger from now to December (${usd(p.busyMonth)} a month, ${usd(p.busyMonth * left)})` },
            { id: "leave", label: "Leave it the size it is" },
          ],
          ideal: "week",
        });
        if (pick === "week") { charge("the website made larger for the sale", p.busyWeek); say(`The website was made larger for the week of the sale (${usd(p.busyWeek)}). It kept up. ${RULES.size}`, "ok"); }
        else if (pick === "year") { charge("the website made larger for the sale", p.busyMonth * left); say(`The website was made larger from now to December (${usd(p.busyMonth)} a month). It kept up, and it is larger than it needs to be after the sale.`, "cost"); }
        else {
          problem("Website orders lost in the busy week");
          say("Customers say the website would not load during the sale. Orders were lost.", "bad");
          more(RULES.size, "bad");
        }
      },
      client(e) {
        const rec = scn.records;
        const label = (a, b) => `Records ${a === "in our building" ? "in our building" : `in ${scn.provider}'s data center`}, emails ${b === "in our building" ? "in our building" : `in ${scn.provider}'s data center`}`;
        const places = ["in our building", "away"];
        const truth = [onPrem(setup, rec) ? "in our building" : "away", onPrem(setup, "email") ? "in our building" : "away"];
        const id = (a, b) => `${a === "in our building" ? "here" : "dc"}-${b === "in our building" ? "here" : "dc"}`;
        const options = [];
        places.forEach((a) => places.forEach((b) => options.push({ id: id(a, b), label: label(a, b) })));
        const pick = ask({
          title: `${date(e)}. A client asks where their records are kept`,
          text: `A client asks: "Where are my records kept, and the emails you have sent me?" Their records are in ${rec === "files" ? "the shared files" : "the accounts program"}.${scn.dataRule ? " The office has promised its clients that their records stay in this building." : ""}`,
          table: null,
          options,
          ideal: id(...truth),
        });
        if (scn.dataRule && !onPrem(setup, rec)) {
          problem("The promise about client records was broken");
          say(`The client says: "You promised our records would stay in your building."`, "bad");
          more(`The records are in ${thing(rec)}, ${where(rec)}. ${RULES.where}`, "bad");
        }
        if (pick !== id(...truth)) {
          problem("A client was told the wrong place");
          say(`You told the client: "${options.find((o) => o.id === pick).label}." The records are ${where(rec)}, and the emails are ${where("email")}. ${RULES.where}`, "bad");
        } else if (!scn.dataRule || onPrem(setup, rec)) say(`You told the client the records are ${where(rec)}, and the emails are ${where("email")}. That is right.`, "ok");
        else more(`You told the client the truth: the records are ${where(rec)}.`, "info");
      },
      drive(e) {
        const hostUsed = host && guestOrder.some((w) => running.has(w));
        const nasUsed = Boolean(nas);
        const on = hostUsed && nasUsed ? scn.driveOn : hostUsed ? "host" : nasUsed ? "nas" : null;
        // A drive that fails in the provider's data center is the provider's problem, with its
        // copies: nobody in the office notices, so the log says nothing.
        if (!on) return;
        charge("a new drive", COST.drive);
        const lost = on === "nas" ? ["files"] : guestOrder.filter((w) => running.has(w));
        const what = list(lost.map((w) => (w === "files" ? "the shared files" : w === "email" ? "the email" : "the accounts")));
        if (setup.copy) {
          const who = spend(COST.restore, e.month, "copying files back after the failed drive");
          say(`A drive in the ${on === "nas" ? "NAS" : "host"} failed. A new drive cost ${usd(COST.drive)}, and copying ${what} back from the second copy took ${hrs(COST.restore)}, ${who}.`, "cost");
          return;
        }
        lost.forEach((w) => state.lost.add(w));
        problem(`A failed drive lost ${what}`);
        say(`${scn.keeper} says: "${cap(what)} ${lost.length === 1 ? "is" : "are"} gone. The folder is empty."`, "bad");
        more(`A drive in the ${on === "nas" ? "NAS" : "host"} failed. A new drive cost ${usd(COST.drive)}, but there was no second copy to copy back. ${RULES.drive}`, "bad");
      },
      down() {
        say("The internet was down all day.", "info");
        const hit = ["files", "accounts"].filter((w) => running.has(w) && !onPrem(setup, w));
        const fine = ["files", "accounts"].filter((w) => running.has(w) && onPrem(setup, w));
        hit.forEach((w) => {
          problem(`${JOB[w]} could not be reached on the day the internet was down`);
          more(w === "files" ? `${scn.newcomer} says: "I cannot open the shared folder." ${scn.people} people lost a day of work.` : `${scn.keeper} says: "I cannot open the accounts program." A day of work was lost.`, "bad");
        });
        if (hit.length) more(`${cap(list(hit.map(thing)))} ${hit.length === 1 ? "is" : "are"} in ${scn.provider}'s data center. ${RULES.down}`, "bad");
        if (fine.length) more(`${cap(list(fine.map((w) => JOB[w].toLowerCase())))} worked inside the building.`, "ok");
        more(`Mail to and from outside waited until the next day, wherever email was kept. The website stayed up for customers: it runs in ${scn.provider}'s data center.`, "info");
      },
      home() {
        const needs = ["email", ...(scn.homeNeed ? [scn.homeNeed] : [])];
        say(`${list(scn.home)} work from home this month. They use ${list(needs.map((w) => JOB[w].toLowerCase()))}.`, "info");
        const hit = needs.filter((w) => running.has(w) && onPrem(setup, w));
        hit.forEach((w) => {
          problem(`${JOB[w]} could not be reached from home`);
          more(`${scn.home[0]} says: "From home I cannot reach ${w === "files" ? "the shared folder" : w === "email" ? "my email" : "the accounts program"}." A month of work was done late or not at all.`, "bad");
        });
        if (hit.length) more(`${cap(list(hit.map(thing)))} ${hit.length === 1 ? "is" : "are"} on premises. ${RULES.away}`, "bad");
        const fine = needs.filter((w) => running.has(w) && !onPrem(setup, w));
        if (fine.length) more(`From home they reached ${list(fine.map(thing))}.`, "ok");
      },
      maker(e) {
        if (!running.has("accounts")) { say(`${scn.maker} ends the old version of the accounts program. The accounts program is not running, so there is nothing to move.`, "info"); return; }
        const quiet = MONTHS[e.month];
        const pick = ask({
          title: `${date(e)}. The accounts program's old version ends`,
          text: `${scn.maker} will stop fixing the old version at the end of ${MONTHS[e.month + 1]}. The new version is ready now, and moving to it takes ${hrs(COST.upgrade)}. ${scn.keeper} says: "This week I send every invoice for the quarter." ${quiet} is the quietest month of the year.`,
          table: null,
          options: [
            { id: "now", label: "Move to the new version this week" },
            { id: "quiet", label: `Move to the new version in ${quiet}` },
            { id: "stay", label: "Stay on the old version" },
          ],
          ideal: "quiet",
        });
        state.upgrade = pick;
        if (pick === "now") {
          const who = spend(COST.upgrade, e.month, "moving the accounts program");
          problem("The accounts program was down in the busiest week");
          say(`You moved the accounts program to the new version (${hrs(COST.upgrade)}, ${who}).`, "cost");
          more(`${scn.keeper} says: "The accounts program was down for two days while I was sending the invoices." ${RULES.when}`, "bad");
        } else if (pick === "quiet") say(`You plan to move the accounts program to the new version in ${quiet}. ${RULES.when}`, "info");
        else say("You keep the old version of the accounts program.", "info");
      },
      upgrade(e) {
        if (state.upgrade !== "quiet" || !running.has("accounts")) return;
        const who = spend(COST.upgrade, e.month, "moving the accounts program");
        say(`You moved the accounts program to the new version (${hrs(COST.upgrade)}, ${who}). Nobody was waiting on it.`, "cost");
      },
      fault() {
        if (state.upgrade !== "stay") return;
        problem("The old accounts program stopped with a fault");
        say(`${scn.keeper} says: "The accounts program stopped twice this week. I lost two days."`, "bad");
        more(`The old version gets no more updates. ${RULES.fixes}`, "bad");
      },
      end() {
        payTo(12);
        totals.overBudget = totals.cost > scn.budget;
        totals.overHours = totals.ownerHours > scn.ownerHours;
        // Data on the office's own equipment with no second copy is work at risk, every year,
        // whether or not a drive failed this year.
        const kept = WORK.filter((w) => onPrem(setup, w) && !state.lost.has(w) && (w === "files" && nas ? true : state.started.has(w)));
        if (!setup.copy && kept.length) {
          const what = list(kept.map((w) => (w === "files" ? "the shared files" : w === "email" ? "the email" : "the accounts")));
          problem(`${cap(what)} had no second copy (work at risk)`);
          say(`The year is over. ${cap(what)} ${kept.length === 1 ? "is" : "are"} kept only on the office's own equipment, with no second copy. One failed drive would lose ${kept.length === 1 ? "it" : "them"}. ${RULES.copy}`, "bad");
        }
        const words = (o, f) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n, v]) => `${n}, ${f(v)}`).join("; ");
        const bills = `The bills came to ${usd(totals.cost)}. The budget was ${Number.isFinite(scn.budget) ? usd(scn.budget) : "not set"}.`;
        if (log.length && /^31 December\. The year is over/.test(log[log.length - 1].text)) more(bills, totals.overBudget ? "bad" : "ok");
        else say(`The year is over. ${bills}`, totals.overBudget ? "bad" : "ok");
        if (totals.overBudget) more(`The biggest lines of the bill: ${words(totals.bill, usd)}. ${RULES.cost}`, "bad");
        if (totals.staffHours) more(`${scn.staffer} gave ${hrs(totals.staffHours)} to looking after what the office manages.`, "info");
        more(`The owner gave ${hrs(totals.ownerHours)} to looking after what the office manages. The owner had ${hrs(scn.ownerHours)}.`, totals.overHours ? "bad" : "ok");
        if (totals.overHours) more(`Where most of the owner's hours went: ${words(totals.hoursBy, (v) => hrs(Math.round(v * 10) / 10))}. ${RULES.layers}`, "bad");
      },
    };

    try {
      scn.events.forEach((e) => {
        if ((e.kind === "upgrade" && state.upgrade !== "quiet") || (e.kind === "fault" && state.upgrade !== "stay")) return;
        payTo(e.month);
        at = e;
        handlers[e.kind](e);
      });
    } catch (stop) {
      if (!(stop instanceof Stop)) throw stop;
      return { log, pending: stop.pending, done: false, totals: null };
    }
    totals.ownerHours = Math.round(totals.ownerHours * 10) / 10;
    totals.staffHours = Math.round(totals.staffHours * 10) / 10;
    return { log, pending: null, done: true, totals };
  }

  // ---- The judge ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Work lost first, then the budget and the hours, then the bills, then the hours.
  const worse = (a, b) => a.problems.length - b.problems.length
    || (a.overBudget + a.overHours) - (b.overBudget + b.overHours)
    || a.cost - b.cost || a.ownerHours - b.ownerHours;
  // The budget and hours count only when every job ran: a job that never ran costs nothing.
  const stars = (scn, t) => (t.problems.length === 0 ? 1 : 0) + (t.ran && !t.overBudget ? 1 : 0) + (t.ran && !t.overHours ? 1 : 0);
  const clean = (scn, t) => stars(scn, t) === MAX_STARS;

  function allSetups() {
    const out = [];
    ["nasS", "nasL", "server", "cloud"].forEach((files) => ["guest", "iaas", "saas"].forEach((email) => ["guest", "iaas"].forEach((accounts) =>
      ["iaas", "paas"].forEach((web) => ["none", ...HOSTS].forEach((host) => [false, true].forEach((copy) => out.push({ files, email, accounts, web, host, copy })))))));
    return out;
  }
  const SETUPS = allSetups();

  // The best run, by searching every plan (384 of them).
  function best(scn) {
    let top = null;
    SETUPS.forEach((setup) => {
      const totals = finish(scn, setup);
      if (!top || worse(totals, top.totals) < 0) top = { setup: { ...setup }, totals };
    });
    return top;
  }

  // The scenario for a game code: the first draft with a clean year inside the owner's
  // hours. The budget is that year's bills plus a little slack.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      if (!scn) continue;
      const top = best(scn);
      if (top.totals.problems.length || top.totals.overHours) continue;
      // The owner's hours are drawn for the office, then cut to a little above the best
      // year's, so that hours and money both bind.
      scn.ownerHours = Math.min(scn.ownerHours, Math.max(6, Math.ceil(top.totals.ownerHours) + COST.hourSlack));
      scn.bestCost = top.totals.cost;
      scn.bestHours = top.totals.ownerHours;
      scn.budget = 50 * Math.ceil((top.totals.cost * (1 + COST.slack)) / 50);
      return scn;
    }
  }

  function summary(scn, t) {
    return [
      { label: "Work lost or at risk", value: t.problems.length ? `${t.problems.length}: ${t.problems.join("; ")}` : "none", ok: t.problems.length === 0 },
      { label: "The year's bills", value: usd(t.cost), ok: t.ran && !t.overBudget, note: !t.ran && !t.overBudget ? `(within the budget of ${usd(scn.budget)}, but the star needs every job to run)` : `(the budget: ${usd(scn.budget)})` },
      { label: "The owner's hours", value: hrs(t.ownerHours), ok: t.ran && !t.overHours, note: !t.ran && !t.overHours ? `(within the ${scn.ownerHours}, but the star needs every job to run)` : `(the owner has ${scn.ownerHours})` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, a plan that works all year" : `${n} of ${MAX_STARS} stars`);

  // ---- What the panels show, as text: the setting, the facts, and every option ----
  // Kept short: a first-time reader takes in the brief before the first run in a few minutes.

  function facts(scn) {
    const needs = ["email", ...(scn.homeNeed ? [scn.homeNeed] : [])];
    return [
      `Client records are in ${scn.records === "files" ? "the shared files" : "the accounts program"}.${scn.dataRule ? " The office promised clients they stay in this building." : ""}`,
      `${list(scn.home)} sometimes work from home, using ${list(needs.map((w) => JOB[w].toLowerCase()))}.`,
      scn.staffer ? `${scn.staffer} can give ${hrs(COST.staffMonth)} a month to servers. The owner does the rest.` : "Nobody on the staff can look after servers. That takes the owner's hours.",
      `The owner can give ${scn.ownerHours} hours this year. The budget: ${usd(scn.budget)}.`,
    ];
  }

  // What slides 11, 23, 24, and 28 say about the places, once for every option.
  const PLACES = (scn) => `On premises works when the internet is down but not from home, and keeps data in the building. Rented works from anywhere online, with data in ${scn.provider}'s data center in ${scn.country}.`;
  const HOURS = `Hours a month: ${COST.osMonth} for each OS you manage (host, guests, IaaS machines), ${COST.nasMonth} for a NAS.`;

  // Every option for each job: its price, and the hours a month it takes.
  function options(scn) {
    const p = scn.prices, g = scn.guests;
    const guest = (w) => `${g[w].cpu} vCPUs, ${gbs(g[w].ram)} vRAM, ${gbs(g[w].disk)} vHDD`;
    const os = `${hrs(COST.osMonth)} a month`;
    const vm = "IaaS virtual machine";
    return {
      files: [
        { id: "nasS", name: `Small NAS (${gbs(p.nasS.cap)})`, cost: `${usd(p.nasS.price)} once`, hours: `${hrs(COST.nasMonth)} a month` },
        { id: "nasL", name: `Large NAS (${gbs(p.nasL.cap)})`, cost: `${usd(p.nasL.price)} once`, hours: `${hrs(COST.nasMonth)} a month` },
        { id: "server", name: "File server guest", cost: `${g.files.cpu} vCPUs, ${gbs(g.files.ram)} vRAM. Its vHDD grows with the files (${gbs(g.files.disk)} now) and uses the host's storage`, hours: os },
        { id: "cloud", name: "Cloud storage", cost: `${usd(p.cloudPer100)} a month per 100 GB`, hours: "none" },
      ],
      email: [
        { id: "guest", name: "Email server guest", cost: guest("email"), hours: os },
        { id: "iaas", name: vm, cost: `${usd(p.emailIaas)} a month`, hours: os },
        { id: "saas", name: "SaaS email service", cost: `${usd(p.emailSaas)} a month per person`, hours: "none" },
      ],
      accounts: [
        { id: "guest", name: "Accounts guest", cost: guest("accounts"), hours: os },
        { id: "iaas", name: vm, cost: `${usd(p.accIaas)} a month`, hours: os },
      ],
      web: [
        { id: "iaas", name: vm, cost: `${usd(p.webIaas)} a month`, hours: os },
        { id: "paas", name: "PaaS platform", cost: `${usd(p.webPaas)} a month`, hours: "none" },
      ],
    };
  }

  const ABOUT = {
    files: (scn) => `${gbs(scn.files)}, used in the building.`,
    email: (scn) => `Used by all ${scn.people} people.`,
    accounts: (scn) => `Used by ${scn.keeper} and the owner.`,
    web: () => "The web app for orders. Always rented.",
  };
  const hostLine = (scn, h) => `${cap(h)} host: ${scn.hosts[h].cores} cores, ${gbs(scn.hosts[h].ram)} RAM, ${gbs(scn.hosts[h].disk)} storage, ${usd(scn.hosts[h].price)} once`;
  const hostNote = `Guests run on your host. It keeps ${gbs(COST.shareRam)} RAM and ${gbs(COST.shareDisk)} of storage for itself.`;
  const copyNote = (scn) => `Everything on premises, copied to another building: ${usd(scn.prices.copy)} a month, plus ${usd(scn.prices.copy100)} per 100 GB.`;
  const INTRO = () => "A small office runs everything on one old desktop. Plan where each job runs this year: on premises, or rented from a cloud provider. Run the year. Stars: no work lost, bills within budget, owner's hours within limit.";

  // What the current plan adds up to, before a run: shown under the panels.
  function tally(scn, setup) {
    const host = setup.host === "none" ? null : scn.hosts[setup.host];
    const ask = WORK.filter((w) => asGuest(setup, w)).map((w) => scn.guests[w]);
    const f = fits(host, ask);
    const once = (host ? host.price : 0) + (setup.files === "nasS" ? scn.prices.nasS.price : setup.files === "nasL" ? scn.prices.nasL.price : 0);
    const rent = monthly(rentals(scn, setup, { seats: scn.people, files: scn.files, risen: false, grown: false }));
    const h = hoursOf(managed(setup, new Set(WORK)));
    return {
      guests: ask.length
        ? `The guests ask for ${f.need.cpu} vCPUs, ${gbs(f.need.ram)} vRAM, ${gbs(f.need.disk)} vHDD. ${host ? `After its own share, the host has ${f.left.cpu} cores, ${gbs(f.left.ram)}, ${gbs(f.left.disk)}.` : "No host is chosen."}`
        : "No guests on a host.",
      money: `Bought once: ${usd(once)}. Rented: ${usd(rent)} a month now. Hours a month: ${hrs(h)}.`,
    };
  }

  function brief(scn) {
    const o = options(scn);
    const block = (key, label) => [
      `${label.toUpperCase()} (setup.${key}). ${ABOUT[key](scn)}`,
      ...o[key].map((x) => `  ${x.id}: ${x.name}. ${cap(x.cost)}.`),
    ];
    return [
      INTRO(scn), "", ...facts(scn), PLACES(scn), HOURS, "",
      ...block("files", "Shared files"), ...block("email", "Email"), ...block("accounts", "Accounts program"), ...block("web", "Website"),
      `HOST (setup.host, or "none"). ${hostNote}`,
      ...HOSTS.map((h) => `  ${h}: ${scn.hosts[h].cores} cores, ${gbs(scn.hosts[h].ram)} RAM, ${gbs(scn.hosts[h].disk)}, ${usd(scn.hosts[h].price)}.`),
      `SECOND COPY (setup.copy: true or false). ${copyNote(scn)}`,
    ].join("\n");
  }

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: INTRO(scn) }),
      el("ul", { class: "relocate-facts" }, facts(scn).map((x) => el("li", { text: x }))),
      el("p", { text: `${PLACES(scn)} ${HOURS}` }),
      el("p", { class: "run-facts", text: "The plan below is the owner's first idea: buy the middle host and run everything you can on it." }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;
    const o = options(scn);
    const guestsLine = el("p", { class: "relocate-tally" });
    const moneyLine = el("p", { class: "relocate-tally" });
    const refresh = () => { const t = tally(scn, setup); guestsLine.textContent = t.guests; moneyLine.textContent = t.money; };
    refresh();
    const job = (key, title, tag) => w.panel(title, tag, [
      w.note(ABOUT[key](scn)),
      w.table(["Option", "Cost", "Hours"], o[key].map((x) => [x.name, x.cost, x.hours])),
      w.choice(o[key].map((x) => [x.id, x.name.replace(/ \(.*\)$/, "")]), () => setup[key], (v) => { setup[key] = v; refresh(); }, title),
    ]);
    box.append(
      job("files", "Shared files", "NAS, file server, or rented"),
      job("email", "Email", "on premises, IaaS, or SaaS"),
      job("accounts", "The accounts program", "on premises or IaaS"),
      job("web", "The website", "IaaS or PaaS"),
      w.panel("Your host and the second copy", "on premises", [
        w.note(hostNote),
        w.select([["none", "No host"], ...HOSTS.map((h) => [h, hostLine(scn, h)])], () => setup.host, (v) => { setup.host = v; refresh(); }, "Host"),
        w.note(copyNote(scn)),
        w.choice([[false, "No second copy"], [true, "Pay for a second copy"]], () => setup.copy, (v) => { setup.copy = v; refresh(); }, "Second copy"),
        guestsLine, moneyLine,
      ]),
    );
  }

  const game = {
    KIND, title: "Move the Office to the Cloud, or Not", MAX_STARS, runLabel: "Run the year",
    endNote: "One star each for: no work lost all year, the bills within the budget, and the owner's hours within what the owner can give. The office and its year stay the same until you start a new game, so read the log and change the plan.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, RULES, SLIDES, draft, fits, startGuests, rentals, managed, onPrem, best, clean, ideal, worse, finish, facts, options, tally, SETUPS };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='relocate']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
