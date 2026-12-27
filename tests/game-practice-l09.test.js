// Lecture 9's practice problem (theme/games/practice.js, "breakeven"). The answer is found
// again here by adding up the payments, in cents, from the prices in the question.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const all = Array.from({ length: 800 }, (_, i) => P.makeProblem("breakeven", Play.seedToCode(i * 977 + 3), i % 3));
const prices = (p) => [...p.text.matchAll(/\$([\d,]+(?:\.\d\d)?)/g)].map((m) => Math.round(Number(m[1].replace(/,/g, "")) * 100));
const noted = (p, text, pattern) => {
  const graded = P.grade(p, text);
  assert.equal(graded.ok, false, `${p.text}: ${text}`);
  assert.match(graded.note, pattern, `${p.text}: ${text}`);
};
const values = (p) => {
  const v = p.mistakes.map(([x]) => x);
  assert.equal(new Set(v).size, v.length, `${p.text}: repeated mistake`);
  assert.ok(!v.includes(p.answer), p.text);
};
const months = all.filter((p) => p.form === "whole");
const totals = all.filter((p) => p.form === "money");

test("both forms are drawn, with many prices", () => {
  assert.ok(months.length > 450 && totals.length > 150);
  assert.ok(new Set(all.map((p) => p.text)).size > 500);
});

test("the month: the first in which the payments add up to more, never a whole division", () => {
  months.forEach((p) => {
    const [once, monthly, yearly] = prices(p);
    let month = 0;
    for (let paid = 0; paid <= once; paid += monthly) month += 1;
    assert.equal(p.answer, month, p.text);
    assert.notEqual(once % monthly, 0, p.text);
    values(p);
    [String(month), ` ${month} `].forEach((t) => assert.equal(P.grade(p, t).ok, true, t));
    assert.equal(P.grade(p, (once / monthly).toFixed(1)).value, null); // asked for a whole month
    noted(p, String(month - 1), /rounds down/);
    noted(p, String(Math.ceil(once / yearly)), /yearly price/);
    noted(p, String(Math.round((once / 100) * (monthly / 100))), /multiplies/);
    noted(p, String(Math.floor((once / 100) * (monthly / 100))), /multiplies/);
    const steps = p.steps.map((s) => s.join(" ")).join(" ");
    assert.match(steps, new RegExp(`Round up month ${month}:`));
  });
});

test("the difference after some years, to the cent", () => {
  totals.forEach((p) => {
    const [once, monthly] = prices(p);
    const years = Number(p.text.match(/After (\d+) years/)[1]);
    let paid = 0;
    for (let i = 0; i < years * 12; i++) paid += monthly;
    assert.ok(paid > once, p.text);
    assert.equal(p.answer, paid - once, p.text);
    values(p);
    const type = (c) => (c / 100).toFixed(2);
    [type(paid - once), `$${type(paid - once)}`, `${type(paid - once)} dollars`,
      ((paid - once) / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })].forEach((t) => assert.equal(P.grade(p, t).ok, true, t));
    assert.equal(P.grade(p, type(paid - once + 1)).ok, false);
    noted(p, type(paid), /subscription's total/);
    noted(p, type(Math.abs(monthly * years - once)), /for each month/);
    noted(p, type(Math.abs(monthly * 12 - once)), /one year only/);
  });
});
