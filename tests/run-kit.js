// The standard checks for a build-run-revise game on the shared shell (theme/games/run.js).
// A game's test file is two lines:
//   const kit = require("./run-kit.js");
//   kit.check(require("../theme/games/<kind>.js"), require("./game-<kind>.spec.js"));
// and its spec file says which shortcuts must fail. See docs/games.md, "Building a run game".
//
// Beyond the shell's contract (run.js), the kit needs the game to export:
//   best(scenario)          { setup, totals } of the best run, found by search
//   clean(scenario, totals) true for a full-score run
//   worse(a, b)             < 0 when totals a are better than b, 0 when equal, > 0 when worse
// and every question a run asks to carry `ideal`, the id of its best option.
//
// A spec is:
//   codes        how many game codes to play (default 120)
//   questions    [fewest, most] questions in one run (default [0, 12])
//   firstStars   the most stars the first setup may earn on any code (default MAX_STARS - 1)
//   setups(scenario, best)        setups to play besides the first and the best (default none)
//   randomSetup(scenario, r)      any legal setup, drawn with the seeded r (play.js rng)
//   never        { name: (scenario, bestSetup) => setup }   never gives a full score
//   seldom       { name: [(scenario, bestSetup) => setup, limit] }   full score on at most
//                that share of codes
//   answers      { name: [chooser, limit, setupOf] }   a chooser(pending) that answers the
//                run's questions by one fixed idea; it may match the ideal answers on at
//                most `limit` of codes (default 0.1). setupOf(scenario, bestSetup) picks the
//                setup it is played on (default the best setup).
// A shortcut starts from the best setup and overrides one part, which is kinder to the
// shortcut than a student's real first try would be.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const Run = require("../theme/games/run.js");

const ideal = (pending) => pending.ideal;

function prepare(G, spec) {
  const codes = Array.from({ length: spec.codes || 120 }, (_, i) => Play.seedToCode(i * 977 + 3));
  const games = codes.map((code) => { const scn = G.newScenario(code); return { scn, best: G.best(scn) }; });
  const day = (scn, setup, chooser) => G.play(scn, setup, [], chooser || ideal).totals;
  const share = (f) => games.filter(f).length / games.length;
  const setups = (scn, best) => [G.firstSetup(scn), best.setup, ...(spec.setups ? spec.setups(scn, best) : [])];
  return { games, day, share, setups };
}

// The share of codes on which each shortcut gives a full score (or, for an answer
// shortcut, does as well as the ideal answers). tools/measure_run.js prints this.
function measure(G, spec) {
  const { games, day, share } = prepare(G, spec);
  const rows = [];
  const full = (change) => share(({ scn, best }) => G.clean(scn, day(scn, change(scn, best.setup))));
  rows.push(["the first setup", full((scn) => G.firstSetup(scn)), 0]);
  Object.entries(spec.never || {}).forEach(([name, change]) => rows.push([name, full(change), 0]));
  Object.entries(spec.seldom || {}).forEach(([name, [change, limit]]) => rows.push([name, full(change), limit]));
  Object.entries(spec.answers || {}).forEach(([name, [chooser, limit, setupOf]]) => rows.push([`answers: ${name}`, share(({ scn, best }) => {
    const setup = setupOf ? setupOf(scn, best.setup) : best.setup;
    return G.worse(day(scn, setup, chooser), day(scn, setup)) <= 0;
  }), limit === undefined ? 0.1 : limit]));
  const stars = games.map(({ scn }) => G.stars(scn, day(scn, G.firstSetup(scn))));
  const asked = games.map(({ scn, best }) => Run.runAll(G, scn, best.setup, ideal).choices.length);
  return { rows, firstStars: stars.reduce((a, b) => a + b, 0) / stars.length, questions: [Math.min(...asked), Math.max(...asked)], codes: games.length };
}

