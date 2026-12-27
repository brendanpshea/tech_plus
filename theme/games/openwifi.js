// Open the Office's Wi-Fi (Lecture 13). The owner has rented a small office with a front
// room and a back room, and bought a wireless router. The student sets it up before the
// office opens (where the access point goes, one part from the shelf, the router's page,
// the security mode, the guest network), runs the first day, reads the log, and sets it
// up again.
//
// Use: ::: {.game kind="openwifi"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. play() takes any setup and any answers and computes three
//     totals: what was exposed to someone outside, the work lost, and the money spent.
//   - Every reason in the log is a rule a Lecture 13 slide states (RULES, with its slides).
//     The radio model is the course's own simple rule, stated on the first screen and
//     marked as not real radio physics.
//   - A clean day exists for every game code: best() finds one by search.
//   - The router as it came out of the box (open, default sign-in, default name, at the
//     door where the line comes in) always exposes the office and loses work.
//   - The setup shows only what a person in the office could see: the rooms, the wall, how
//     far along a room each device is, and the microwave. Found only by running: the band
//     each device gets, which people make long video calls, who works through lunch beside
//     the microwave, which security mode the old label printer knows, that the power goes
//     off in the afternoon, and the shop next door's open network of the same make.
//   - People say what they noticed. The log gives causes only after the run.
//
// The floor plan is a grid of steps: the front room is x 0 to 6, the back room x 8 to 14,
// and the dividing wall is at x 7. y runs 0 to 4. Time is minutes after midnight.
// Pure logic is exported for Node tests (tests/game-openwifi.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "openwifi";
  const MAX_STARS = 3;

  // ---- The model's numbers. One place, so the tests, the panels, and the log agree. ----
  const COST = {
    reach: { "2.4": 16, "5": 10, "6": 6 },   // how many steps each band reaches
    cupboard: { "2.4": 2, "5": 3, "6": 4 },  // extra steps for an access point shut in a cupboard, or low on the floor
    microwave: 3,                            // a running microwave drowns out 2.4 GHz this many steps around it
    farCaller: 0.5,                          // the share of drafts with each room's caller at its far end
    labelsByMicrowave: 0.45,                 // the share of drafts with the label printer beside the microwave
    apPrice: [70, 80, 90],                   // a second access point, one of these
    adapterPrice: [30, 35, 40],              // a new Wi-Fi adapter for the label printer
    apAffordable: 0.4,                       // the share of codes whose budget pays for a second access point
    budgetOver: [5, 10, 15],                 // then the budget is the access point's price plus one of these
    budgetSmall: [10, 15, 20, 25],           // else it is the adapter's price plus one of these
  };
  const WALLS = {
    thin: { name: "a thin wall", cost: { "2.4": 1, "5": 2, "6": 3 } },
    brick: { name: "a thick brick wall", cost: { "2.4": 2, "5": 4, "6": 6 } },
    metal: { name: "a thin wall lined with metal shelves", cost: { "2.4": 3, "5": 5, "6": 8 } },
  };
  const BANDS = ["6", "5", "2.4"]; // fastest first
  const MODES = ["open", "wep", "wpa", "wpa2", "mixed", "wpa3"];
  const MODE_NAME = { open: "Open (no passphrase)", wep: "WEP", wpa: "WPA", wpa2: "WPA2", mixed: "WPA2/WPA3 mixed", wpa3: "WPA3" };
  // The newest mode a device knows, as a rank; a device that knows a newer mode knows the older ones.
  const RANK = { open: 0, wep: 1, wpa: 2, wpa2: 3, wpa3: 4 };
  const NEEDS = { open: 0, wep: 1, wpa: 2, wpa2: 3, mixed: 3, wpa3: 4 };
  // The modes a router can use on 6 GHz: the band does not allow WPA2 or anything older. A
  // router in mixed mode uses WPA3 there and WPA2/WPA3 on its other bands.
  const SIX = { mixed: true, wpa3: true };
  const T = { setup: 450, printer: 510, join: 540, print1: 580, call1: 600, lunch: 725, labels: 740, visitor: 810, power: 870, call2: 900, print2: 930, admin: 960, close: 1020, owner: 1110, listen: 1170, guess: 1200, back: 1240 };

  // Every reason the log gives, in the lecture's words, with the slides that state it.
  const RULES = {
    weaker: { slides: [10, 11], text: "The signal gets weaker with distance and through walls. 2.4 GHz reaches farthest, and 6 GHz has the shortest reach." },
    place: { slides: [12], text: "Put the access point high, central, and in the open: not in a cupboard, and not at one end of the building." },
    fastest: { slides: [9, 13], text: "A device joins the fastest band that both it and the access point support, and that reaches it." },
    slow: { slides: [10, 14], text: "2.4 GHz is the slowest band. A long video call needs 5 or 6 GHz." },
    microwave: { slides: [11, 12], text: "A running microwave talks over 2.4 GHz near it. Keep the access point away from the microwave." },
    mode: { slides: [23, 24], text: "A device can join only with a security mode it knows. An old device that knows only an outdated mode is a choice: lower the mode for everyone, or give that device a newer adapter." },
    lookalike: { slides: [22], text: "A default name often names the maker, and the router next door may be the same make. Choose a name the staff will know as theirs." },
    name: { slides: [22], text: "Choose a name that does not say the model, the address, or the owner." },
    admin: { slides: [20, 21], text: "The default sign-in is printed on the sticker, and on many models it is the same on every router. Whoever signs in controls the network." },
    open: { slides: [19], text: "On an open network, what you send travels as plain text, which anyone nearby can read." },
    old: { slides: [23], text: "WEP is broken, never use it. WPA is outdated. WPA2 is acceptable, and WPA3 is best." },
    cipher: { slides: [19], text: "On an encrypted network it travels as cipher text, which is unreadable without the key." },
    long: { slides: [24], text: "Long passphrases resist guessing." },
    told: { slides: [24], text: "Everyone who was ever told the passphrase still knows it." },
    guest: { slides: [25], text: "A guest network is a second network with its own passphrase. It reaches the internet but not the office's own devices." },
    same: { slides: [29], text: "A network printer can be used by every computer on the same network. A laptop on another network cannot use it." },
    lend: { slides: [29], text: "The router lends addresses, so the printer's address can change. Reserving an address for the printer keeps it the same." },
    usb: { slides: [29], text: "A printer plugged in by USB serves one computer. A network printer serves every computer on the network." },
    routerAddress: { slides: [20], text: "The router's own address opens the router's settings page, not the printer." },
    budget: { slides: [12], text: "A second access point costs money." },
  };
  const rule = (id) => RULES[id].text;

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Kai", "Lia", "Moe", "Nia", "Omar", "Pia"];
  const OWNERS = ["Rivera", "Okafor", "Lindqvist", "Haddad", "Moreau", "Tanaka"];
  const STREETS = ["Mill St", "Quay Rd", "Elm Ave", "Dock Lane", "Hill St"];
  const OWN_NAMES = ["Blue Door", "Lantern Room", "Studio Nine", "Green Desk", "Harbor Desk"];
  const STD = {
    wifi5: { name: "Wi-Fi 5", bands: ["2.4", "5"] },
    wifi6: { name: "Wi-Fi 6", bands: ["2.4", "5"] },
    wifi6e: { name: "Wi-Fi 6E", bands: ["2.4", "5", "6"] },
  };
  const OLD = [
    { std: "Wi-Fi 4", bands: ["2.4"], mode: "wpa2", weight: 50 },
    { std: "Wi-Fi 5", bands: ["2.4", "5"], mode: "wpa2", weight: 25 },
    { std: "older than Wi-Fi 4", bands: ["2.4"], mode: "wpa", weight: 25 },
  ];

  const ghz = (band) => `${band} GHz`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const money = (n) => `$${n}`;
  const room = (spot) => (spot.x < 7 ? "front room" : "back room");

  // ---- The radio model ----

  const crosses = (a, b) => (a.x < 7) !== (b.x < 7);
  function steps(scn, ap, spot, band) {
    let n = Math.abs(ap.x - spot.x) + Math.abs(ap.y - spot.y);
    if (crosses(ap, spot)) n += WALLS[scn.wall].cost[band];
    if (ap.cupboard || ap.low) n += COST.cupboard[band];
    return n;
  }
  const nearMicrowave = (scn, spot) => !crosses(scn.microwave, spot) &&
    Math.abs(scn.microwave.x - spot.x) + Math.abs(scn.microwave.y - spot.y) <= COST.microwave;
  const placeOf = (scn, id) => scn.places.find((p) => p.id === id);

  // The access points a setup has: the main one, and the second one if it was bought.
  function aps(scn, setup) {
    const out = [placeOf(scn, setup.place)];
    if (setup.second && setup.second !== "none" && setup.second !== setup.place) out.push(placeOf(scn, setup.second));
    return out;
  }
  const bandsOf = (scn, setup, dev) => (dev.old && setup.adapter ? ["2.4", "5"] : dev.bands);

  // The band a device joins: the fastest that both it and the router support and that
  // reaches it, from whichever access point is nearer in steps. null when none reaches.
  function link(scn, setup, dev, points) {
    const mine = bandsOf(scn, setup, dev);
    for (const band of BANDS) {
      if (!mine.includes(band) || !scn.router.bands.includes(band)) continue;
      if (band === "6" && !SIX[setup.mode]) continue;
      let top = null;
      (points || aps(scn, setup)).forEach((ap) => {
        const n = steps(scn, ap, dev, band);
        if (n <= COST.reach[band] && (!top || n < top.steps)) top = { band, ap, steps: n };
      });
      if (top) return top;
    }
    return null;
  }
  const knows = (scn, setup, dev, mode) => RANK[dev.old && setup.adapter ? "wpa3" : dev.mode] >= NEEDS[mode];
  const bars = (l) => { const m = COST.reach[l.band] - l.steps; return m >= 7 ? 4 : m >= 4 ? 3 : m >= 2 ? 2 : 1; };

  // ---- Making a scenario ----

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    const wall = r.pick(Object.keys(WALLS));
    const sixE = Play.rng(KIND, code, "router").chance(0.5); // once for the code, like the label printer's kind
    const router = sixE
      ? { name: "LinkBox AXE5400", std: "Wi-Fi 6E (802.11ax)", bands: ["2.4", "5", "6"] }
      : { name: "LinkBox AX3000", std: "Wi-Fi 6 (802.11ax)", bands: ["2.4", "5"] };
    // The shop next door has a router of the same make, left as it came: open, with its
    // default name. The two names share the maker and differ in every other character.
    const hex = "0123456789ABCDEF".split("");
    const tail = Array.from({ length: 4 }, () => r.pick(hex));
    const other = tail.map((c) => r.pick(hex.filter((h) => !tail.includes(h))));
    const subnet = r.pick([0, 1, 8, 50]);
    const owner = r.pick(OWNERS);
    const sticker = {
      address: `192.168.${subnet}.1`, user: "admin", password: "admin",
      ssid: `LinkBox-${tail.join("")}`, neighbor: `LinkBox-${other.join("")}`,
    };
    const names3 = {
      own: r.pick(OWN_NAMES),
      owner: `${owner} ${r.int(2, 98)} ${r.pick(STREETS)}`,
    };

    // The kitchen corner, with the microwave, is in either room.
    const microwave = r.chance(0.5) ? { x: r.int(9, 12), y: r.pick([0, 4]) } : { x: r.int(3, 5), y: r.pick([0, 4]) };
    const places = [
      { id: "door", x: 0, y: r.int(0, 4), low: true, label: "On the floor by the front door" },
      { id: "front", x: r.int(1, 4), y: r.int(1, 3), label: "On a high shelf, front room middle" },
      { id: "cupboard", x: 6, y: r.pick([0, 4]), cupboard: true, label: "In the cupboard at the dividing wall" },
      { id: "back", x: r.int(11, 13), y: r.int(1, 3), label: "On a high shelf, back room middle" },
      { id: "kitchen", x: microwave.x + (microwave.x < 7 ? -1 : 1), y: microwave.y, label: "On the kitchen shelf by the microwave" },
      { id: "window", x: 14, y: 4 - microwave.y, label: "On the back room windowsill" },
    ];
    const scn0 = { wall, router, microwave, places };

    // A spot for a device. No spot sits within one step of the edge of the reach of a band the
    // router has, from any marked place, or one step from the edge of the microwave's reach.
    const taken = new Set([...places.map((p) => `${p.x},${p.y}`), `${microwave.x},${microwave.y}`]);
    const spotIn = (xs, ys, extra) => {
      for (let tries = 0; tries < 200; tries++) {
        const s = { x: r.pick(xs), y: r.pick(ys) };
        if (taken.has(`${s.x},${s.y}`)) continue;
        const edge = places.some((p) => router.bands.some((b) => { const n = steps(scn0, p, s, b); return n === COST.reach[b] || n === COST.reach[b] + 1; }));
        const md = Math.abs(microwave.x - s.x) + Math.abs(microwave.y - s.y);
        if (edge || (!crosses(microwave, s) && md === COST.microwave + 1)) continue;
        if (extra && !extra(s)) continue;
        taken.add(`${s.x},${s.y}`);
        return s;
      }
      return null;
    };
    const FRONT = [0, 1, 2, 3, 4, 5, 6], BACK = [8, 9, 10, 11, 12, 13, 14], ALL_Y = [0, 1, 2, 3, 4];

    const inFront = r.int(2, 3);
    const people = names.slice(0, 5).map((name, i) => {
      const std = r.pick(sixE ? ["wifi5", "wifi6", "wifi6e", "wifi6e"] : ["wifi5", "wifi6", "wifi6", "wifi6e"]);
      const s = spotIn(i < inFront ? FRONT : BACK, ALL_Y);
      return s && { id: `p${i}`, kind: "laptop", name, who: name, std, bands: STD[std].bands, mode: "wpa3", ...s };
    });
    if (people.some((p) => !p)) return null;
    const reader = spotIn([0, 1, 2, 3], ALL_Y);
    // The old label printer's kind is drawn once for the code, not for each draft, so the
    // drafts that fail do not quietly make the harder kind rare.
    const once = Play.rng(KIND, code, "old");
    const oldKind = (() => { let n = once.int(1, 100); for (const k of OLD) { n -= k.weight; if (n <= 0) return k; } return OLD[0]; })();
    // The label printer sits beside the microwave on some codes, in the kitchen corner.
    const labels = r.chance(COST.labelsByMicrowave) ? spotIn(microwave.x < 7 ? FRONT : BACK, ALL_Y, (s) => nearMicrowave(scn0, s)) : spotIn(r.chance(0.5) ? FRONT : BACK, ALL_Y);
    // The office printer: 2.4 GHz from every marked place reaches it with room to spare.
    const printer = spotIn([3, 4, 5, 6, 8, 9, 10, 11], ALL_Y, (s) => places.every((p) => steps(scn0, p, s, "2.4") <= COST.reach["2.4"] - 2));
    if (!reader || !labels || !printer) return null;

    const devices = [
      ...people,
      { id: "reader", kind: "reader", name: "The card reader", who: "the card reader", bands: ["2.4"], mode: "wpa3", ...reader },
      { id: "labels", kind: "labels", name: "The label printer", who: "the label printer", old: true, std: oldKind.std, bands: oldKind.bands, mode: oldKind.mode, ...labels },
    ];
    const office = { id: "printer", kind: "printer", name: "The office printer", bands: ["2.4", "5"], mode: "wpa3", ...printer };

    // Who does what today. None of it is shown before the first run.
    const order = r.shuffle([0, 1, 2, 3, 4]);
    const newcomer = order[0];
    const workers = order.slice(1);
    // One long video call from each room. The upload at lunch is from a desk beside the
    // microwave on most codes that have one.
    const frontWorkers = workers.filter((i) => i < inFront), backWorkers = workers.filter((i) => i >= inFront);
    if (!frontWorkers.length) return null;
    // On most drafts the caller in each room sits at its far end, away from the dividing wall.
    const farEnd = (ids) => (r.chance(COST.farCaller) ? ids.reduce((a, b) => (Math.abs(people[b].x - 7) > Math.abs(people[a].x - 7) ? b : a)) : r.pick(ids));
    const callers = r.shuffle([farEnd(frontWorkers), farEnd(backWorkers)]);
    const besideMicrowave = workers.filter((i) => nearMicrowave(scn0, people[i]));
    const uploader = besideMicrowave.length && r.chance(0.6) ? r.pick(besideMicrowave) : r.pick(workers);
    const printers = r.shuffle(workers).slice(0, 2);
    const apPrice = r.pick(COST.apPrice), adapterPrice = r.pick(COST.adapterPrice);
    // On some codes the budget pays for a second access point; on the rest, only for the
    // adapter. Drawn once for the code, like the label printer's kind.
    const prices = { ap: apPrice, adapter: adapterPrice, budget: Play.rng(KIND, code, "budget").chance(COST.apAffordable) ? apPrice + r.pick(COST.budgetOver) : adapterPrice + r.pick(COST.budgetSmall) };
    const addresses = { printer: r.int(20, 60), after: 0, mine: r.int(61, 90) };
    addresses.after = addresses.printer + r.int(5, 30);

    return {
      code: Play.normalizeCode(code), wall, router, sticker, names: names3, owner, microwave, places, devices, office,
      roles: { newcomer, callers, uploader, printers }, prices, addresses, nextBars: 4,
      shuffle: { q1: r.shuffle(["office", "guest", "next"]), q2: r.shuffle(["reserve", "add", "router", "usb"]), q3: r.shuffle(["office", "guest", "no"]) },
    };
  }

  // The router as it came out of the box, at the door where the internet line comes in.
  function firstSetup() {
    return { place: "door", second: "none", adapter: false, admin: "default", ssid: "default", mode: "open", pass: "short", guest: "off" };
  }

  const ssidOf = (scn, setup) => (setup.ssid === "own" ? scn.names.own : setup.ssid === "owner" ? scn.names.owner : scn.sticker.ssid);
  const guestSsid = (scn, setup) => `${ssidOf(scn, setup)} Guest`;
  const spentOf = (scn, setup) => (setup.second && setup.second !== "none" ? scn.prices.ap : 0) + (setup.adapter ? scn.prices.adapter : 0);

  // ---- One day ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const totals = { exposed: [], lost: [], spent: spentOf(scn, setup), over: false };
    totals.over = totals.spent > scn.prices.budget;
    const say = (time, text, kind) => log.push({ time: Math.max(time, log.length ? log[log.length - 1].time : 0), text, kind: kind || "info" });
    const lose = (text) => totals.lost.push(text);
    const expose = (text) => totals.exposed.push(text);
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const ssid = ssidOf(scn, setup);
    const open = setup.mode === "open";
    const points = aps(scn, setup);
    const person = (i) => scn.devices[i];
    const net = (n) => `${scn.sticker.address.split(".").slice(0, 3).join(".")}.${n}`;

    try {
      // ---- 7:30. The setup, as the student made it ----
      const bought = [];
      if (points.length > 1) bought.push(`a second access point (${money(scn.prices.ap)}), placed: ${points[1].label.toLowerCase()}`);
      if (setup.adapter) bought.push(`a new Wi-Fi 6 adapter for the label printer (${money(scn.prices.adapter)})`);
      say(T.setup, `You put the access point here: ${points[0].label.toLowerCase()}.${points[0].cupboard ? " The cupboard door is shut." : points[0].low ? " It sits on the floor." : ""}`);
      if (bought.length) {
        say(T.setup, `You bought ${list(bought)}. Spent: ${money(totals.spent)} of ${money(scn.prices.budget)}.`, totals.over ? "bad" : "info");
        if (totals.over) say(T.setup, `That is ${money(totals.spent - scn.prices.budget)} over the budget the owner gave you.`, "bad");
      }
      say(T.setup, `You opened ${scn.sticker.address} in a browser and signed in with the sticker's user name and password. ${setup.admin === "changed" ? "You changed the router's sign-in password." : "You left the sign-in as it came."}`);
      say(T.setup, `The office network is named "${ssid}". Security: ${MODE_NAME[setup.mode]}${open ? "" : `, with ${setup.pass === "long" ? "a long passphrase" : setup.pass === "ssid" ? "the network's name as the passphrase" : "a short, common word as the passphrase"}`}.${setup.guest === "off" ? " No guest network." : ` A guest network named "${guestSsid(scn, setup)}", with ${setup.guest === "long" ? "a long" : "a short"} passphrase.`}`);

      // ---- 8:30. The office printer ----
      const printerLink = link(scn, setup, scn.office, points);
      const rows = { office: [ssid, MODE_NAME[setup.mode].replace(" (no passphrase)", ""), bars(printerLink)],
        guest: [guestSsid(scn, setup), MODE_NAME[setup.mode].replace(" (no passphrase)", ""), bars(printerLink)],
        next: [scn.sticker.neighbor, "Open", scn.nextBars] };
      // The panel lists the strongest first. The shop next door's router is just through the
      // outside wall, so its network shows full bars and comes first on a tie.
      const nets = scn.shuffle.q1.filter((id) => id !== "guest" || setup.guest !== "off")
        .sort((a, b) => rows[b][2] - rows[a][2] || (b === "next") - (a === "next"));
      const joinPick = ask({
        title: `${Run.clock(T.printer)}. The office printer`,
        text: "You switch on the office printer. Its panel lists the networks it can see, strongest first. Which one should it join?",
        table: { columns: ["Network", "Security", "Signal (bars of 4)"], rows: nets.map((id) => [rows[id][0], rows[id][1], String(rows[id][2])]) },
        options: nets.map((id) => ({ id, label: `Join "${rows[id][0]}"` })),
        ideal: "office",
      });
      let printerNet = joinPick;
      if (joinPick === "next") say(T.printer, `The printer joined "${scn.sticker.neighbor}". It has no passphrase, so it joined at once.`, "info");
      else say(T.printer, `The printer joined "${rows[joinPick][0]}" on ${ghz(printerLink.band)}.`, "info");

      let addressPick = null;
      const usbOwner = scn.roles.printers[0];
      if (printerNet !== "next") {
        addressPick = ask({
          title: `${Run.clock(T.printer + 10)}. The router's device list`,
          text: `You open the router's page at ${scn.sticker.address} and find the printer in its list of devices. Every laptop needs to print to it. What do you do?`,
          table: { columns: ["Device", "Network", "Address"], rows: [
            ["Your own laptop", ssid, net(scn.addresses.mine)],
            ["Office printer", printerNet === "guest" ? guestSsid(scn, setup) : ssid, net(scn.addresses.printer)],
          ] },
          options: scn.shuffle.q2.map((id) => ({ id, label: {
            reserve: `Reserve ${net(scn.addresses.printer)} for the printer, then add the printer on each laptop by that address`,
            add: `Add the printer on each laptop by its address, ${net(scn.addresses.printer)}`,
            router: `Add the printer on each laptop by the address on the router's sticker, ${scn.sticker.address}`,
            usb: `Plug the printer into ${person(usbOwner).name}'s laptop with a USB cable, and print from there`,
          }[id] })),
          ideal: "reserve",
        });
        const did = {
          reserve: `You reserved ${net(scn.addresses.printer)} for the printer and added it on each laptop by that address.`,
          add: `You added the printer on each laptop by ${net(scn.addresses.printer)}.`,
          router: `You added the printer on each laptop by ${scn.sticker.address}.`,
          usb: `You plugged the printer into ${person(usbOwner).name}'s laptop with a USB cable.`,
        };
        say(T.printer + 10, did[addressPick]);
      } else say(T.printer + 10, `The printer is not in the office router's list of devices.`, "info");

      // ---- 9:00. Everyone joins ----
      const onNet = {};
      const joined = [];
      scn.devices.forEach((dev, i) => {
        const l = link(scn, setup, dev, points);
        const what = dev.kind === "laptop" ? `${dev.name}'s laptop` : dev.who;
        if (dev.kind === "laptop" && i === scn.roles.newcomer && setup.ssid === "default") {
          say(T.join, `${dev.name} started today and joined "${scn.sticker.neighbor}". ${dev.name} says: "I was told to use the LinkBox one. This one had the most bars and no lock." It belongs to the shop next door, so ${dev.name} could not reach the office printer or the shared files all day. ${rule("lookalike")}`, "bad");
          lose(`${dev.name} worked all day on the next-door shop's network`);
          return;
        }
        if (!l) {
          say(T.join, `${dev.kind === "laptop" ? `${dev.name} says: "The office network does not show up at my desk."` : `${dev.name} does not show the office network.`} No band reached ${what} in the ${room(dev)}. ${rule("weaker")}${points.some((p) => p.low || p.cupboard) ? ` ${rule("place")}` : ""}`, "bad");
          lose(`${what} had no Wi-Fi`);
          return;
        }
        if (!knows(scn, setup, dev, setup.mode)) {
          const own = dev.old && setup.adapter ? "wpa3" : dev.mode;
          say(T.join, `${dev.name} could not join. The network accepts only ${setup.mode === "mixed" ? "WPA2 or WPA3" : MODE_NAME[setup.mode]}. ${dev.name} is old: the newest mode it knows is ${MODE_NAME[own]}. ${rule("mode")}`, "bad");
          lose(`${what} could not join the network`);
          return;
        }
        onNet[dev.id] = l;
        joined.push(`${what} (${ghz(l.band)})`);
      });
      if (joined.length) say(T.join, `Joined the office network: ${list(joined)}.`, "ok");
      // Why a device is on a slower band than it could use: distance, the wall, the place.
      const slower = scn.devices.filter((dev) => {
        const l = onNet[dev.id];
        const top = BANDS.find((b) => bandsOf(scn, setup, dev).includes(b) && scn.router.bands.includes(b));
        return l && l.band !== top;
      });
      if (slower.length) say(T.join, `${list(slower.map((dev) => (dev.kind === "laptop" ? `${dev.name}'s laptop` : dev.who)))} could use a faster band, but it did not reach ${slower.length > 1 ? "them" : "it"} from ${points.length > 1 ? "either access point" : "the access point"}. ${rule("weaker")} ${rule("fastest")}${points.some((p) => p.low || p.cupboard) ? ` ${rule("place")}` : ""}`);

      // ---- Printing ----
      const printJob = (time, p, job, afterPower) => {
        const who = person(p).name;
        if (addressPick === "usb") {
          if (p === usbOwner) say(time, `${who} printed ${job} on the printer plugged into the laptop.`, "ok");
          else { say(time, `${who} could not print ${job}. The printer is plugged into ${person(usbOwner).name}'s laptop. ${rule("usb")}`, "bad"); lose(`${who} could not print ${job}`); }
          return;
        }
        if (!onNet[person(p).id]) { say(time, `${who} could not print ${job}: the laptop is not on the office network.`, "bad"); return; }
        if (printerNet === "next") { say(time, `${who} could not find the printer to print ${job}. The printer joined "${scn.sticker.neighbor}", the network of the shop next door. ${rule("same")}`, "bad"); lose(`${who} could not print ${job}`); return; }
        if (printerNet === "guest") { say(time, `${who} sent ${job} to the printer. Nothing came out. The printer is on the guest network. ${rule("guest")} ${rule("same")}`, "bad"); lose(`${who} could not print ${job}`); return; }
        if (addressPick === "router") { say(time, `${who} sent ${job} to ${scn.sticker.address}. Nothing came out. ${rule("routerAddress")}`, "bad"); lose(`${who} could not print ${job}`); return; }
        if (addressPick === "add" && afterPower) {
          say(time, `${who} sent ${job} to the printer. Nothing came out. ${who} says: "It worked this morning." The printer's address is now ${net(scn.addresses.after)}; the laptops still use ${net(scn.addresses.printer)}. ${rule("lend")}`, "bad");
          lose(`${who} could not print ${job}`);
          return;
        }
        say(time, `${who} printed ${job}.`, "ok");
      };

      const call = (time, p) => {
        const dev = person(p);
        const l = onNet[dev.id];
        if (!l) return; // no Wi-Fi at that desk all day: said at 9:00
        if (l.band === "2.4") {
          say(time, `${dev.name} had a long video call with a client. ${dev.name} says: "I could hear them, but the picture stopped every few seconds." The laptop was on 2.4 GHz. ${rule("slow")}`, "bad");
          lose(`${dev.name}'s video call kept freezing`);
        } else say(time, "Someone had a long video call with a client. It went well.", "ok");
      };

      printJob(T.print1, scn.roles.printers[0], "the morning's invoices", false);
      call(T.call1, scn.roles.callers[0]);

      // ---- Lunch: the microwave ----
      say(T.lunch, `Lunch. The microwave in the ${room(scn.microwave)} runs for a few minutes at a time.`);
      const drops = (dev) => {
        const l = onNet[dev.id];
        return l && l.band === "2.4" && (nearMicrowave(scn, dev) || nearMicrowave(scn, l.ap));
      };
      const reader = scn.devices.find((d) => d.id === "reader");
      if (!onNet.reader) say(T.lunch, "No card payments could be taken at lunch: the card reader is not on the network.", "bad");
      else if (drops(reader)) {
        say(T.lunch + 5, `The card reader dropped off the Wi-Fi in the middle of two payments. The customers had to pay again later. It was on 2.4 GHz while the microwave ran. ${rule("microwave")}`, "bad");
        lose("two card payments failed at lunch");
      } else say(T.lunch + 5, "The card reader took payments all through lunch.", "ok");
      const up = person(scn.roles.uploader);
      if (!onNet[up.id]) {
        // No Wi-Fi at that desk all day: said at 9:00.
      } else if (drops(up)) {
        say(T.lunch + 10, `${up.name} stayed at the desk to send the week's photos to the printers' shop. The upload stopped halfway, twice. ${up.name} says: "It was fine this morning." The laptop was on 2.4 GHz while the microwave ran. ${rule("microwave")}`, "bad");
        lose(`${up.name}'s upload stopped at lunch`);
      } else say(T.lunch + 10, "The week's photos went to the printers' shop over lunch.", "ok");
      const lbl = scn.devices.find((d) => d.id === "labels");
      if (!onNet.labels) say(T.labels, "The parcel labels for the 12:30 pickup did not print. The label printer is not on the network, so they were written by hand.", "bad");
      else if (drops(lbl)) {
        say(T.labels, `The label printer stopped in the middle of the labels for the 12:30 pickup, and the parcels left late. It was on 2.4 GHz while the microwave ran. ${rule("microwave")}`, "bad");
        lose("the parcel labels for the pickup were late");
      } else say(T.labels, "The label printer printed the labels for the 12:30 pickup.", "ok");

      // ---- 13:30. A visitor ----
      const visitorOptions = scn.shuffle.q3.filter((id) => id !== "guest" || setup.guest !== "off");
      const visit = ask({
        title: `${Run.clock(T.visitor)}. A visitor`,
        text: `A supplier comes in to show the owner a new price list. The supplier asks: "Can I get on your Wi-Fi? The list is online."`,
        table: null,
        options: visitorOptions.map((id) => ({ id, label: {
          office: open ? `Tell the supplier the office network's name, "${ssid}"` : `Tell the supplier the office network's passphrase`,
          guest: `Tell the supplier the guest network's name and passphrase`,
          no: "Say no, sorry",
        }[id] })),
        ideal: setup.guest === "off" ? "no" : "guest",
      });
      if (visit === "guest") say(T.visitor, `The supplier joined "${guestSsid(scn, setup)}" and showed the price list. ${rule("guest")}`, "ok");
      else if (visit === "office") say(T.visitor, `The supplier joined "${ssid}" and showed the price list.`, "info");
      else { say(T.visitor, "The supplier could not show the price list, and said they would send it by post.", "bad"); lose("the supplier could not show the price list"); }

      // ---- The afternoon ----
      say(T.power, "The power went off for a minute. The router restarted and lent out addresses again.");
      call(T.call2, scn.roles.callers[1]);
      printJob(T.print2, scn.roles.printers[1], "the afternoon's orders", true);
      const curious = person(scn.roles.printers[1]);
      if (!onNet[curious.id]) {
        // Off the network, nobody can open the router's page.
      } else if (setup.admin === "default") {
        say(T.admin, `${curious.name} wanted to look at the Wi-Fi settings, read the sticker on the router, opened ${scn.sticker.address}, and signed in with the sticker's user name and password. ${curious.name} changed a setting, and the Wi-Fi dropped for everyone for 20 minutes. ${rule("admin")}`, "bad");
        expose("someone other than you signed in to the router's page with the default password");
      } else say(T.admin, `${curious.name} wanted to look at the Wi-Fi settings and tried the sign-in on the router's sticker. It did not work: you had changed it.`, "ok");
      say(T.close, "The office closes.");

      // ---- The evening: people outside ----
      if (setup.ssid === "owner") {
        say(T.owner, `A stranger walking past saw a network named "${ssid}" on their phone. ${rule("name")}`, "bad");
        expose("the network's name told strangers whose office it is and where");
      }
      if (["open", "wep", "wpa"].includes(setup.mode)) {
        say(T.listen, `Someone in a car outside had recorded the office's Wi-Fi all afternoon. ${open ? rule("open") : `The network used ${MODE_NAME[setup.mode]}. ${rule("old")}`}`, "bad");
        expose(setup.mode === "wpa" ? "the office's Wi-Fi was open to attack, because WPA is outdated" : "someone outside could read what the office sent");
      } else say(T.listen, `Someone in a car outside had recorded the office's Wi-Fi all afternoon. ${rule("cipher")}`, "ok");
      if (open) {
        say(T.guess, `Someone outside joined "${ssid}" without a passphrase.`, "bad");
        expose("someone outside joined the office network");
      } else if (setup.pass !== "long") {
        say(T.guess, `Someone outside tried the network's name and a list of short, common words as the passphrase, and joined "${ssid}". ${rule("long")}`, "bad");
        expose("someone outside guessed the office passphrase");
      } else say(T.guess, `Someone outside tried the network's name and a list of short, common words as the passphrase. None worked on "${ssid}".`, "ok");
      if (setup.guest === "short") {
        say(T.guess, `The same list of short words got them onto "${guestSsid(scn, setup)}". ${rule("long")}`, "bad");
        expose("someone outside guessed the guest passphrase");
      }
      if (visit === "office") {
        say(T.back, `The supplier's laptop, in a car outside, joined "${ssid}" again on its own. ${rule("told")}`, "bad");
        expose("the supplier can still join the office network");
      }
    } catch (stop) {
      if (!(stop instanceof Stop)) throw stop;
      return { log, pending: stop.pending, done: false, totals: null };
    }
    return { log, pending: null, done: true, totals };
  }

  // ---- The judge ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Compare two days: what was exposed first, then the work lost, then the budget, then money spent.
  const worse = (a, b) => a.exposed.length - b.exposed.length || a.lost.length - b.lost.length || Number(a.over) - Number(b.over) || a.spent - b.spent;
  const clean = (scn, totals) => totals.exposed.length === 0 && totals.lost.length === 0 && !totals.over;

  // The best day, by search. The router's page has a best answer on every part that does
  // not touch the radio (a new sign-in password, a name of your own, a long passphrase, a
  // guest network with a long passphrase): each is never worse. So is the mode: open, WEP,
  // and WPA always expose something, which is worse than any loss of work, and WPA2/WPA3
  // mixed lets in every device WPA2 or WPA3 would, so only WPA3 (preferred on a tie) and
  // mixed are tried. The places, the second access point, and the adapter are tried in
  // every way by playing the day.
  function best(scn) {
    const fixed = { admin: "changed", ssid: "own", pass: "long", guest: "long" };
    let setup = null, totals = null;
    scn.places.forEach((p) => ["none", ...scn.places.filter((q) => q.id !== p.id).map((q) => q.id)].forEach((second) => {
      [false, true].forEach((adapter) => ["wpa3", "mixed"].forEach((mode) => {
        const candidate = { place: p.id, second, adapter, mode, ...fixed };
        const result = finish(scn, candidate);
        if (!totals || worse(result, totals) < 0) { setup = candidate; totals = result; }
      }));
    }));
    return { setup, totals };
  }

  // Whether a draft has a clean day, found faster than best(): a clean day stays within the
  // budget, so it has the second access point or the adapter but never both (they never fit
  // together), and only the second access point when the budget pays for it. WPA2/WPA3
  // mixed stands for every mode that exposes nothing, as in best(). Two access points are
  // tried in one order only, the cheaper parts first, and the search stops at the first clean day.
  function hasClean(scn) {
    const fixed = { admin: "changed", ssid: "own", pass: "long", guest: "long", mode: "mixed" };
    const tries = [];
    [false, true].forEach((adapter) => scn.places.forEach((p) => tries.push({ place: p.id, second: "none", adapter })));
    if (scn.prices.ap <= scn.prices.budget) {
      scn.places.forEach((p, i) => scn.places.slice(i + 1).forEach((q) => tries.push({ place: p.id, second: q.id, adapter: false })));
    }
    // A quick test first: on a clean day every device has a band, and both callers have 5 or 6 GHz.
    const reaches = (t) => {
      const points = aps(scn, t);
      return scn.devices.every((d, i) => { const l = link(scn, t, d, points); return l && (l.band !== "2.4" || !scn.roles.callers.includes(i)); });
    };
    return tries.some((t) => reaches(t) && clean(scn, finish(scn, { ...t, ...fixed })));
  }

  // The scenario for a game code: the first draft with a clean day.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      if (scn && hasClean(scn)) return scn;
    }
  }

  function stars(scn, totals) {
    return (totals.exposed.length === 0 ? 1 : 0) + (totals.lost.length === 0 ? 1 : 0) + (totals.over ? 0 : 1);
  }

  function summary(scn, totals) {
    return [
      { label: "Exposed to someone outside", value: totals.exposed.length ? `${totals.exposed.length}: ${totals.exposed.join("; ")}` : "nothing", ok: totals.exposed.length === 0 },
      { label: "Work lost", value: totals.lost.length ? `${totals.lost.length}: ${totals.lost.join("; ")}` : "none", ok: totals.lost.length === 0 },
      { label: "Parts bought", value: `${money(totals.spent)}`, ok: !totals.over, note: `(the budget: ${money(scn.prices.budget)})` },
    ];
  }

  // ---- What the panels show ----
  // Only what a person standing in the office could see: the rooms, the wall, how far along
  // a room each thing is, and the microwave. Which band each device gets is found by running.

  const along = (s) => (s.x < 7
    ? (s.x <= 1 ? "by the front door" : s.x <= 4 ? "in the middle" : "by the dividing wall")
    : (s.x <= 9 ? "by the dividing wall" : s.x <= 12 ? "in the middle" : "by the window"));
  const where = (scn, s) => `${along(s)}${nearMicrowave(scn, s) ? ", beside the microwave" : ""}`;
  const deviceLabel = (scn, dev) => (dev.kind === "laptop"
    ? `${dev.name} (${STD[dev.std].name}${scn.devices.indexOf(dev) === scn.roles.newcomer ? ", starts today" : ""})`
    : dev.kind === "reader" ? "card reader (2.4 GHz only)"
      : dev.kind === "printer" ? "office printer"
        : `old label printer (${dev.std}, ${dev.bands.length === 1 ? "2.4 GHz only" : "2.4 and 5 GHz"})`);
  const inRoom = (scn, front) => [...scn.devices, scn.office].filter((d) => (d.x < 7) === front);

  const MODE_OPTIONS = MODES.map((m) => [m, MODE_NAME[m]]);
  const SSID_OPTIONS = (scn) => [["default", scn.sticker.ssid], ["own", scn.names.own], ["owner", scn.names.owner]];
  const PASS_OPTIONS = [["ssid", "the network's name"], ["short", "a common word"], ["long", "four words, 26 letters"]];
  const GUEST_OPTIONS = [["off", "No guest network"], ["short", "Guest network, short passphrase"], ["long", "Guest network, long passphrase"]];

  const settingText = (scn) => `${scn.owner} has rented a small office: a front room and a back room, with ${WALLS[scn.wall].name} between. Set up the new router, run the first day, and read the log. A clean day exposes nothing to anyone outside, loses no one's work, and spends at most ${money(scn.prices.budget)} on parts.`;
  const modelText = () => "The radio model is simple: 2.4 GHz reaches farthest and 6 GHz least. Distance, the wall, a cupboard, and the floor weaken a signal, the faster bands most. A device joins the fastest band it shares with the router that reaches it. A long video call needs 5 or 6 GHz. A running microwave drowns out 2.4 GHz near it.";
  const routerText = (scn) => `The router: ${scn.router.name} (${scn.router.std.replace(/ \(.*\)/, "")}: ${list(scn.router.bands)} GHz). Its sign-in, ${scn.sticker.user} / ${scn.sticker.password}, is printed on its sticker.`;
  const devicesNote = "Wi-Fi 5 and 6 laptops use 2.4 and 5 GHz; Wi-Fi 6E adds 6 GHz, which needs WPA3 or mixed mode. The laptops, card reader, and office printer know WPA3. The label printer's manual is lost.";
  const adapterText = (scn) => `A new adapter for the label printer costs ${money(scn.prices.adapter)}. With it, the label printer gets 5 GHz and knows every mode.`;

  // The setting and the setup choices as plain text, for tools/play_run.js (playtests
  // without a browser). It says what the setup panels say, and nothing more.
  function brief(scn) {
    const opts = (rows) => rows.map(([v, t]) => `"${v}" (${t})`).join(", ");
    return [
      settingText(scn), "", modelText(scn), "", routerText(scn), "",
      ...[true, false].map((front) => `${front ? "FRONT ROOM" : "BACK ROOM"}${front === (scn.microwave.x < 7) ? ", with the microwave" : ""}: ${inRoom(scn, front).map((d) => `${deviceLabel(scn, d)} ${where(scn, d)}`).join("; ")}.`),
      devicesNote, "",
      `setup.place (the access point): ${scn.places.map((p) => `"${p.id}" (${p.label.replace(/^On (the |a )?|^In the /, "").replace(/^kitchen shelf/, "kitchen shelf")}${nearMicrowave(scn, p) && p.id !== "kitchen" ? ", near the microwave" : ""})`).join(", ")}.`,
      `setup.second: "none", or a place for a second access point (${money(scn.prices.ap)}).`,
      `setup.adapter: true buys an adapter for the label printer (${money(scn.prices.adapter)}). Then it gets 5 GHz and knows every mode.`,
      `setup.admin: "default" or "changed".`,
      `setup.ssid: ${opts(SSID_OPTIONS(scn))}.`,
      `setup.mode: "open", "wep", "wpa", "wpa2", "mixed" (WPA2/WPA3), or "wpa3".`,
      `setup.pass: ${opts(PASS_OPTIONS)}.`,
      `setup.guest: "off", "short", or "long" (a guest network's passphrase).`,
    ].join("\n");
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, a clean day" : `${n} of ${MAX_STARS} stars`);

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: settingText(scn) }),
      el("p", { class: "run-facts", text: modelText(scn) }),
      el("p", { class: "run-facts", text: routerText(scn) }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;
    const spentLine = el("p", { class: "wifi-spent" });
    const refresh = () => {
      const spent = spentOf(scn, setup);
      spentLine.textContent = `Spent: ${money(spent)} of ${money(scn.prices.budget)}.${spent > scn.prices.budget ? " That is over the budget." : ""}`;
    };
    refresh();
    const placeOptions = scn.places.map((p) => [p.id, `${p.label}${nearMicrowave(scn, p) && p.id !== "kitchen" ? ", near the microwave" : ""}`]);
    const devices = [...inRoom(scn, true), ...inRoom(scn, false)];

    box.append(
      w.panel("Where the access point goes", "attenuation and interference", [
        w.select(placeOptions, () => setup.place, (v) => { setup.place = v; }, "Where the access point goes"),
        w.note(`The microwave is in the ${room(scn.microwave)}.`),
        w.table(["Device", "Room", "Where"], devices.map((d) => [deviceLabel(scn, d), room(d), where(scn, d)])),
        w.note(devicesNote)]),
      w.panel("The parts shelf", "budget", [
        w.note(`A second access point costs ${money(scn.prices.ap)}. ${adapterText(scn)}`),
        w.select([["none", "No second access point"], ...scn.places.map((p) => [p.id, `Second access point: ${p.label.toLowerCase()}`])],
          () => setup.second, (v) => { setup.second = v; refresh(); }, "Second access point"),
        w.choice([[false, "No adapter"], [true, "Buy the adapter"]], () => setup.adapter, (v) => { setup.adapter = v; refresh(); }, "Adapter for the label printer"),
        spentLine]),
      w.panel("The router's page", "web-based configuration", [
        w.rows([
          { text: ["Sign-in password:", ""], control: w.choice([["default", "As it came"], ["changed", "Change it"]], () => setup.admin, (v) => { setup.admin = v; }, "Router sign-in password") },
          { text: ["Network name (SSID):", ""], control: w.select(SSID_OPTIONS(scn), () => setup.ssid, (v) => { setup.ssid = v; }, "Network name") },
          { text: ["Security mode:", ""], control: w.select(MODE_OPTIONS, () => setup.mode, (v) => { setup.mode = v; }, "Security mode") },
          { text: ["Wi-Fi passphrase:", ""], control: w.select(PASS_OPTIONS, () => setup.pass, (v) => { setup.pass = v; }, "Wi-Fi passphrase") },
          { text: ["Guest network:", ""], control: w.select(GUEST_OPTIONS, () => setup.guest, (v) => { setup.guest = v; }, "Guest network") },
        ]),
        w.note("A guest network uses the same mode. This game never asks for a real password.")]),
    );
  }

  const game = {
    KIND, title: "Open the Office's Wi-Fi", MAX_STARS, runLabel: "Open the office: run the first day",
    endNote: "One star each for: nothing exposed to anyone outside, no work lost, and the parts within the budget. The office and its people stay the same until you start a new game, so read the log and change the setup.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, WALLS, MODES, RULES, T, draft, steps, link, knows, aps, nearMicrowave, best, clean, ideal, worse, finish, spentOf };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='openwifi']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
