// What the standard checks (tests/run-kit.js) need to know about Open the Office's Wi-Fi:
// the shortcuts that must not give a clean day. Used by tests/game-openwifi.test.js and by
// `node tools/measure_run.js openwifi`.
const W = require("../theme/games/openwifi.js");

const set = (part) => (scn, s) => ({ ...s, ...part });
// The place farthest, in steps, from the place the best day uses.
const farthest = (scn, id) => {
  const p = scn.places.find((q) => q.id === id);
  return scn.places.reduce((a, q) => (Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > Math.abs(a.x - p.x) + Math.abs(a.y - p.y) ? q : a)).id;
};
// The network with the most bars on the printer's panel (the first one, if two tie).
const strongest = (p) => {
  let top = 0;
  p.table.rows.forEach((row, i) => { if (Number(row[2]) > Number(p.table.rows[top][2])) top = i; });
  return p.options[top].id;
};
const at = (title, pick) => (p) => (p.title.includes(title) ? pick(p) : p.ideal);
const optionWith = (word) => (p) => (p.options.find((o) => o.id === word) || p.options[0]).id;

module.exports = {
  codes: 120,
  questions: [2, 3],
  firstStars: 1,
  setups: (scn, best) => [
    { ...best.setup, guest: "off" },
    { ...best.setup, mode: "wpa3", adapter: false, second: "none" },
  ],
  randomSetup: (scn, r) => ({
    place: r.pick(scn.places).id,
    second: r.chance(0.5) ? "none" : r.pick(scn.places).id,
    adapter: r.chance(0.5),
    admin: r.pick(["default", "changed"]),
    ssid: r.pick(["default", "own", "owner"]),
    mode: r.pick(W.MODES),
    pass: r.pick(["ssid", "short", "long"]),
    guest: r.pick(["off", "short", "long"]),
  }),
  never: {
    "leave the router as it came": (scn) => W.firstSetup(scn),
    "the strongest of everything: WPA3 and both parts": (scn, s) => ({ ...s, mode: "wpa3", adapter: true, second: s.second !== "none" ? s.second : farthest(scn, s.place) }),
    "buy both parts": (scn, s) => ({ ...s, adapter: true, second: s.second !== "none" ? s.second : farthest(scn, s.place) }),
    "make every device connect: WPA": set({ mode: "wpa" }),
    "an open network": set({ mode: "open" }),
    "keep the sticker's network name": set({ ssid: "default" }),
    "keep the sticker's sign-in password": set({ admin: "default" }),
    "a short passphrase": set({ pass: "short" }),
    "no guest network": set({ guest: "off" }),
    "the access point beside the microwave": set({ place: "kitchen" }),
    "one access point, where the line comes in": set({ place: "door", second: "none" }),
  },
  seldom: {
    "one access point, in the middle of the front room": [set({ place: "front", second: "none" }), 0.4],
    "one access point, in the middle of the back room": [set({ place: "back", second: "none" }), 0.45],
    // Sound when the label printer gets the adapter; the printer that knows only WPA2 is the commoner kind.
    "WPA3 only": [set({ mode: "wpa3" }), 0.45],
    "no parts at all": [set({ second: "none", adapter: false }), 0.3],
    // Sound on days the budget pays for it and the label printer needs no adapter: one
    // access point in each room is the lecture's own fix. It fails on the rest.
    "always buy the second access point, at the far end": [(scn, s) => ({ ...s, adapter: false, second: farthest(scn, s.place) }), 0.3],
  },
  answers: {
    "the printer joins the network with the strongest signal": [at("office printer", strongest)],
    "the printer joins the guest network": [at("office printer", optionWith("guest"))],
    "add the printer by its address, without reserving it": [at("device list", optionWith("add"))],
    "add the printer by the router's address": [at("device list", optionWith("router"))],
    "give the visitor the office passphrase": [at("visitor", optionWith("office"))],
    "say no to the visitor": [at("visitor", optionWith("no"))],
  },
};
