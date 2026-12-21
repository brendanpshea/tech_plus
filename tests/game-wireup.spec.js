// What the standard checks (tests/run-kit.js) need to know about Wire Up the Office: the
// shortcuts that must not give a full score. Used by tests/game-wireup.test.js and by
// `node tools/measure_run.js wireup`.
const W = require("../theme/games/wireup.js");

const plan = (pick) => (scn, s) => ({ ...s, plan: pick(scn).id });
const ok = (scn, p) => W.serviceOk(p, scn.need, scn.backup);
// Every room cabled one way. `kind(room, choice)` gives the new kind; the route stays.
const cables = (kind, route) => (scn, s) => ({
  ...s,
  rooms: Object.fromEntries(scn.rooms.map((room) => {
    const was = s.rooms[room.id];
    const short = room.routes.reduce((a, b) => (b.m < a.m ? b : a)).id;
    return [room.id, { route: route === "shortest" ? short : was.route, kind: kind(room, was) }];
  })),
});
const copper = (k) => (room, was) => (was.kind === "fiber" ? was.kind : k);
// The smallest switch whose ports cover today's wired devices and nothing more.
function snug(scn, s) {
  const need = W.wiring(scn, { ...s, sw: "s16" });
  const used = need.ports - need.free;
  const ids = ["none", "s5", "s8", "s16"];
  const fits = ids.find((sw) => {
    const w = W.wiring(scn, { ...s, sw: sw === "s8" && s.sw === "s8sfp" ? "s8sfp" : sw });
    return w.ports >= used;
  });
  return { ...s, sw: fits === "s8" && s.sw === "s8sfp" ? "s8sfp" : fits };
}

module.exports = {
  codes: 120,
  questions: [3, 3],
  firstStars: 0,
  setups: (scn, best) => [{ ...best.setup, sw: "none" }, { ...best.setup, edge: "sep", tester: false }],
  randomSetup: (scn, r) => ({
    plan: r.pick(scn.plans).id,
    edge: r.pick(Object.keys(W.EDGES)),
    sw: r.pick(Object.keys(W.PORTS)),
    rooms: Object.fromEntries(scn.rooms.map((room) => [room.id, { route: r.pick(room.routes).id, kind: r.pick(["ready", "crimp", "fiber"]) }])),
    tester: r.chance(0.5),
  }),
  never: {
    "the combined box and nothing else": (scn, s) => ({ ...s, sw: "none" }),
    "no firewall": (scn, s) => ({ ...s, edge: "sepNoFw" }),
    "the cheapest plan": plan((scn) => scn.plans[0]),
    "the dearest plan": plan((scn) => scn.plans[scn.plans.length - 1]),
    "the cheapest plan with enough download": plan((scn) => scn.plans.find((p) => p.down >= scn.need.down) || scn.plans[0]),
    "copper on the shortest route to every room": cables(() => "crimp", "shortest"),
    "fiber to every room": cables(() => "fiber"),
    "cable from the reel everywhere, and no tester": (scn, s) => ({ ...cables((room, was) => (room.devices.includes(scn.crossed) ? "crimp" : copper("crimp")(room, was)))(scn, s), tester: false }),
  },
  // Each "seldom" idea is sound on some days, and the limit sits just above its measured share:
  //   never test: right when the bad cable is not one you make, or once a run has shown
  //     which it is and a ready-made cable for that room costs less than the tester;
  //   always test: the careful habit, too dear on the days above;
  //   ready-made everywhere: right when few cables are made on site;
  //   16 ports, the SFP slot, separate boxes: right when the desks, the far room, or a
  //     fiber line need them;
  //   the fastest plan, or the cheapest plan for the morning and the calls: right when the
  //     backup happens to fit, or nothing cheaper sends it in time;
  //   no spare port: right when the switch's size leaves room for what arrives.
  seldom: {
    "never test a cable": [(scn, s) => ({ ...s, tester: false }), 0.55],
    "always test the cables": [(scn, s) => ({ ...s, tester: true }), 0.5],
    "ready-made cable everywhere": [(scn, s) => ({ ...cables(copper("ready"))(scn, s), tester: false }), 0.1],
    "the 16-port switch": [(scn, s) => ({ ...s, sw: "s16" }), 0.3],
    "the switch with the SFP slot": [(scn, s) => ({ ...s, sw: "s8sfp" }), 0.5],
    "separate boxes": [(scn, s) => ({ ...s, edge: "sep" }), 0.4],
    "the fastest download": [plan((scn) => scn.plans.reduce((a, b) => (b.down > a.down || (b.down === a.down && b.price < a.price) ? b : a))), 0.1],
    "the cheapest plan that passes the morning and the calls": [plan((scn) => scn.plans.find((p) => p.down >= scn.need.down && p.up >= scn.need.callUp && p.delay !== "high" && !p.radio) || scn.plans[0]), 0.25],
    "a switch with no spare port": [snug, 0.35],
    "the cheapest working plan, everything else ready-made with a 16-port switch": [(scn, s) => ({ ...cables(copper("ready"))(scn, s), sw: "s16", tester: false }), 0.05],
  },
  answers: {
    "always push the cable back in": [(p) => "reseat"],
    "always check the power": [(p) => "power"],
    "always open the outage page": [(p) => "outage"],
    "always restart": [(p) => "restart"],
    "one person: the cable; everyone: the outage page": [(p) => (/Mine works/.test(p.text) ? "reseat" : "outage")],
    "one person: the cable; everyone: the power": [(p) => (/Mine works/.test(p.text) ? "reseat" : "power")],
  },
};
