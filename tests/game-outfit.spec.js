// What the standard checks (tests/run-kit.js) need to know about Outfit the Office: the
// shortcuts that must not give a full score. Used by tests/game-outfit.test.js and by
// `node tools/measure_run.js outfit`.
const O = require("../theme/games/outfit.js");

const ROWS = [0, 1, 2, 3, 4, O.HIRE];
const OPEN = { W: "openleaf", S: "openleaf", D: "freeshape", C: "opencall" };
// Change every cell of the plan with f(person, kind, offer now); f returns the new offer.
const cells = (f) => (scn, s) => ({ ...s, plan: s.plan.map((row, p) => Object.fromEntries(O.KINDS.map((k) => [k, f(scn, p, k, row[k])]))) });
const needs = (scn, p, k) => O.needsOf(scn, p).includes(k);
const policy = (key, value) => (scn, s) => ({ ...s, [key]: value });
const drawer = (offer) => (scn, s) => ({ ...s, plan: s.plan.map((row, p) => (p === scn.drawer ? { ...row, D: offer } : row)) });
const MONTHLY = { quill_1: "quill_m", plotter_1: "plotter_m" };
const ONCE = { quill_m: "quill_1", plotter_m: "plotter_1", pagewise: "quill_1", meet: "opencall" };
const answer = (id) => (p) => (p.options.some((o) => o.id === id) ? id : p.ideal);

module.exports = {
  codes: 120,
  questions: [2, 2],
  firstStars: 0,
  ROWS, cells,
  setups: (scn, best) => [policy("contract", best.setup.contract === "keep" ? "drop" : "keep")(scn, best.setup), policy("version", "all")(scn, best.setup)],
  randomSetup: (scn, r) => ({
    plan: ROWS.map((p) => Object.fromEntries(O.KINDS.map((k) => {
      const options = [...O.CHOICES[k], ...(p === scn.drawer && k === "D" ? ["pirate"] : [])];
      return [k, r.chance(needs(scn, p, k) ? 0.15 : 0.75) ? "none" : r.pick(options)];
    }))),
    version: r.pick(["all", "only", "stay"]),
    contract: r.pick(["drop", "keep"]),
    help: r.pick(["self", "plan"]),
  }),
  never: {
    "keep the copy installed with a friend's key": drawer("pirate"),
    "no software for the new hire": (scn, s) => ({ ...s, plan: s.plan.map((row, p) => (p === O.HIRE ? { W: "none", S: "none", D: "none", C: "none" } : row)) }),
    "open source for every job": cells((scn, p, k) => (needs(scn, p, k) ? OPEN[k] : "none")),
    "the office suite, one-time, for all writing and sums": cells((scn, p, k, now) => (needs(scn, p, k) && (k === "W" || k === "S") ? "quill_1" : now)),
    "every kind of software for everyone": cells((scn, p, k, now) => (now === "none" ? O.CHOICES[k][0] : now)),
  },
  // A seldom limit is near the measured share (node tools/measure_run.js outfit). Each of
  // these is the right call on some codes: monthly beats one-time for a short stay and for
  // the person who needs version 2; Plotter Pro is right when the client sends .vsdx (half
  // the codes), and FreeShape when it sends .svg or .odg; staying on version 1 is harmless
  // when that person's product includes later versions; the contractor's seats are worth
  // keeping only when they pass to the hire; the support plan pays when several people use
  // open-source software that they need help with. Buying version 2 for everyone is not
  // listed: on the best plan no one else holds that product, so it costs nothing extra
  // there, though it does on a plan that gives many people the same product.
  seldom: {
    // The safe choice: one shared workspace that does everything. It is lean only where the
    // best plan already puts nearly everyone on it.
    "the online workspace for all writing, sums, and calls": [cells((scn, p, k, now) => (needs(scn, p, k) && k !== "D" ? "cloud" : now)), 0.03],
    "open source wherever the files open, yourself for help": [(scn, s) => ({ ...cells((sc, p, k, now) => {
      if (!needs(sc, p, k) || now === "cloud") return now;
      if (k === "D" && p === sc.drawer && !O.PRODUCTS.freeshape.opens.includes(sc.client.type)) return now;
      return OPEN[k];
    })(scn, s), help: "self" }), 0.12],
    "open source wherever the files open, with the support plan": [(scn, s) => ({ ...cells((sc, p, k, now) => {
      if (!needs(sc, p, k) || now === "cloud") return now;
      if (k === "D" && p === sc.drawer && !O.PRODUCTS.freeshape.opens.includes(sc.client.type)) return now;
      return OPEN[k];
    })(scn, s), help: "plan" }), 0.18],
    "monthly wherever a product offers it": [cells((scn, p, k, now) => MONTHLY[now] || now), 0.75],
    "one-time wherever a product offers it": [cells((scn, p, k, now) => ONCE[now] || now), 0.45],
    "Plotter Pro, one-time, for the diagram work": [drawer("plotter_1"), 0.55],
    "FreeShape for the diagram work": [drawer("freeshape"), 0.6],
    "stay on the old version": [policy("version", "stay"), 0.85],
    "always drop the contractor's seats": [policy("contract", "drop"), 0.95],
    "always keep the contractor's seats": [policy("contract", "keep"), 0.6],
    "always buy the support plan": [policy("help", "plan"), 0.2],
    "never buy the support plan": [policy("help", "self"), 0.9],
  },
  answers: {
    "always install the friend's copy": [answer("install")],
    "always buy a seat": [answer("buy")],
    "always drive over": [answer("drive")],
    "always let the caller connect": [answer("caller")],
  },
};
