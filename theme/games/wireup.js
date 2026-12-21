// Wire Up the Office (Lecture 11). A small office has moved to new rooms, and nothing is
// connected. The student chooses the internet service, the boxes for the cupboard, and the
// cable to each room, switches it all on, reads the log of the first working day, and
// changes the setup.
//
// Use: ::: {.game kind="wireup"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. judge() takes any setup and works out which devices reach
//     the internet, which of the day's events go wrong, and what it all costs. play()
//     tells the same story as a log, and stops at the three calls for help.
//   - Every reason in the log is a rule Lecture 11 states (see RULES, in the lecture's words).
//   - A clean run exists for every game code: best() finds one by search, and the cost
//     target ("par") is that setup's cost plus a little slack.
//   - Three things show only in a run's log: how many new devices arrive, how big the
//     evening backup is, and which cable made on site has two wires crossed.
//   - People say what they noticed. The log gives causes only after the run.
//
// Money is in whole dollars, speeds in Mbps, lengths in meters, time in minutes after
// midnight. Pure logic is exported for Node tests (tests/game-wireup.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "wireup";
  const MAX_STARS = 3;

  // ---- What things cost: dollars for parts and service, hours of work for failures. ----
  // Tuning changes COST and nothing else.
  const COST = {
    months: 12,                 // the cost counts twelve months of service
    combo: 110,                 // a combined box: modem, router, firewall, 4 ports, access point
    router: 50, firewall: 70, ap: 45,
    switches: { none: 0, s5: 20, s8: 35, s8sfp: 70, s16: 80 },
    readyBase: 5, readyPerM: 0.6,   // a ready-made Ethernet cable
    reelPerM: 0.2, plugs: 1,        // cable cut from a reel, with two RJ45 plugs crimped on
    crimper: 20, tester: 30,
    fiberPerM: 1, sfpPair: 40, roomSwitch: 25, // a fiber run: two SFP modules and a small switch in the room
    slack: 10,                  // the cost target is the best setup's cost plus this
    // Hours of work lost
    hours: {
      noInternet: 8,            // per person, when nothing reaches the internet
      slowMorning: 1,           // per person, when the busiest morning is too much for the plan
      call: 2,                  // per person on the client call, when the call fails
      backup: 3,                // a backup that did not finish
      storm: 1,                 // per person, when a radio link weakens in the storm
      noPort: 8,                // a new device with no port: a day's work on a phone
      firewall: 6,              // checking the file server after uninvited traffic got in
      lift: 2,                  // per device whose cable passes the lift motor
      wrongPick: 1,             // per person still waiting after a wrong first step
    },
  };
  const PORTS = { none: 0, s5: 5, s8: 8, s8sfp: 8, s16: 16 };
  const SWITCH_NAMES = { none: "No switch", s5: "Switch, 5 ports", s8: "Switch, 8 ports", s8sfp: "Switch, 8 ports and one SFP slot", s16: "Switch, 16 ports" };
  const EDGES = {
    comboCable: "Combined box made for a cable line: modem, router, firewall, 4 ports, and an access point",
    comboDsl: "Combined box made for a DSL line: modem, router, firewall, 4 ports, and an access point",
    sep: "Separate boxes: the provider's modem, a router (one LAN port), a firewall, and an access point",
    sepNoFw: "Separate boxes: the provider's modem, a router (one LAN port), and an access point",
  };
  const COPPER_LIMIT = 100;
  const BACKUP_HOURS = 3; // head office takes in backups from 18:00 to 21:00

  // What each activity needs, from the lecture's table (slide 21).
  const ACTS = {
    web: { label: "Email and web pages", down: 2, up: 1,
      says: ["I mostly read and answer email.", "I am on the web all morning, checking orders.", "I answer email and look things up."] },
    call: { label: "Video call", down: 4, up: 4,
      says: ["Most mornings I am on a video call with a customer.", "I spend the morning on video calls with suppliers.", "I talk to clients on video calls most of the morning."] },
    hd: { label: "HD video", down: 5, up: 1,
      says: ["I watch training videos while I work.", "I play the product videos for walk-in customers."] },
    files: { label: "Large files to and from cloud folders", down: 25, up: 10,
      says: ["I fetch big drawings from our cloud folder all morning.", "I open large drawings in our cloud folder and work on them."] },
  };

  // The services: plans per kind, as rungs of a ladder (download, upload, monthly price).
  const SERVICES = {
    fiber: { name: "Fiber optic", line: "fiber optic", delay: "low", radio: false, rungs: [[300, 300, 68], [500, 500, 82], [1000, 1000, 100], [2000, 2000, 135]] },
    cable: { name: "Cable", line: "cable", delay: "low", radio: false, rungs: [[100, 10, 40], [300, 20, 52], [500, 35, 66], [1000, 50, 85]] },
    dsl: { name: "DSL", line: "DSL", delay: "medium", radio: false, rungs: [[10, 1, 25], [25, 3, 32], [50, 5, 40], [100, 10, 50]] },
    fixed: { name: "Fixed wireless (RF)", line: "fixed wireless", delay: "medium", radio: true, rungs: [[25, 5, 35], [50, 10, 45], [100, 20, 58], [200, 30, 75]] },
    satellite: { name: "Satellite", line: "satellite", delay: "high", radio: true, rungs: [[50, 5, 60], [100, 10, 80], [200, 20, 100], [300, 25, 125]] },
    cellular: { name: "Cellular (5G home)", line: "cellular", delay: "medium", radio: true, rungs: [[50, 10, 40], [100, 20, 52], [200, 30, 66], [300, 40, 85]] },
  };

  const RULES = {
    modem: "A modem changes the signal on the provider's line into the signal used inside the building. It must suit the kind of service.",
    router: "A router reads the destination IP address, and with NAT swaps each private address for the one public address.",
    switch: "A switch reads MAC addresses and sends each message only to the port of the device it is for.",
    port: "Each wired device needs a switch port of its own.",
    ap: "Wireless devices join the network through an access point, and an access point needs a switch port of its own.",
    firewall: "A firewall checks each message against rules and keeps uninvited traffic out. It must sit on the way out, so nothing reaches the internet around it.",
    length: `A copper Ethernet run has a length limit of about ${COPPER_LIMIT} meters. Fiber runs much farther.`,
    emi: "Copper cable picks up electromagnetic interference (EMI) from motors and power lines. Fiber carries light, so EMI does not affect it.",
    tester: "A cable tester sends a signal down each wire and shows which ones arrive, so it finds two wires that are crossed. Test a cable you made before you rely on it.",
    sfp: "A fiber cable plugs into an SFP module, and the module needs an SFP slot on the switch.",
    down: "Add up what everyone needs at the busiest moment. The plan's download speed must cover it.",
    up: "Upload matters when you send: video calls, backups, and large files.",
    delay: "Delay matters for video calls and games.",
    radio: "A radio link (fixed wireless, satellite, or cellular) can weaken in heavy rain. A wired service does not.",
    time: "Time = size ÷ speed. 1 GB is 8,000 megabits.",
    lights: "Each light answers one question. Power: is the box on? Internet: is the provider's line working? Wi-Fi: is the access point on? A port light: is a cable connected? A blink means data is moving.",
    split: "One person affected points at that device and its cable. Everyone affected points at the boxes and the provider's line.",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Kai", "Lia", "Moe", "Nia", "Omar", "Pia", "Sam", "Tess"];
  const ROOMS = { front: "Front office", back: "Back office", far: "Workshop" };

  const money = (n) => `$${n.toLocaleString("en-US", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const num = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  const hrs = (n) => `${num(n)} ${n === 1 ? "hour" : "hours"}`;
  const gap = (a, b) => a >= b * 1.2 || a * 1.2 <= b; // two amounts differ by at least 20%

  // ---- Making a scenario ----

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    let n = 0;
    const person = (room, kind) => ({ name: names[n++], room, kind });

    // The floor plan. Every code has a far room, the lift motor, or both.
    const far = r.chance(0.5);
    const lift = far ? r.chance(0.55) : true;
    const liftRoom = lift ? (far ? r.pick(["back", "far"]) : r.pick(["back", "back", "far"])) : null;
    const routesFor = (id) => {
      if (id === "front") return [{ id: "a", m: r.int(8, 22), lift: false }];
      const isFar = id === "far" && far;
      if (liftRoom === id) {
        return isFar
          ? [{ id: "a", m: r.int(78, 94), lift: true }, { id: "b", m: r.int(112, 135), lift: false }]
          : [{ id: "a", m: r.int(28, 45), lift: true }, { id: "b", m: r.int(58, 88), lift: false }];
      }
      return isFar ? [{ id: "a", m: r.int(112, 140), lift: false }] : [{ id: "a", m: r.int(id === "back" ? 30 : 40, id === "back" ? 60 : 75), lift: false }];
    };
    const people = [
      ...Array.from({ length: r.int(2, 3) }, () => person("front", "desk")),
      person("back", "desk"),
      ...Array.from({ length: r.int(1, 2) }, () => person("far", "desk")),
    ];
    const laptops = r.int(1, 2);
    for (let i = 0; i < laptops; i++) people.push(person(r.pick(["front", "back"]), "laptop"));
    const phones = r.int(2, 4);

    // Wired devices: each desk, the printer in the back office, the file server in the cupboard.
    const devices = [];
    people.forEach((p, i) => { if (p.kind === "desk") devices.push({ id: `d${i}`, label: `${p.name}'s desk`, room: p.room, person: i }); });
    devices.push({ id: "printer", label: "the printer", room: "back", person: null });
    devices.push({ id: "server", label: "the file server", room: "cupboard", person: null });
    const rooms = ["front", "back", "far"].map((id) => ({ id, name: ROOMS[id], routes: routesFor(id), devices: devices.filter((d) => d.room === id).map((d) => d.id) }));

    // What people do at the busiest moment, in their own words.
    const acts = people.map(() => r.pick(["web", "web", "call", "call", "hd", "files"]));
    if (acts.filter((a) => a === "call").length < 2) { acts[0] = "call"; acts[people.length - 1] = "call"; }
    if (acts.filter((a) => a === "call").length > 4) return null;
    people.forEach((p, i) => { p.act = acts[i]; p.says = r.pick(ACTS[acts[i]].says); });
    const callers = people.map((p, i) => i).filter((i) => people[i].act === "call");
    const need = {
      down: people.reduce((s, p) => s + ACTS[p.act].down, 0),
      callUp: callers.length * ACTS.call.up,
    };
    const backup = { gb: r.int(6, 30) };
    backup.up = Math.round((backup.gb * 8000) / (BACKUP_HOURS * 3600) * 10) / 10;

    // The services that reach the address: two to four kinds, two plans each. One of them
    // is cable or DSL, so the combined box is always a choice.
    const kinds = r.shuffle(["fiber", "cable", "dsl", "fixed", "satellite", "cellular"]).slice(0, r.int(2, 4));
    if (!kinds.includes("cable") && !kinds.includes("dsl")) kinds[0] = r.pick(["cable", "dsl"]);
    const plans = [];
    kinds.forEach((k) => {
      const s = SERVICES[k];
      const at = r.shuffle([0, 1, 2, 3]).slice(0, 2).sort();
      at.forEach((i) => {
        const [down, up, price] = s.rungs[i];
        plans.push({ id: `${k}${i}`, kind: k, name: `${s.name} ${down}`, down, up, delay: s.delay, radio: s.radio, price: price + r.int(-2, 2) });
      });
    });
    plans.sort((a, b) => a.price - b.price || a.down - b.down);

    // Keep a gap: no plan within 20% of a need, and no two prices within 20% of each other
    // inside one service.
    if (!plans.every((p) => gap(p.down, need.down) && gap(p.up, need.callUp) && gap(p.up, backup.up))) return null;
    if (!gap(need.callUp, backup.up)) return null;
    const good = plans.filter((p) => serviceOk(p, need, backup));
    if (!good.length) return null;
    // The cheapest plan never works, and the cheapest plan that is fast enough to download
    // fails something else: upload, delay, or the weather.
    if (serviceOk(plans[0], need, backup)) return null;
    const fastEnough = plans.filter((p) => p.down >= need.down);
    if (fastEnough.length && serviceOk(fastEnough[0], need, backup) && attempt < 400) return null;
    // Most days, the dearest and the fastest plans are more than the office needs, and the
    // cheapest plan good enough for the morning and the calls is too slow to send the backup.
    const fastest = plans.reduce((a, b) => (b.down > a.down || (b.down === a.down && b.price < a.price) ? b : a));
    if (attempt < 400 && (plans[plans.length - 1].price < good[0].price * 1.2 || good[0] === fastest)) return null;
    const tight = Play.rng(KIND, code, "backup").chance(0.7); // (drawn once for the code, not for each draft)
    const forDay = plans.find((p) => p.down >= need.down && p.up >= need.callUp && p.delay !== "high" && !p.radio);
    if (attempt < 400 && tight && forDay === good[0]) return null;

    // The month's surprises, drawn now: new devices, which crimped cable is bad, the calls for help.
    const arrivals = r.chance(0.5) ? 2 : 1;
    const newcomer = names[n++];
    const roomDesks = devices.filter((d) => d.room !== "cupboard");
    const crossed = r.pick(roomDesks).id;
    const front = devices.find((d) => d.room === "front");
    const other = people.findIndex((p, i) => i !== front.person && p.room !== "front");
    const slots = r.shuffle([9 * 60 + 40, 11 * 60 + 40, 13 * 60 + 30, 16 * 60 + 10]).slice(0, 3).sort((a, b) => a - b);
    const incidents = r.shuffle(["knock", "power", "outage"]).map((type, i) => ({ type, time: slots[i] }));
    const times = { arrive1: r.int(10 * 60, 10 * 60 + 50), arrive2: r.int(12 * 60 + 40, 13 * 60 + 20), call: r.pick([11 * 60, 11 * 60 + 15]), traffic: r.int(12 * 60, 12 * 60 + 30), storm: r.int(14 * 60, 14 * 60 + 40), lift: 15 * 60 };

    return {
      code: Play.normalizeCode(code), people, devices, rooms, phones, plans, need, backup, callers,
      arrivals, newcomer, crossed, caller: front.person, other: other < 0 ? 1 : other, incidents, times, liftRoom, far,
    };
  }

  function serviceOk(p, need, backup) {
    return p.down >= need.down && p.up >= need.callUp && p.up >= backup.up && p.delay !== "high" && !p.radio;
  }

  // The setup the student first sees: the cheapest plan the combined box suits, the
  // combined box alone, and cable cut from the reel on the shortest way to each room.
  function firstSetup(scn) {
    const plan = scn.plans.find((p) => p.kind === "cable" || p.kind === "dsl");
    return {
      plan: plan.id,
      edge: plan.kind === "cable" ? "comboCable" : "comboDsl",
      sw: "none",
      rooms: Object.fromEntries(scn.rooms.map((room) => [room.id, { route: shortest(room).id, kind: "crimp" }])),
      tester: false,
    };
  }
  const shortest = (room) => room.routes.reduce((a, b) => (b.m < a.m ? b : a));

  // ---- The judge: what a setup does, without the story ----

  const cableCost = (kind, m) => (kind === "ready" ? Math.round(COST.readyBase + COST.readyPerM * m) : Math.round(COST.reelPerM * m + COST.plugs));

  function costs(scn, setup) {
    const plan = scn.plans.find((p) => p.id === setup.plan);
    const service = plan.price * COST.months;
    const boxes = (setup.edge.startsWith("combo") ? COST.combo : COST.router + COST.ap + (setup.edge === "sep" ? COST.firewall : 0)) + COST.switches[setup.sw];
    let cables = 0, crimped = 0;
    scn.rooms.forEach((room) => {
      const choice = setup.rooms[room.id];
      const route = room.routes.find((x) => x.id === choice.route);
      if (choice.kind === "fiber") cables += Math.round(COST.sfpPair + COST.roomSwitch + COST.fiberPerM * route.m);
      else {
        cables += room.devices.length * cableCost(choice.kind, route.m);
        if (choice.kind === "crimp") crimped += room.devices.length;
      }
    });
    const tools = (crimped ? COST.crimper : 0) + (setup.tester ? COST.tester : 0);
    return { service, boxes, cables, tools, crimped, total: service + boxes + cables + tools };
  }

  // Which devices reach the internet at switch-on, and why not.
  function wiring(scn, setup) {
    const plan = scn.plans.find((p) => p.id === setup.plan);
    const combo = setup.edge.startsWith("combo");
    const modemOk = !combo || (setup.edge === "comboCable" ? plan.kind === "cable" : plan.kind === "dsl");
    let ports = combo ? (setup.sw === "none" ? 4 : 4 + PORTS[setup.sw] - 2) : (setup.sw === "none" ? 1 : PORTS[setup.sw] - 1);
    let sfp = setup.sw === "s8sfp" ? 1 : 0;
    const status = {};
    const portOf = {};
    let used = 0;
    const take = () => { if (used < ports) { used += 1; return used; } return 0; };
    // Ports go first to the front office, then the server, then the access point, then the far rooms.
    const route = (room) => room.routes.find((x) => x.id === setup.rooms[room.id].route);
    const order = [scn.rooms[0], "server", "ap", scn.rooms[1], scn.rooms[2]];
    let wifi = combo ? "ok" : null;
    const fiberRooms = {};
    order.forEach((item) => {
      if (item === "server") { const p = take(); status.server = p ? "ok" : "noport"; portOf.server = p; return; }
      if (item === "ap") { if (!combo) { const p = take(); wifi = p ? "ok" : "noport"; } return; }
      const room = item, choice = setup.rooms[room.id], rt = route(room);
      if (choice.kind === "fiber") {
        const ok = sfp > 0; if (ok) sfp -= 1;
        fiberRooms[room.id] = ok;
        room.devices.forEach((id) => { status[id] = ok ? "ok" : "nosfp"; });
        return;
      }
      room.devices.forEach((id) => {
        const p = take(); portOf[id] = p;
        if (!p) status[id] = "noport";
        else if (rt.m > COPPER_LIMIT) status[id] = "long";
        else if (choice.kind === "crimp" && id === scn.crossed && !setup.tester) status[id] = "crossed";
        else status[id] = "ok";
      });
    });
    const free = ports - used;
    const liftHit = scn.rooms.filter((room) => setup.rooms[room.id].kind !== "fiber" && route(room).lift)
      .map((room) => ({ room, devices: room.devices.filter((id) => status[id] === "ok") }));
    const fixedCrossed = setup.tester && scn.rooms.some((room) => setup.rooms[room.id].kind === "crimp" && room.devices.includes(scn.crossed) && status[scn.crossed] === "ok");
    return { plan, combo, modemOk, ports, free, status, portOf, wifi, fiberRooms, liftHit, fixedCrossed, firewall: setup.edge !== "sepNoFw" };
  }

  // Everything except the calls for help: offline devices, hours lost, and the cost.
  function judge(scn, setup) {
    const w = wiring(scn, setup);
    const c = costs(scn, setup);
    const offline = [];
    const lost = [];
    const staff = scn.people.length;
    if (!w.modemOk) {
      scn.devices.forEach((d) => offline.push(d.label));
      offline.push("the phones and laptops");
      lost.push(["no internet all day", COST.hours.noInternet * staff]);
      return { w, c, offline, lost };
    }
    scn.devices.forEach((d) => { if (w.status[d.id] !== "ok") offline.push(d.label); });
    if (w.wifi !== "ok") offline.push("the phones and laptops");
    const p = w.plan;
    if (p.down < scn.need.down) lost.push(["a slow busiest morning", COST.hours.slowMorning * staff]);
    if (p.up < scn.need.callUp || p.delay === "high") lost.push(["the client call", COST.hours.call * scn.callers.length]);
    if (p.radio) lost.push(["the storm", COST.hours.storm * staff]);
    if (!w.firewall) lost.push(["uninvited traffic", COST.hours.firewall]);
    for (let i = 0; i < scn.arrivals; i++) if (i >= w.free) lost.push([i === 0 ? "the new hire's desk" : "the second printer", COST.hours.noPort]);
    w.liftHit.forEach((x) => { if (x.devices.length) lost.push([`the lift and the ${x.room.name.toLowerCase()} cables`, COST.hours.lift * x.devices.length]); });
    if (p.up < scn.backup.up) lost.push(["the backup", COST.hours.backup]);
    return { w, c, offline, lost };
  }

  // ---- One run ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const { w, c, offline, lost } = judge(scn, setup);
    const totals = { offline: offline.slice(), lost: lost.map(([what, h]) => `${what} (${hrs(h)})`), hours: lost.reduce((s, x) => s + x[1], 0), cost: c.total };
    const say = (time, text, kind) => log.push({ time: Math.max(time, log.length ? log[log.length - 1].time : 0), text, kind: kind || "info" });
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const name = (i) => scn.people[i].name;
    const plan = w.plan;
    const svc = SERVICES[plan.kind];
    const edgeBox = w.combo ? "combined box" : "router";
    const inetBox = w.combo ? "combined box" : "modem";
    const wifiBox = w.combo ? "combined box" : "access point";
    const label = (id) => scn.devices.find((d) => d.id === id).label;
    const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
    const events = [];
    const at = (time, run) => events.push({ time, run, order: events.length });

    // 7:30. Switch it on, and walk the path box by box.
    at(7 * 60 + 30, (time) => {
      say(time, `You switch everything on. Parts: ${money(c.boxes + c.cables + c.tools)}. Service: ${money(plan.price)} a month, ${money(c.service)} for twelve months.`);
      if (w.fixedCrossed) say(time, `You test the ${c.crimped} cables you made. The tester shows two wires crossed in the cable for ${label(scn.crossed)}. You cut off that plug and crimp a new one. Now every cable passes. ${RULES.tester}`, "ok");
      else if (setup.tester) say(time, `You test the ${c.crimped} cables you made. Every one passes.`, "ok");
      if (!w.modemOk) {
        const madeFor = setup.edge === "comboCable" ? "a cable line" : "a DSL line";
        say(time, `The combined box cannot change the signal on this line. It was made for ${madeFor}, and the office has ${svc.line} service. Its Internet light stays off. ${RULES.modem}`, "bad");
        say(time, "No device in the office can reach the internet. Everyone goes home at 9:00.", "bad");
        return;
      }
      say(time, `The ${w.combo ? "combined box" : "provider's modem"} changes the signal on the ${svc.line} line. Its Internet light is on.`, "ok");
      say(time, `The router reads each message's destination IP address and swaps the private address for the office's one public address. ${!w.firewall ? "Nothing sits between the router and the modem to check the traffic." : w.combo ? "The firewall in the combined box checks the traffic on the way in and out." : "The firewall sits between the router and the modem."}`, "ok");
      if (setup.sw !== "none" && w.status.printer === "ok") say(time, `The switch reads the printer's MAC address and sends the message to the printer's port only.`, "ok");
      // The faults, one line each.
      scn.rooms.forEach((room) => {
        const choice = setup.rooms[room.id];
        const rt = room.routes.find((x) => x.id === choice.route);
        if (choice.kind === "fiber") {
          if (w.fiberRooms[room.id]) say(time, `The fiber to the ${room.name.toLowerCase()} plugs into the SFP slot. ${cap(list(room.devices.map(label)))} ${room.devices.length > 1 ? "are" : "is"} online through the small switch there.`, "ok");
          else say(time, `The fiber to the ${room.name.toLowerCase()} has no SFP slot to plug into, so ${list(room.devices.map(label))} cannot reach the network. ${RULES.sfp}`, "bad");
          return;
        }
        room.devices.forEach((id) => {
          const s = w.status[id];
          if (s === "noport") say(time, `${cap(label(id))} has a cable and no port to put it in. Every port in the cupboard has a cable in it. ${RULES.port}`, "bad");
          if (s === "long") say(time, `The port light for ${label(id)} is off. Data is not moving on that cable. The cable runs ${rt.m} meters. ${RULES.length}`, "bad");
          if (s === "crossed") say(time, `The port light for ${label(id)} is off. Data is not moving on that cable. You made it from the reel, and two of its wires are crossed. ${RULES.tester}`, "bad");
        });
      });
      if (w.status.server !== "ok") say(time, `The file server has a cable and no port to put it in. ${RULES.port}`, "bad");
      if (w.wifi === "ok") say(time + 30, `The phones and laptops join the access point${w.combo ? " in the combined box" : ""}.`, "ok");
      else say(time + 30, `The access point has no port to plug into, so the phones and laptops find no access point to join. ${RULES.ap}`, "bad");
      const online = scn.devices.filter((d) => w.status[d.id] === "ok").length;
      say(time + 30, `${online} of ${scn.devices.length} wired devices reach the internet. ${w.free} ${w.free === 1 ? "port is" : "ports are"} still free in the cupboard.`, online === scn.devices.length ? "ok" : "bad");
    });

    if (w.modemOk) {
      // 9:00. The busiest morning.
      at(9 * 60, (time) => {
        if (plan.down >= scn.need.down) say(time, `The busiest morning: everyone works at once. Together they need about ${scn.need.down} Mbps, and the plan brings ${plan.down} Mbps down. Pages and videos load at once.`, "ok");
        else say(time, `The busiest morning: everyone works at once. Pages load slowly, and videos stop to load. Together they need about ${scn.need.down} Mbps, and the plan brings ${plan.down} Mbps down. ${scn.people.length} people lost about ${hrs(COST.hours.slowMorning)} each. ${RULES.down}`, "bad");
      });

      // New devices arrive.
      for (let i = 0; i < scn.arrivals; i++) {
        at(i === 0 ? scn.times.arrive1 : scn.times.arrive2, (time) => {
          const who = i === 0 ? `${scn.newcomer}, a new hire, arrives with a desktop` : "A second printer is delivered";
          if (i < w.free) say(time, `${who}. The short cable from the cupboard goes into a free port, and it works.`, "ok");
          else say(time, i === 0
            ? `${who}. The cable reaches the cupboard, but every port already has a cable in it. ${scn.newcomer} works the day on a phone. ${RULES.port}`
            : `${who}. Every port in the cupboard already has a cable in it, so it waits in its box. ${RULES.port}`, "bad");
        });
      }

      // The client call.
      at(scn.times.call, (time) => {
        const who = list(scn.callers.map(name));
        const n = scn.callers.length;
        if (plan.delay === "high") say(time, `${who} join a video call with a client. Voices arrive late, and people talk over each other. The plan's delay class is high. ${RULES.delay}`, "bad");
        else if (plan.up < scn.need.callUp) say(time, `${who} join a video call with a client. The picture freezes for the client. ${n} calls send about ${scn.need.callUp} Mbps up together, and the plan sends ${plan.up} Mbps up. ${RULES.up}`, "bad");
        else say(time, `${who} join a video call with a client. ${n} calls send about ${scn.need.callUp} Mbps up together, and the plan sends ${plan.up} Mbps. The call goes well.`, "ok");
      });

      at(scn.times.traffic, (time) => {
        if (w.firewall) say(time, "Uninvited traffic arrives from the internet. The firewall checks it against its rules and keeps it out.", "ok");
        else say(time, `Uninvited traffic arrives from the internet. Nothing on the path checks traffic coming in, and it reaches the file server. You spend the afternoon checking the server. ${RULES.firewall}`, "bad");
      });

      at(scn.times.storm, (time) => {
        if (plan.radio) say(time, `A storm passes over. The ${svc.line} link weakens, and pages stop loading for about an hour. ${RULES.radio}`, "bad");
        else say(time, `A storm passes over. The ${svc.line} service is a wired line, and nothing changes.`, "ok");
      });

      if (scn.liftRoom) {
        at(scn.times.lift, (time) => {
          const hit = w.liftHit.filter((x) => x.devices.length);
          if (!hit.length) {
            say(time, w.liftHit.length ? "The lift runs all afternoon. The copper cable past its motor goes to desks that are not online, so nothing more changes." : "The lift runs all afternoon. No copper cable passes its motor, and nothing changes.", w.liftHit.length ? "info" : "ok");
            return;
          }
          hit.forEach((x) => say(time, `The lift runs all afternoon. ${cap(list(x.devices.map(label)))} ${x.devices.length > 1 ? "lose" : "loses"} the connection again and again. The cable to the ${x.room.name.toLowerCase()} runs past the lift motor. ${RULES.emi}`, "bad"));
        });
      }

      // The calls for help: the student reads the lights and picks a first step.
      scn.incidents.forEach((inc) => at(inc.time, (time) => incident(inc, time)));

      at(18 * 60, (time) => {
        const b = scn.backup;
        const hours = (b.gb * 8000) / plan.up / 3600;
        const text = `The weekly backup, ${b.gb} GB, starts sending to head office, which takes in backups from 18:00 to 21:00. At ${plan.up} Mbps up it needs ${num(Math.round(hours * 10) / 10)} hours.`;
        if (plan.up >= b.up) say(time, `${text} It finishes in time.`, "ok");
        else say(time, `${text} It does not finish, and the office has no backup this week. ${RULES.time} ${RULES.up}`, "bad");
      });
    }

    function incident(inc, time) {
      const caller = scn.caller;
      let who = caller;
      if (w.status[scn.devices.find((d) => d.person === caller).id] !== "ok") {
        const alt = scn.devices.find((d) => d.person !== null && w.status[d.id] === "ok");
        if (!alt && inc.type === "knock") return;
        if (alt) who = alt.person;
      }
      const other = scn.other === who ? scn.caller : scn.other;
      const portRow = (v) => [`Port light for ${name(who)}'s desk`, v];
      const onBox = w.combo && (setup.sw === "none" || (w.portOf[scn.devices.find((d) => d.person === who).id] || 0) <= 3);
      let rows, text;
      if (inc.type === "knock") {
        text = `${name(who)} says: "My computer says there is no network." ${name(other)} says: "Mine works."`;
        rows = [[`Power, ${edgeBox}`, "on"], [`Internet, ${inetBox}`, "on"], [`Wi-Fi, ${wifiBox}`, "on"], portRow("off"), ["Other port lights", "blinking"]];
      } else {
        text = `${name(who)} says: "No website will load." ${name(other)} says: "Mine will not load either. Nor will my phone."`;
        if (inc.type === "power") {
          rows = w.combo
            ? [[`Power, ${edgeBox}`, "off"], [`Internet, ${inetBox}`, "off"], [`Wi-Fi, ${wifiBox}`, "off"], portRow(onBox ? "off" : "on, not blinking"), ["Other port lights", setup.sw === "none" ? "off" : "off on the combined box; on, not blinking, on the switch"]]
            : [[`Power, ${edgeBox}`, "off"], [`Internet, ${inetBox}`, "on"], [`Wi-Fi, ${wifiBox}`, "on"], portRow("blinking"), ["Other port lights", "blinking"]];
        } else {
          rows = [[`Power, ${edgeBox}`, "on"], [`Internet, ${inetBox}`, "off"], [`Wi-Fi, ${wifiBox}`, "on"], portRow("blinking"), ["Other port lights", "blinking"]];
        }
      }
      const ideal = { knock: "reseat", power: "power", outage: "outage" }[inc.type];
      const pick = ask({
        title: `${Run.clock(time)}. A call for help`,
        text: `${text} You look at the lights.`,
        table: { columns: ["Light", "Now"], rows },
        options: [
          { id: "reseat", label: `Push ${name(who)}'s cable back in at both ends` },
          { id: "power", label: "Check that every box in the cupboard is plugged in" },
          { id: "outage", label: "Open the provider's outage page on a phone, over cellular" },
          { id: "restart", label: `Restart the ${edgeBox} and wait for it` },
        ],
        ideal,
      });
      const affected = inc.type === "knock" ? 1 : scn.people.length;
      const fixed = {
        knock: `The cable to ${name(who)}'s desk had been pulled half out. You push it in, and its port light comes on and blinks.`,
        power: `The ${edgeBox}'s plug had been knocked out of the power strip. You push it in, and its lights come back.`,
        outage: "The outage page lists your area. The provider's line was down, and nothing in the office was wrong. You tell everyone, and the line is back within the hour.",
      }[inc.type];
      if (pick === ideal) { say(time, fixed, "ok"); return; }
      const h = COST.hours.wrongPick * affected;
      totals.lost.push(`a wrong first step at ${Run.clock(time)} (${hrs(h)})`);
      totals.hours += h;
      const tried = {
        reseat: `You push ${name(who)}'s cable in at both ends. Nothing changes.`,
        power: "Every box in the cupboard is plugged in and on. Nothing changes.",
        outage: "The outage page says the provider's line is working in your area.",
        restart: inc.type === "power" ? `The ${edgeBox} has no power, so it does not restart.` : `You restart the ${edgeBox} and wait. Nothing changes.`,
      }[pick];
      say(time, `${tried} ${affected === 1 ? `${name(who)} waits` : "Everyone waits"} about ${hrs(COST.hours.wrongPick)} more. Then you find it: ${fixed.charAt(0).toLowerCase()}${fixed.slice(1)} ${RULES.lights} ${RULES.split}`, "bad");
    }

    if (w.modemOk) at(17 * 60 + 30, (time) => say(time, "The office closes for the day.", "info"));

    events.sort((x, y) => x.time - y.time || x.order - y.order);
    try {
      events.forEach((e) => e.run(e.time));
    } catch (stop) {
      if (!(stop instanceof Stop)) throw stop;
      return { log, pending: stop.pending, done: false, totals: null };
    }
    return { log, pending: null, done: true, totals };
  }

  // ---- The judge's verdicts ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Compare two runs: devices offline first, then hours lost, then cost.
  const worse = (a, b) => a.offline.length - b.offline.length || a.hours - b.hours || a.cost - b.cost;
  const clean = (scn, totals) => totals.offline.length === 0 && totals.hours === 0 && totals.cost <= scn.par;
  const working = (totals) => totals.offline.length === 0 && totals.hours === 0;
  const stars = (scn, totals) => (totals.offline.length === 0 ? 1 : 0) + (totals.hours === 0 ? 1 : 0) + (working(totals) && totals.cost <= scn.par ? 1 : 0);

  // Every setup choice, for the search and the tests.
  const EDGE_IDS = Object.keys(EDGES);
  const SWITCH_IDS = Object.keys(PORTS);
  const KINDS = ["ready", "crimp", "fiber"];

  function roomChoices(scn) {
    // Every way to cable the three rooms.
    let out = [{}];
    scn.rooms.forEach((room) => {
      const next = [];
      out.forEach((partial) => room.routes.forEach((rt) => KINDS.forEach((kind) => next.push({ ...partial, [room.id]: { route: rt.id, kind } }))));
      out = next;
    });
    return out;
  }

  // The best run, by search. Plans that fail the day are never best, so only the plans
  // that pass every service event are tried; for each, every box, switch, cabling, and
  // tester choice is scored with judge(), and the winner is played in full.
  function best(scn) {
    const plans = scn.plans.filter((p) => serviceOk(p, scn.need, scn.backup));
    const cabling = roomChoices(scn);
    let top = null, topKey = null;
    plans.forEach((p) => EDGE_IDS.forEach((edge) => SWITCH_IDS.forEach((sw) => cabling.forEach((rooms) => [false, true].forEach((tester) => {
      const setup = { plan: p.id, edge, sw, rooms, tester };
      const j = judge(scn, setup);
      const key = [j.offline.length, j.lost.reduce((s, x) => s + x[1], 0), j.c.total];
      if (!topKey || (key[0] - topKey[0] || key[1] - topKey[1] || key[2] - topKey[2]) < 0) { top = setup; topKey = key; }
    })))));
    return { setup: top, totals: finish(scn, top) };
  }

  // The scenario for a game code: the first draft whose best run works with nothing lost.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      if (!scn) continue;
      scn.par = Infinity;
      const top = best(scn);
      if (!working(top.totals)) continue;
      // The dearest plan, with everything else right, never works out cheap enough.
      const dear = finish(scn, { ...top.setup, plan: scn.plans[scn.plans.length - 1].id });
      if (attempt < 400 && working(dear) && dear.cost <= top.totals.cost + COST.slack) continue;
      scn.bestCost = top.totals.cost;
      scn.par = top.totals.cost + COST.slack;
      return scn;
    }
  }

  function summary(scn, totals) {
    return [
      { label: "Online at switch-on", value: totals.offline.length ? `not online: ${list(totals.offline)}` : "every device", ok: totals.offline.length === 0 },
      { label: "Hours of work lost", value: totals.hours ? `${num(totals.hours)}: ${totals.lost.join("; ")}` : "none", ok: totals.hours === 0 },
      { label: "Cost, parts and twelve months of service", value: money(totals.cost), ok: working(totals) && totals.cost <= scn.par,
        note: totals.cost <= scn.par && !working(totals) ? `(within the target of ${money(scn.par)}, but the star needs everything working)` : `(a careful setup here: ${money(scn.par)} or less)` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, an office that works" : `${n} of ${MAX_STARS} stars`);

  // ---- The setting and the setup as plain text, for tools/play_run.js ----

  const delayWord = (p) => p.delay;
  const planLine = (p) => `${p.name}: ${p.down} Mbps down, ${p.up} Mbps up, delay ${delayWord(p)}, ${p.radio ? "radio link" : "wired line"}, ${money(p.price)} a month`;
  const routeLine = (rt) => `${rt.m} m${rt.lift ? ", past the lift motor" : ""}`;
  const roomLine = (scn, room) => {
    const things = room.devices.map((id) => scn.devices.find((d) => d.id === id).label);
    return `${room.name}: wired: ${list(things)}. Routes from the cupboard: ${room.routes.map((rt) => `${rt.id}) ${routeLine(rt)}`).join("; ")}`;
  };
  const shelf = () => [
    `${EDGES.comboCable}: ${money(COST.combo)}`,
    `${EDGES.comboDsl}: ${money(COST.combo)}`,
    `${EDGES.sep}: ${money(COST.router + COST.firewall + COST.ap)} (router ${money(COST.router)}, firewall ${money(COST.firewall)}, access point ${money(COST.ap)}; the modem comes with the plan)`,
    `${EDGES.sepNoFw}: ${money(COST.router + COST.ap)}`,
  ];
  const cableNote = () => `Ready-made Ethernet cable: ${money(COST.readyBase)} plus ${money(COST.readyPerM)} a meter, one per device. Cable from the reel with RJ45 plugs crimped on: ${money(COST.reelPerM)} a meter plus ${money(COST.plugs)} for the plugs, one per device, and the crimper (${money(COST.crimper)}) once. Fiber: one run to the room, two SFP modules, and a small switch in the room with 4 ports: ${money(COST.sfpPair + COST.roomSwitch)} plus ${money(COST.fiberPerM)} a meter. The cable tester costs ${money(COST.tester)} and tests every cable you make.`;
  const portNote = "The file server sits in the cupboard and needs a port too. A switch joins the combined box or the router with one of its ports, and the box or router gives one of its own.";
  const intro = (scn) => `The office has moved to new rooms, and nothing is connected. The owner asked you to get it online. Choose the internet service, the boxes for the server cupboard, and the cable to each room. Then switch it on and run the first working day. A setup that works costs ${money(scn.par)} or less for the parts and twelve months of service.`;

  function brief(scn) {
    return [
      intro(scn),
      "", `PEOPLE. ${scn.people.length} people, ${scn.phones} work phones on Wi-Fi. What each says about the busiest part of the morning:`,
      ...scn.people.map((p) => `  ${p.name} (${ROOMS[p.room].toLowerCase()}, ${p.kind === "desk" ? "a desktop on a cable" : "a laptop on Wi-Fi"}): "${p.says}"`),
      "  What each activity needs (the lecture's table): " + Object.values(ACTS).map((a) => `${a.label} ${a.down} down and ${a.up} up`).join("; ") + " (Mbps).",
      "", "THE SERVICE (setup.plan: one id). What reaches this address:",
      ...scn.plans.map((p) => `  ${p.id}: ${planLine(p)}`),
      "", `THE BOXES (setup.edge: one id; setup.sw: one id). ${portNote}`,
      ...EDGE_IDS.map((id, i) => `  ${id}: ${shelf()[i]}`),
      ...SWITCH_IDS.map((id) => `  ${id}: ${SWITCH_NAMES[id]}, ${money(COST.switches[id])}`),
      "", `THE CABLES (setup.rooms: for each room { route: a route id, kind: "ready", "crimp", or "fiber" }; setup.tester: true or false). ${cableNote()}`,
      ...scn.rooms.map((room) => `  ${room.id}: ${roomLine(scn, room)}`),
    ].join("\n");
  }

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: intro(scn) }),
      el("p", { class: "run-facts", text: `The setup below is the owner's first idea: the cheapest plan the combined box suits, the combined box alone, and cable from the reel on the shortest way to each room.` }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;
    const totalLine = el("p", { class: "wireup-total" });
    const portLine = el("p", { class: "wireup-total" });
    const show = () => {
      const c = costs(scn, setup);
      totalLine.textContent = `Parts ${money(c.boxes + c.cables + c.tools)} + service ${money(c.service)} = ${money(c.total)}. The target is ${money(scn.par)}.`;
      const combo = setup.edge.startsWith("combo");
      const ports = combo ? (setup.sw === "none" ? 4 : 4 + PORTS[setup.sw] - 2) : (setup.sw === "none" ? 1 : PORTS[setup.sw] - 1);
      portLine.textContent = `Ports for cables in the cupboard: ${ports}.${combo ? "" : " The access point takes one of them."}`;
    };
    show();
    const set = (f) => (v) => { f(v); show(); };

    box.append(
      w.panel("The people", "what they need", [
        w.note(`${scn.phones} work phones join on Wi-Fi. What each person says about the busiest part of the morning:`),
        w.table(["Person", "Where", "Says"], scn.people.map((p) => [p.name, `${ROOMS[p.room]}, ${p.kind === "desk" ? "desktop on a cable" : "laptop on Wi-Fi"}`, `"${p.says}"`])),
        w.note("What each activity needs, in Mbps (the lecture's table):"),
        w.table(["Activity", "Down", "Up"], Object.values(ACTS).map((a) => [a.label, String(a.down), String(a.up)]))]),
      w.panel("The internet service", "the last mile", [
        w.note("What reaches this address. The provider's modem comes with every plan."),
        w.table(["Plan", "Down", "Up", "Delay", "Link", "A month"], scn.plans.map((p) => [p.name, `${p.down} Mbps`, `${p.up} Mbps`, p.delay, p.radio ? "radio" : "wired", money(p.price)])),
        el("label", { class: "wireup-field" }, [el("span", { text: "Plan: " }), w.select(scn.plans.map((p) => [p.id, `${p.name}, ${money(p.price)} a month`]), () => setup.plan, set((v) => { setup.plan = v; }), "Internet plan")])]),
      w.panel("The boxes in the cupboard", "network devices", [
        w.note(portNote),
        el("label", { class: "wireup-field" }, [el("span", { text: "At the edge: " }), w.select(EDGE_IDS.map((id, i) => [id, shelf()[i]]), () => setup.edge, set((v) => { setup.edge = v; }), "Boxes at the edge")]),
        el("label", { class: "wireup-field" }, [el("span", { text: "Switch: " }), w.select(SWITCH_IDS.map((id) => [id, `${SWITCH_NAMES[id]}, ${money(COST.switches[id])}`]), () => setup.sw, set((v) => { setup.sw = v; }), "Switch")]),
        portLine]),
      w.panel("The cables", "cables and tools", [
        w.note(cableNote()),
        w.rows(scn.rooms.map((room) => ({
          text: [`${room.name}.`, `Wired: ${list(room.devices.map((id) => scn.devices.find((d) => d.id === id).label))}.`],
          control: el("span", { class: "wireup-pair" }, [
            w.select(room.routes.map((rt) => [rt.id, `Route ${rt.id.toUpperCase()}: ${routeLine(rt)}`]), () => setup.rooms[room.id].route, set((v) => { setup.rooms[room.id].route = v; }), `Route to the ${room.name}`),
            w.select([["ready", "Ready-made cable"], ["crimp", "Cable from the reel"], ["fiber", "Fiber"]], () => setup.rooms[room.id].kind, set((v) => { setup.rooms[room.id].kind = v; }), `Cable to the ${room.name}`)]),
        }))),
        w.choice([[false, "No cable tester"], [true, `Test the cables I make (${money(COST.tester)})`]], () => setup.tester, set((v) => { setup.tester = v; }), "Cable tester"),
        totalLine]),
    );
  }

  const game = {
    KIND, title: "Wire Up the Office", MAX_STARS, runLabel: "Switch it on: run the first day",
    endNote: "One star each for: every device online at switch-on, no hours of work lost, and a working setup within the cost target. The office stays the same until you start a new game, so read the log and change the setup.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, ACTS, SERVICES, RULES, EDGES, PORTS, COPPER_LIMIT, draft, serviceOk, costs, wiring, judge, roomChoices, best, clean, ideal, worse, finish, working };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='wireup']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
