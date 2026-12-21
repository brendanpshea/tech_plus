// What the standard checks (tests/run-kit.js) need to know about Clean Up the Shared Drive:
// the shortcuts that must not give a clean run. Used by tests/game-tidy.test.js and by
// `node tools/measure_run.js tidy`.
const T = require("../theme/games/tidy.js");

const each = (items, f) => Object.fromEntries(items.map((x) => [x.id, f(x)]));
const archiveBy = (f) => (scn, s) => ({ ...s, archive: each(scn.reports, f) });
const compressBy = (f) => (scn, s) => ({ ...s, compress: each(scn.room, f) });
const permsAre = (p) => (scn, s) => ({ ...s, perms: { ...s.perms, ...p } });
const SHRINKS = ["txt", "docx", "xlsx"];
const byId = (scn, id) => scn.room.find((f) => f.id === id);

module.exports = {
  codes: 120,
  questions: [2, 4],
  firstStars: 0,
  each,
  setups: (scn, best) => [{ ...best.setup, perms: { ...best.setup.perms, staff: "read" } }],
  randomSetup: (scn, r) => ({
    showHidden: r.chance(0.5),
    archive: each(scn.reports, () => r.chance(0.5)),
    photo: { file: r.pick(["none", ...scn.photo.files.filter((f) => f.ext === "txt").map((f) => f.name)]), ext: r.pick(["txt", "jpg", "docx", "mp3", "zip"]) },
    compress: each(scn.room, () => r.chance(0.5)),
    perms: Object.fromEntries(scn.perms.entries.map((e) => [e.id, r.pick(["none", "read", "write", "deny"])])),
  }),
  never: {
    "archive every file with an old year in its name": archiveBy((f) => /20(2[0-5])/.test(f.name) || f.old),
    "archive every file": archiveBy(() => true),
    "archive nothing": archiveBy(() => false),
    "archive by date but skip the hidden file": archiveBy((f) => f.old && !f.hidden),
    "leave the photo alone": (scn, s) => ({ ...s, photo: { file: "none", ext: "txt" } }),
    "change the photo to the wrong kind of file": (scn, s) => ({ ...s, photo: { file: scn.photo.target, ext: "docx" } }),
    "change a real text file to a picture": (scn, s) => ({ ...s, photo: { file: scn.photo.files.find((f) => f.ext === "txt" && f.name !== scn.photo.target).name, ext: "jpg" } }),
    "compress every file": compressBy(() => true),
    "compress nothing": compressBy(() => false),
    "compress the three biggest files": (scn, s) => {
      const top = scn.room.slice().sort((a, b) => b.mb - a.mb).slice(0, 3).map((f) => f.id);
      return { ...s, compress: each(scn.room, (f) => top.includes(f.id)) };
    },
    "compress every file but the one in use": compressBy((f) => !f.stuck),
    "leave the invoices as found": (scn, s) => ({ ...s, perms: { ...scn.perms.found } }),
    "deny changes to Staff": permsAre({ staff: "deny" }),
    "read only for everyone": permsAre({ accounts: "read", staff: "read", sales: "read", user: "read" }),
    "change the groups but not the person's own entry": permsAre({ user: "write" }),
    "no access except Accounts": permsAre({ staff: "none", sales: "none", user: "none" }),
  },
  seldom: {
    "compress every document, spreadsheet, and text file": [compressBy((f) => SHRINKS.includes(f.ext)), 0.5],
    "compress the files by size, biggest document first": [(scn, s) => {
      const docs = scn.room.filter((f) => SHRINKS.includes(f.ext)).sort((a, b) => b.mb - a.mb);
      let sum = 0; const take = [];
      docs.forEach((f) => { if (sum < scn.target) { take.push(f.id); sum += T.saves(f); } });
      return { ...s, compress: each(scn.room, (f) => take.includes(f.id)) };
    }, 0.5],
    "change the first text file in the list": [(scn, s) => ({ ...s, photo: { file: scn.photo.files.find((f) => f.ext === "txt").name, ext: "jpg" } }), 0.35],
  },
  answers: {
    "always ask the person to save": [(p) => (p.table ? "ask" : p.ideal)],
    "always wait": [(p) => (p.table ? "wait" : p.ideal)],
    "always leave the file": [(p) => (p.table ? "leave" : p.ideal)],
    "always end the task holding the file": [(p) => (p.table ? "end:h" : p.ideal)],
    "always end the first task in the list": [(p) => (p.table ? p.options.find((o) => o.label === `End task: ${p.table.rows[0][0]}`).id : p.ideal)],
    "always end the print spooler": [(p) => "end:d2"],
  },
};
