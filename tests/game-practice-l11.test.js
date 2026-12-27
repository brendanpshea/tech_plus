// Lecture 11's practice problem ("planneed"): the home is added up again from the tables.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const Wire = require("../theme/games/wireup.js");

const all = Array.from({ length: 1000 }, (_, i) => P.makeProblem("planneed", Play.seedToCode(i * 977 + 3), i % 3));
const ok = (p, text) => assert.equal(P.grade(p, text).ok, true, `${p.text} ${p.path || ""}: ${text}`);
const noted = (p, text, pattern) => {
  const graded = P.grade(p, String(text));
  assert.equal(graded.ok, false, `${p.text} ${p.path || ""}: ${text}`);
  assert.match(graded.note, pattern, `${p.text} ${p.path || ""}: ${text}`);
};
const values = (p) => {
  const v = p.mistakes.map(([x]) => x);
  assert.equal(new Set(v).size, v.length, `${p.text}: repeated mistake`);
  assert.ok(!v.includes(p.answer), p.text);
};

test("the speeds are the ones the game Wire Up the Office uses", () => {
  assert.deepEqual(P.ACTIVITY_MBPS, Object.fromEntries(Object.entries(Wire.ACTS).map(([id, a]) => [id, a.down])));
});

test("the answer, the harmless typing, and each named mistake", () => {
  const places = new Set();
  all.forEach((p) => {
    const [home, table] = p.grids;
    const speed = Object.fromEntries(table.rows.map(([a, n]) => [a, Number(n)]));
    assert.ok(home.rows.length >= 2 && home.rows.length <= 6, p.note);
    const need = home.rows.reduce((sum, [, a]) => sum + speed[a], 0);
    const once = [...new Set(home.rows.map(([, a]) => a))].reduce((sum, a) => sum + speed[a], 0);
    const listed = [...p.note.matchAll(/([\d,]+) Mbps/g)].map((m) => Number(m[1].replace(/,/g, "")));
    const plans = listed.slice().sort((a, b) => a - b);
    assert.equal(new Set(plans).size, 6, p.note);
    const answer = plans.find((n) => n >= need);
    const under = plans.filter((n) => n < need).pop();
    assert.ok(answer >= need * 1.2 && under <= need * 0.8, `${need}: ${p.note}`);
    assert.equal(p.answer, answer);
    places.add(listed.indexOf(answer));
    values(p);
    [String(answer), `${answer} Mbps`, ` ${answer}mbps`, answer.toLocaleString("en-US")].forEach((t) => ok(p, t));

    const smallest = (n) => plans.find((x) => x >= n);
    assert.notEqual(smallest(once), under);
    noted(p, smallest(once), /happens once/);
    noted(p, under, /just under/);
    noted(p, smallest(need * 8), /not megabytes/);
    noted(p, plans[plans.length - 1], /largest/);
    noted(p, need, /on the list/);
  });
  assert.equal(places.size, 6);
});
