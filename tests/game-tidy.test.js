// Checks Clean Up the Shared Drive (theme/games/tidy.js). The standard checks of a run game
// come from tests/run-kit.js with the shortcuts in tests/game-tidy.spec.js; the tests
// written here are the ones only this game has.
// Run: node --test tests/game-tidy.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const T = require("../theme/games/tidy.js");
const kit = require("./run-kit.js");
const spec = require("./game-tidy.spec.js");

const { games, day, share } = kit.check(T, spec);
const SHRINKS = ["txt", "docx", "xlsx"];

test("the minutes target is the best run's minutes plus a little slack", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.minutes, scn.bestMinutes, scn.code);
    assert.ok(scn.par >= scn.bestMinutes + 3 && scn.par <= scn.bestMinutes * 1.1 + 4, `${scn.code}: par ${scn.par}, best ${scn.bestMinutes}`);
  });
});

test("the office manager's first plan never earns a star, and does damage", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, T.firstSetup(scn));
    assert.equal(T.stars(scn, totals), 0, scn.code);
    assert.ok(totals.lost.length >= 1 && totals.missed.length >= 2, scn.code);
  });
});

test("the old files are decided by the date, and a name can say the opposite", () => {
  games.forEach(({ scn }) => {
    scn.reports.forEach((f) => assert.equal(f.old, f.date.y < T.YEAR, `${scn.code}: ${f.name}`));
    assert.ok(scn.reports.some((f) => !f.old && /20(2[0-5])/.test(f.name)), `${scn.code}: no name with an old year and a new date`);
    assert.ok(scn.reports.filter((f) => f.hidden).length === 1 && scn.reports.find((f) => f.hidden).old, scn.code);
    // No date is close to the cut-off: old ones end by October 2025, new ones start in February 2026.
    scn.reports.forEach((f) => assert.ok(f.old ? f.date.y < 2025 || f.date.m <= 10 : f.date.m >= 2, `${scn.code}: ${f.name}`));
  });
});

test("the space target follows the compression rule, with a gap of at least 20%", () => {
  games.forEach(({ scn }) => {
    const docs = scn.room.filter((f) => SHRINKS.includes(f.ext));
    docs.forEach((f) => assert.equal(T.saves(f), Math.floor(f.mb * T.SAVES.shrinks)));
    scn.room.filter((f) => !SHRINKS.includes(f.ext)).forEach((f) => assert.equal(T.saves(f), Math.floor(f.mb * T.SAVES.hardly)));
    const stuck = scn.room.find((f) => f.stuck);
    const others = docs.filter((f) => f !== stuck).reduce((s, f) => s + T.saves(f), 0);
    assert.ok(scn.target >= others * 1.2, `${scn.code}: the target can be reached without the file in use`);
    assert.ok(scn.target <= docs.reduce((s, f) => s + T.saves(f), 0) / 1.2, scn.code);
    // The videos and the zip together never reach the target: compressing them is no route.
    assert.ok(scn.room.filter((f) => !SHRINKS.includes(f.ext)).reduce((s, f) => s + T.saves(f), 0) < scn.target / 2, scn.code);
  });
  // On some days the file someone opens is not needed, and on some it is.
  assert.ok(share(({ scn, best }) => best.setup.compress[scn.room.find((f) => f.asked).id]) > 0.1);
  assert.ok(share(({ scn, best }) => !best.setup.compress[scn.room.find((f) => f.asked).id]) > 0.3);
});

test("permissions follow slide 18's method: own entry, plus every group, and a deny wins", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const p = (v) => ({ accounts: v, sales: v, staff: v, user: v });
    assert.ok(T.access(scn, p("none")).every((a) => !a.read && !a.write), scn.code);
    assert.ok(T.access(scn, p("write")).every((a) => a.read && a.write), scn.code);
    assert.ok(T.access(scn, p("deny")).every((a) => !a.read && !a.write), scn.code);
    // A deny entry on Staff stops Accounts from changing the folder, whatever else allows it.
    assert.ok(T.access(scn, { ...p("write"), staff: "deny" }).every((a) => !a.write), scn.code);
    // The person with an entry of their own gets write from it, though no group allows it.
    const own = scn.perms.entries.find((e) => e.id === "user").person;
    const only = T.access(scn, { accounts: "none", sales: "none", staff: "none", user: "write" });
    only.forEach((a, i) => assert.equal(a.write, i === own, scn.code));
    assert.ok(T.permsOk(scn, best.setup.perms) && T.permChanges(scn, best.setup.perms) <= 4, scn.code);
    assert.ok(!T.permsOk(scn, scn.perms.found), scn.code);
  });
});

test("the file in use: one person's unsaved work and one stopped process, and the table does not say which to end", () => {
  games.forEach(({ scn }) => {
    const kinds = [scn.conflicts.archive.kind, scn.conflicts.room.kind].sort();
    assert.deepEqual(kinds, ["person", "stopped"], scn.code);
    T.play(scn, T.firstSetup(scn), [], (p) => {
      assert.ok(!/unsaved|not saved|end the task|diagnos/i.test(p.table.rows.map((r) => r.join(" ")).join(" ")), `${scn.code}: ${p.title}`);
      assert.ok(!/stopped responding|should|must/i.test(p.text), `${scn.code}: ${p.text}`);
      assert.equal(p.table.rows.length, 4);
      assert.ok(p.options.every((o) => o.label.length > 0));
      return p.ideal;
    });
  });
});

test("every kind of damage and every missed job is explained by a line in the log", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [T.firstSetup(scn), best.setup, { ...best.setup, archive: spec.each(scn.reports, () => true), photo: { file: "none", ext: "txt" } }].forEach((setup) => {
      const run = T.play(scn, setup, [], T.ideal);
      const bad = run.log.filter((l) => l.kind === "bad").length;
      assert.ok(bad >= run.totals.missed.length + (run.totals.lost.length ? 1 : 0), scn.code);
      run.log.forEach((line) => assert.ok(line.time >= 8 * 60 && line.time <= 17 * 60 + 60, `${scn.code}: ${line.text}`));
    });
  });
});

test("the game's words are plain: no em dash, no cause named by a person", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const run = T.play(scn, T.firstSetup(scn), [], T.ideal);
    const text = [T.brief(scn), ...T.goals(scn), ...run.log.map((l) => l.text), ...Object.values(T.RULES)].join("\n");
    assert.ok(!/\u2014/.test(text), scn.code);
    // The goals name what a person cannot do, never the file or the cause.
    T.goals(scn).forEach((g) => assert.ok(!/extension|\.txt|compress|permission|hidden/i.test(g), g));
  });
});
