// Checks Be the OS for a Day (theme/games/osday.js): every game code has a clean day, the
// setup "as the last person left it" never is one, no one-idea shortcut reliably is one,
// the search's best day really is the best, the task manager's ideal answer is never
// beaten, and the same inputs always give the same day.
// Run: node --test tests/game-osday.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const Run = require("../theme/games/run.js");
const O = require("../theme/games/osday.js");

const codes = Array.from({ length: 120 }, (_, i) => Play.seedToCode(i * 977 + 3));
const games = codes.map((code) => {
  const scn = O.newScenario(code);
  return { scn, best: O.best(scn) };
});
const share = (f) => games.filter(f).length / games.length;
const day = (scn, setup, chooser) => O.play(scn, setup, [], chooser || O.ideal).totals;
const everyApp = (scn, on) => Object.fromEntries(scn.apps.map((a) => [a.id, on]));
const everyItem = (scn, choice) => scn.drive.items.map((item) => (typeof choice === "function" ? choice(item) : choice));

test("every game code has a clean day, and the target allows a little slack", () => {
  games.forEach(({ scn, best }) => {
    assert.equal(best.totals.lost.length, 0, scn.code);
    assert.equal(best.totals.unwanted.length, 0, scn.code);
    assert.equal(best.totals.minutes, scn.bestMinutes, scn.code);
    assert.ok(O.clean(scn, best.totals), scn.code);
    assert.equal(O.stars(scn, best.totals), O.MAX_STARS, scn.code);
    assert.ok(scn.par >= scn.bestMinutes + 5 && scn.par <= scn.bestMinutes * 1.25 + 6, `${scn.code}: par ${scn.par}, best ${scn.bestMinutes}`);
  });
});

test("the setup as the last person left it always loses work and lets unwanted software in", () => {
  games.forEach(({ scn }) => {
    const totals = day(scn, O.firstSetup(scn));
    assert.ok(totals.lost.length >= 2 && totals.unwanted.length === 1, scn.code);
    assert.ok(O.stars(scn, totals) <= 1, scn.code);
  });
  // On nearly every code it also keeps people waiting past the target, so it earns no stars.
  assert.ok(share(({ scn }) => O.stars(scn, day(scn, O.firstSetup(scn))) === 0) >= 0.9);
});

test("no setup chosen at random beats the search's best day", () => {
  games.slice(0, 30).forEach(({ scn, best }) => {
    const r = Play.rng("test", scn.code, "random");
    for (let i = 0; i < 400; i++) {
      const setup = {
        admin: [r.chance(0.5), r.chance(0.5), r.chance(0.5)],
        handover: r.pick(["out", "switch"]),
        startup: Object.fromEntries(scn.apps.map((a) => [a.id, r.chance(0.5)])),
        drive: scn.drive.items.map(() => r.pick(["keep", "remove", "move"])),
        update: r.pick(["off", "before", ...O.HOURS]),
      };
      const totals = day(scn, setup);
      assert.ok(O.worse(totals, best.totals) >= 0, `${scn.code}: a random setup beat the best day`);
    }
  });
});

test("a setup that differs from the best in one part is never better", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    const tries = [];
    for (let n = 0; n < 8; n++) tries.push({ ...best.setup, admin: [0, 1, 2].map((i) => Boolean((n >> i) & 1)) });
    ["off", "before", ...O.HOURS].forEach((update) => tries.push({ ...best.setup, update }));
    ["out", "switch"].forEach((handover) => {
      for (let n = 0; n < (1 << scn.apps.length); n++) {
        tries.push({ ...best.setup, handover, startup: Object.fromEntries(scn.apps.map((a, i) => [a.id, Boolean((n >> i) & 1)])) });
      }
    });
    scn.drive.items.forEach((_, i) => ["keep", "remove", "move"].forEach((choice) => {
      const drive = best.setup.drive.slice(); drive[i] = choice;
      tries.push({ ...best.setup, drive });
    }));
    tries.forEach((setup) => assert.ok(O.worse(day(scn, setup), best.totals) >= 0, scn.code));
  });
});

