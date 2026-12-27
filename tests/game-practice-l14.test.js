// Lecture 14's practice problem ("vmfit"): the sums are done again from the host and guests.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const Move = require("../theme/games/relocate.js");

const all = Array.from({ length: 1000 }, (_, i) => P.makeProblem("vmfit", Play.seedToCode(i * 977 + 3), i % 3));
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

const gbOf = (text) => { const [, n, unit] = text.match(/([\d.,]+) (GB|TB)/); return Number(n.replace(/,/g, "")) * (unit === "TB" ? 1000 : 1); };

test("the host keeps the same share as in the game", () => {
  assert.deepEqual(P.HOST_SHARE, { ram: Move.COST.shareRam, disk: Move.COST.shareDisk });
});

test("the answer, the harmless typing, and each named mistake", () => {
  const seen = {};
  all.forEach((p) => {
    const m = p.text.match(/(\d+) cores, ([\d,]+ GB) of memory, and ([\d.,]+ [GT]B) of storage/);
    const host = { cpu: Number(m[1]), ram: gbOf(m[2]), disk: gbOf(m[3]) };
    const rows = p.grids[0].rows;
    assert.ok(rows.length >= 3 && rows.length <= 4);
    const guests = rows.map(([, cpu, ram, disk]) => ({ cpu: Number(cpu), ram: gbOf(ram), disk: gbOf(disk), raw: parseFloat(disk.replace(/,/g, "")) }));
    assert.equal(rows.filter((r) => r[3].endsWith("TB")).length, 1, p.text);
    const sum = (k) => guests.reduce((t, g) => t + g[k], 0);
    const share = { ram: 8, disk: 200 };
    const rest = (k) => host[k] - share[k] - sum(k);
    assert.ok(sum("cpu") <= host.cpu, p.text);
    const short = /GB short/.test(p.text);
    let what;
    if (short) {
      const over = ["ram", "disk"].filter((k) => rest(k) < 0);
      assert.equal(over.length, 1, p.text);
      [what] = over;
    } else {
      assert.ok(rest("ram") >= 0 && rest("disk") >= 0, p.text);
      what = /host's memory are left/.test(p.text) ? "ram" : "disk";
    }
    const answer = Math.abs(rest(what));
    seen[`${short}-${what}`] = (seen[`${short}-${what}`] || 0) + 1;
    assert.equal(p.answer, answer, p.text);
    values(p);
    [String(answer), `${answer} GB`, `${answer}gb`, answer.toLocaleString("en-US")].forEach((t) => ok(p, t));

    const slip = (keep, used) => Math.abs(host[what] - keep - used);
    noted(p, slip(0, sum(what)), /own share/);
    noted(p, slip(share[what], Math.max(...guests.map((g) => g[what]))), /largest guest/);
    noted(p, -answer, /wrong way/);
    noted(p, `\u2212${answer}`, /wrong way/);
    if (what === "disk") noted(p, Math.round(slip(200, sum("raw"))), /TB to GB/);
  });
  assert.equal(Object.keys(seen).length, 4);
  Object.values(seen).forEach((n) => assert.ok(n > 80, JSON.stringify(seen)));
});
