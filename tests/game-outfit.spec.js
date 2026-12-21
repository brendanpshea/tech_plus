// What the standard checks (tests/run-kit.js) need to know about Outfit the Office: the
// shortcuts that must not give a full score. Used by tests/game-outfit.test.js and by
// `node tools/measure_run.js outfit`.
const O = require("../theme/games/outfit.js");

const ROWS = [0, 1, 2, 3, 4, O.HIRE];
const OPEN = { W: "openleaf", S: "openleaf", D: "freeshape", C: "openleaf" };
const none = () => Array(O.HIRE_PICKS).fill("none");
// The hire's picks from one product for each of the hire's tasks, padded with "none".
const hireRow = (picks) => { const u = [...new Set(picks.filter((o) => o !== "none"))].slice(0, O.HIRE_PICKS); return [...u, ...none()].slice(0, O.HIRE_PICKS); };
// Change every task's pick with f(scenario, person, kind, pick now); f returns the new pick.
// The hire's two picks become f's picks for the hire's tasks.
const cells = (f) => (scn, s) => ({
  ...s,
  plan: s.plan.map((row, p) => (p === O.HIRE
    ? hireRow(O.needsOf(scn, p).map((k) => f(scn, p, k, O.use(scn, s, p, k))))
    : row.map((o, i) => f(scn, p, O.needsOf(scn, p)[i], o)))),
});
const policy = (key, value) => (scn, s) => ({ ...s, [key]: value });
const drawer = (offer) => (scn, s) => ({ ...s, plan: s.plan.map((row, p) => (p === scn.drawer ? row.map((o, i) => (scn.people[p].needs[i] === "D" ? offer : o)) : row)) });
// Monthly, or one-time, for every task a paid product does. Both keep Cloudbench for the
// shared file, which needs document sharing.
const sharedFile = (scn, p, k) => scn.share.pair.includes(p) && k === scn.share.kind;
const MONTHLY = { quill_1: "quill_m", plotter_1: "plotter_m", tally: "quill_m" };
const ONCE = { quill_m: "quill_1", plotter_m: "plotter_1", cloud: "quill_1" };
const monthly = cells((scn, p, k, now) => MONTHLY[now] || now);
const once = cells((scn, p, k, now) => (sharedFile(scn, p, k) || (now === "cloud" && k === "C") ? now : ONCE[now] || now));
const answer = (id) => (p) => (p.options.some((o) => o.id === id) ? id : p.ideal);
// Open source for each task, except the shared file (which needs document sharing) and a
// drawing whose client file FreeShape does not open.
const openWhereItWorks = cells((sc, p, k, now) => {
  if (sharedFile(sc, p, k)) return now;
  if (k === "D" && !O.PRODUCTS.freeshape.opens.includes(sc.client.type)) return now;
  return OPEN[k];
});

module.exports = {
  codes: 120,
  questions: [2, 2],
  firstStars: 0,
  ROWS, cells,
  setups: (scn, best) => [policy("contract", best.setup.contract === "keep" ? "drop" : "keep")(scn, best.setup), policy("version", "all")(scn, best.setup)],
  randomSetup: (scn, r) => ({
    plan: ROWS.map((p) => (p === O.HIRE
      ? none().map(() => (r.chance(0.3) ? "none" : r.pick(O.PICKS)))
      : O.needsOf(scn, p).map((k) => (r.chance(0.15) ? "none" : r.pick([...O.PICKS, ...(p === scn.drawer && k === "D" ? ["pirate"] : [])]))))),
    version: r.pick(["all", "only", "stay"]),
    contract: r.pick(["drop", "keep"]),
    help: r.pick(["self", "plan"]),
  }),
  never: {
    "keep the copy installed with a friend's key": drawer("pirate"),
    "no software for the new hire": (scn, s) => ({ ...s, plan: s.plan.map((row, p) => (p === O.HIRE ? none() : row)) }),
    "open source for every job": cells((scn, p, k) => OPEN[k]),
    "the office suite, one-time, for all writing and sums": cells((scn, p, k, now) => (k === "W" || k === "S" ? "quill_1" : now)),
  },
  // A seldom limit is near the measured share (node tools/measure_run.js outfit). Each of
  // these is the right call on some codes: monthly beats one-time for a short stay and for
  // the person who needs version 2; Plotter Pro is right when the client sends .vsdx (half
  // the codes, and on some others where FreeShape's forum hours cost about as much), and
  // FreeShape when it sends .svg or .odg; the hire can use the same software as the person
  // who left when that person's suite (often OpenLeaf Office) also does the hire's work; staying on version 1 is harmless
  // when that person's product includes later versions; the contractor's seats are worth
  // keeping only when they pass to the hire; the support plan pays when several people use
  // open-source software that they need help with. Buying version 2 for everyone is not
  // listed: on the best plan no one else holds that product, so it costs nothing extra
  // there, though it does on a plan that gives many people the same product.
  seldom: {
    // The safe choice: one shared workspace that does everything. It is lean only where the
    // best plan already puts nearly everyone on it.
    "the online workspace for all writing, sums, and calls": [cells((scn, p, k, now) => (k !== "D" ? "cloud" : now)), 0.03],
    "open source wherever the files open, yourself for help": [(scn, s) => ({ ...openWhereItWorks(scn, s), help: "self" }), 0.08],
    "open source wherever the files open, with the support plan": [(scn, s) => ({ ...openWhereItWorks(scn, s), help: "plan" }), 0.08],
    "monthly for every paid product": [monthly, 0.5],
    "one-time for every paid product": [once, 0.4],
    "Plotter Pro, one-time, for the diagram work": [drawer("plotter_1"), 0.65],
    "FreeShape for the diagram work": [drawer("freeshape"), 0.6],
    "the hire gets the same software as the person who left": [(scn, s) => ({ ...s, plan: s.plan.map((row, p) => (p === O.HIRE ? hireRow(s.plan[scn.pat]) : row)) }), 0.3],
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