function check(G, spec) {
  const kit = prepare(G, spec);
  const { games, day, share, setups } = kit;
  const [fewest, most] = spec.questions || [0, 12];

  test(`${G.KIND}: every game code has a full-score run`, () => {
    games.forEach(({ scn, best }) => {
      assert.ok(G.clean(scn, best.totals), scn.code);
      assert.equal(G.stars(scn, best.totals), G.MAX_STARS, scn.code);
      assert.deepEqual(day(scn, best.setup), best.totals, scn.code);
    });
  });

  test(`${G.KIND}: the first setup never earns a full score`, () => {
    const cap = spec.firstStars === undefined ? G.MAX_STARS - 1 : spec.firstStars;
    games.forEach(({ scn }) => {
      const totals = day(scn, G.firstSetup(scn));
      assert.ok(!G.clean(scn, totals) && G.stars(scn, totals) <= cap, scn.code);
    });
  });

  if (spec.randomSetup) test(`${G.KIND}: no setup chosen at random beats the search's best run`, () => {
    games.slice(0, 30).forEach(({ scn, best }) => {
      const r = Play.rng("test", scn.code, "random");
      for (let i = 0; i < 400; i++) {
        assert.ok(G.worse(day(scn, spec.randomSetup(scn, r)), best.totals) >= 0, `${scn.code}: a random setup beat the best run`);
      }
    });
  });

  test(`${G.KIND}: one-idea shortcuts in the setup never, or seldom, give a full score`, () => {
    Object.entries(spec.never || {}).forEach(([name, change]) => {
      games.forEach(({ scn, best }) => assert.ok(!G.clean(scn, day(scn, change(scn, best.setup))), `${scn.code}: ${name}`));
    });
    Object.entries(spec.seldom || {}).forEach(([name, [change, limit]]) => {
      const works = share(({ scn, best }) => G.clean(scn, day(scn, change(scn, best.setup))));
      assert.ok(works <= limit, `${name}: full score on ${Math.round(works * 100)}% of codes`);
    });
  });

  test(`${G.KIND}: one-idea shortcuts at the run's questions fall short`, () => {
    Object.entries(spec.answers || {}).forEach(([name, [chooser, limit, setupOf]]) => {
      const works = share(({ scn, best }) => {
        const setup = setupOf ? setupOf(scn, best.setup) : best.setup;
        return G.worse(day(scn, setup, chooser), day(scn, setup)) <= 0;
      });
      assert.ok(works <= (limit === undefined ? 0.1 : limit), `${name}: as good as the ideal answers on ${Math.round(works * 100)}% of codes`);
    });
  });

  test(`${G.KIND}: each question has its ideal answer among its options, and no other answer beats it`, () => {
    games.slice(0, 60).forEach(({ scn, best }) => setups(scn, best).forEach((setup) => {
      const asked = [];
      const base = G.play(scn, setup, [], (p) => { asked.push(p); return p.ideal; }).totals;
      assert.ok(asked.length >= fewest && asked.length <= most, `${scn.code}: ${asked.length} questions`);
      asked.forEach((pending, at) => {
        assert.ok(pending.title && pending.text && pending.options.some((o) => o.id === pending.ideal), `${scn.code}: ${pending.title}`);
        pending.options.forEach((option) => {
          let call = 0;
          const totals = G.play(scn, setup, [], (p) => (call++ === at ? option.id : p.ideal)).totals;
          assert.ok(G.worse(totals, base) >= 0, `${scn.code}: "${option.label}" beat the ideal answer at "${pending.title}"`);
        });
      });
    }));
  });

  test(`${G.KIND}: the same code, setup, and answers always give the same run`, () => {
    games.slice(0, 20).forEach(({ scn }) => {
      assert.deepEqual(JSON.parse(JSON.stringify(G.newScenario(scn.code))), JSON.parse(JSON.stringify(scn)));
      const setup = G.firstSetup(scn);
      const whole = Run.runAll(G, scn, setup, ideal);
      assert.deepEqual(G.play(scn, setup, whole.choices), { log: whole.log, pending: null, done: true, totals: whole.totals });
    });
  });

  test(`${G.KIND}: a run stops at each question, its log only grows, and its times never go back`, () => {
    games.slice(0, 40).forEach(({ scn, best }) => setups(scn, best).forEach((setup, k) => {
      let choices = [];
      let before = [];
      for (let i = 0; i <= most + 20; i++) {
        const result = G.play(scn, setup, choices);
        assert.deepEqual(result.log.slice(0, before.length), before, `${scn.code}: an answer changed lines already shown`);
        before = result.log;
        result.log.forEach((line, j) => assert.ok(line.text.length > 0 && (j === 0 || line.time >= result.log[j - 1].time), scn.code));
        if (result.done) return;
        assert.ok(result.pending && result.totals === null, scn.code);
        choices = [...choices, result.pending.options[(i + k) % result.pending.options.length].id];
      }
      assert.fail(`${scn.code}: the run did not end`);
    }));
  });

  test(`${G.KIND}: the game states its setting, and its completion code carries the stars`, () => {
    const { scn } = games[0];
    assert.ok(G.brief(scn).length > 200 && G.title && G.describeScore(G.MAX_STARS));
    assert.ok(G.summary(scn, day(scn, G.firstSetup(scn))).every((row) => row.label && typeof row.ok === "boolean"));
    const code = Play.completionCode(G.KIND, scn.code, G.MAX_STARS);
    assert.deepEqual(Play.readCompletion(G.KIND, code), { code: scn.code, score: G.MAX_STARS });
  });

  return kit;
}

module.exports = { check, measure, prepare, ideal };
