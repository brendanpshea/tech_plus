// What the standard checks (tests/run-kit.js) need to know about Be the OS for a Day:
// the shortcuts that must not give a clean day. Used by tests/game-osday.test.js and by
// `node tools/measure_run.js osday`.
const O = require("../theme/games/osday.js");

const everyApp = (scn, on) => Object.fromEntries(scn.apps.map((a) => [a.id, on]));
const everyItem = (scn, choice) => scn.drive.items.map((item) => (typeof choice === "function" ? choice(item) : choice));
const nobody = (scn, s) => ({ ...s, admin: [false, false, false] });
// The task whose number in a column of the task manager is biggest.
const biggest = (pending, column) => {
  const rows = pending.table.rows.slice(0, -1);
  const top = rows.reduce((a, row) => (parseFloat(row[column]) > parseFloat(a[column]) ? row : a));
  return pending.options.find((o) => o.label === `End task: ${top[0]}`).id;
};

module.exports = {
  codes: 120,
  questions: [2, 12],
  firstStars: 1,
  everyApp, everyItem,
  setups: (scn, best) => [nobody(scn, best.setup), { ...nobody(scn, best.setup), handover: "switch" }],
  randomSetup: (scn, r) => ({
    admin: [r.chance(0.5), r.chance(0.5), r.chance(0.5)],
    handover: r.pick(["out", "switch"]),
    startup: Object.fromEntries(scn.apps.map((a) => [a.id, r.chance(0.5)])),
    drive: scn.drive.items.map(() => r.pick(["keep", "remove", "move"])),
    update: r.pick(["off", "before", ...O.HOURS]),
  }),
  never: {
    "everyone an administrator": (scn, s) => ({ ...s, admin: [true, true, true] }),
    "no administrator at the desk": nobody,
    "remove every item not opened for months": (scn, s) => ({ ...s, drive: everyItem(scn, (i) => (/month|year/.test(i.last) ? "remove" : "keep")) }),
    "remove every item": (scn, s) => ({ ...s, drive: everyItem(scn, "remove") }),
    "keep every item": (scn, s) => ({ ...s, drive: everyItem(scn, "keep") }),
    "move every item": (scn, s) => ({ ...s, drive: everyItem(scn, "move") }),
    "put the update off": (scn, s) => ({ ...s, update: "off" }),
  },
  seldom: {
    "every app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, true) }), 0.3],
    "no app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, false) }), 0.1],
    "always switch users": [(scn, s) => ({ ...s, handover: "switch" }), 0.4],
    "the update before opening": [(scn, s) => ({ ...s, update: "before" }), 0.6],
    "the update at the first quiet hour": [(scn, s) => ({ ...s, update: O.HOURS.find((h) => scn.diary[h] === "quiet") }), 0.8],
  },
  answers: {
    "always wait": [(p) => (p.table ? "wait" : p.ideal)],
    "always restart": [(p) => (p.table ? "restart" : p.ideal)],
    "always ask them to save": [(p) => (p.table ? "save" : p.ideal)],
    "always end the task using the most memory": [(p) => (p.table ? biggest(p, 3) : p.ideal)],
    "always end the task using the most CPU": [(p) => (p.table ? biggest(p, 2) : p.ideal)],
    "always approve": [(p) => (p.table ? p.ideal : "approve"), 0.1, nobody],
    "always refuse": [(p) => (p.table ? p.ideal : "refuse"), 0.1, nobody],
  },
};