// One-idea shortcuts. Each takes the best setup and overrides one part of it, which is
// kinder to the shortcut than a student's real first try would be.
const never = {
  "everyone an administrator": (scn, s) => ({ ...s, admin: [true, true, true] }),
  "no administrator at the desk": (scn, s) => ({ ...s, admin: [false, false, false] }),
  "remove every item not opened for months": (scn, s) => ({ ...s, drive: everyItem(scn, (i) => (/month|year/.test(i.last) ? "remove" : "keep")) }),
  "remove every item": (scn, s) => ({ ...s, drive: everyItem(scn, "remove") }),
  "keep every item": (scn, s) => ({ ...s, drive: everyItem(scn, "keep") }),
  "move every item": (scn, s) => ({ ...s, drive: everyItem(scn, "move") }),
  "put the update off": (scn, s) => ({ ...s, update: "off" }),
};
const seldom = {
  "every app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, true) }), 0.25],
  "no app at sign-in": [(scn, s) => ({ ...s, startup: everyApp(scn, false) }), 0.25],
  "always switch users": [(scn, s) => ({ ...s, handover: "switch" }), 0.4],
  "the update before opening": [(scn, s) => ({ ...s, update: "before" }), 0.6],
  "the update at the first quiet hour": [(scn, s) => ({ ...s, update: O.HOURS.find((h) => scn.diary[h] === "quiet") }), 0.8],
};

test("shortcuts in the setup that never give a clean day", () => {
  Object.entries(never).forEach(([name, change]) => {
    games.forEach(({ scn, best }) => assert.ok(!O.clean(scn, day(scn, change(scn, best.setup))), `${scn.code}: ${name}`));
  });
});

test("shortcuts in the setup that work only on some game codes", () => {
  Object.entries(seldom).forEach(([name, [change, limit]]) => {
    const works = share(({ scn, best }) => O.clean(scn, day(scn, change(scn, best.setup))));
    assert.ok(works <= limit, `${name}: clean on ${Math.round(works * 100)}% of codes`);
  });
  // Signing out is the safer hand-over, but it is not always the best one.
  assert.ok(share(({ best }) => best.setup.handover === "switch") >= 0.08);
});

// Shortcuts at the questions a run asks. The setup is the best one, with nobody an
// administrator for the two that concern the OS's question.
const biggest = (pending, column) => {
  const rows = pending.table.rows.slice(0, -1);
  const top = rows.reduce((a, row) => (parseFloat(row[column]) > parseFloat(a[column]) ? row : a));
  return pending.options.find((o) => o.label === `End task: ${top[0]}`).id;
};
const answers = {
  "always wait": [(p) => (p.table ? "wait" : p.ideal), false],
  "always restart": [(p) => (p.table ? "restart" : p.ideal), false],
  "always ask them to save": [(p) => (p.table ? "save" : p.ideal), false],
  "always end the task using the most memory": [(p) => (p.table ? biggest(p, 3) : p.ideal), false],
  "always end the task using the most CPU": [(p) => (p.table ? biggest(p, 2) : p.ideal), false],
  "always approve": [(p) => (p.table ? p.ideal : "approve"), true],
  "always refuse": [(p) => (p.table ? p.ideal : "refuse"), true],
};

test("shortcuts at the run's questions fall short", () => {
  Object.entries(answers).forEach(([name, [chooser, nobody]]) => {
    const works = share(({ scn, best }) => {
      const setup = nobody ? { ...best.setup, admin: [false, false, false] } : best.setup;
      const ideal = day(scn, setup);
      return O.worse(day(scn, setup, chooser), ideal) <= 0;
    });
    assert.ok(works <= 0.1, `${name}: as good as the ideal answers on ${Math.round(works * 100)}% of codes`);
  });
});

test("no single different answer beats the ideal answer to a question", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [best.setup, { ...best.setup, admin: [false, false, false] }, O.firstSetup(scn)].forEach((setup) => {
      const asked = [];
      const ideal = O.play(scn, setup, [], (p) => { asked.push(p); return p.ideal; }).totals;
      asked.forEach((pending, at) => pending.options.forEach((option) => {
        let call = 0;
        const totals = O.play(scn, setup, [], (p) => (call++ === at ? option.id : p.ideal)).totals;
        assert.ok(O.worse(totals, ideal) >= 0, `${scn.code}: "${option.label}" beat the ideal answer at "${pending.title}"`);
      }));
    });
  });
});

test("every question has its ideal answer among its options, and a run asks 2 to 12", () => {
  games.forEach(({ scn, best }) => {
    [best.setup, O.firstSetup(scn), { ...best.setup, admin: [false, false, false] }].forEach((setup) => {
      let count = 0;
      O.play(scn, setup, [], (p) => {
        count += 1;
        assert.ok(p.options.some((o) => o.id === p.ideal), `${scn.code}: ${p.title}`);
        assert.ok(p.text.length > 0 && p.title.length > 0);
        return p.ideal;
      });
      assert.ok(count >= 2 && count <= 12, `${scn.code}: ${count} questions`);
    });
  });
});

test("the task manager never names the answer: the person says only what they noticed", () => {
  games.forEach(({ scn }) => {
    O.play(scn, O.firstSetup(scn), [], (p) => {
      if (p.table) assert.ok(!/end task|restart|not responding|memory|CPU/i.test(p.text), `${scn.code}: ${p.text}`);
      return p.ideal;
    });
  });
});

test("the same code, setup, and choices always give the same day", () => {
  games.slice(0, 20).forEach(({ scn }) => {
    const again = O.newScenario(scn.code);
    assert.deepEqual(JSON.parse(JSON.stringify(again)), JSON.parse(JSON.stringify(scn)));
    const setup = O.firstSetup(scn);
    const whole = Run.runAll(O, scn, setup, O.ideal);
    assert.deepEqual(O.play(scn, setup, whole.choices), { log: whole.log, pending: null, done: true, totals: whole.totals });
    assert.deepEqual(O.play(scn, setup, [], O.ideal).totals, whole.totals);
  });
});

test("a run stops at a question until it is answered, and its log only grows", () => {
  const { scn } = games[0];
  const setup = { ...O.firstSetup(scn), admin: [false, false, false] };
  let choices = [];
  let before = 0;
  for (let i = 0; i < 30; i++) {
    const result = O.play(scn, setup, choices);
    assert.ok(result.log.length >= before);
    before = result.log.length;
    if (result.done) return;
    assert.ok(result.pending && result.totals === null);
    choices = [...choices, result.pending.options[0].id];
  }
  assert.fail("the run did not end");
});

test("the day's sums follow the stated rules", () => {
  games.slice(0, 40).forEach(({ scn, best }) => {
    // Memory: the OS, plus every app started or opened, plus what switched users left open.
    const all = { handover: "switch", startup: everyApp(scn, true) };
    const each = scn.os + scn.apps.reduce((sum, a) => sum + a.gb, 0);
    assert.deepEqual(O.sessions(scn, all).map((s) => s.total), [each, 2 * each - scn.os, 3 * each - 2 * scn.os]);
    const out = O.sessions(scn, { handover: "out", startup: everyApp(scn, false) });
    out.forEach((s, p) => assert.equal(s.total, scn.os + scn.apps.filter((a) => a.users.includes(p)).reduce((sum, a) => sum + a.gb, 0)));
    // The drive: a save needs that much free space.
    const free = scn.drive.free + scn.drive.items.reduce((sum, item, i) => sum + (best.setup.drive[i] === "keep" ? 0 : item.gb), 0);
    assert.ok(free >= scn.drive.save.gb, scn.code);
    assert.ok(scn.drive.free < scn.drive.save.gb, scn.code);
    // Every lost thing and every unwanted app is explained by a line in the log.
    const first = Run.runAll(O, scn, O.firstSetup(scn), O.ideal);
    assert.ok(first.log.filter((l) => l.kind === "bad").length >= first.totals.unwanted.length + 1);
    first.log.forEach((line) => assert.ok(line.time >= 8 * 60 && line.time <= 17 * 60 + 30 && line.text.length > 0));
  });
});

test("the completion code carries the stars", () => {
  const code = Play.completionCode(O.KIND, "K7QF", 3);
  assert.deepEqual(Play.readCompletion(O.KIND, code), { code: "K7QF", score: 3 });
  assert.equal(O.describeScore(3), "3 of 3 stars, a clean day");
});

test("the log's times never go backwards", () => {
  games.slice(0, 60).forEach(({ scn, best }) => {
    [O.firstSetup(scn), best.setup, { ...best.setup, admin: [false, false, false], handover: "switch" }].forEach((setup, k) => {
      const log = O.play(scn, setup, [], (p) => p.options[k % p.options.length].id).log;
      log.forEach((line, i) => assert.ok(i === 0 || line.time >= log[i - 1].time, scn.code));
    });
  });
});
