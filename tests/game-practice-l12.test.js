// Lecture 12's practice problem ("url"): the owner is read again here from the address.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const fs = require("node:fs");

const all = Array.from({ length: 1000 }, (_, i) => P.makeProblem("url", Play.seedToCode(i * 977 + 3), i % 3));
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

const setup = fs.readFileSync(require.resolve("../theme/games/setup.js"), "utf8");
// Every word in setup.js's lists of names.
const known = new Set([...setup.matchAll(/const (?:BANKS|SUPPLIERS|PARCELS|NEWS|EVIL|SUBS) = \[([^\]]*)\]/g)]
  .flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1])));

test("the answer, the harmless typing, and each named mistake", () => {
  let fake = 0;
  const lengths = new Set();
  all.forEach((p) => {
    const url = new URL(p.path);
    const host = url.hostname;
    const labels = host.split(".");
    lengths.add(labels.length);
    const owner = labels.slice(-2).join(".");
    const expected = p.text.match(/goes to (\S+)\. /)[1];
    const inPath = url.pathname.split("/").find((s) => s.includes("."));
    // Only reserved one-part endings, and only the other game's names.
    [host, inPath, expected].forEach((name) => {
      assert.match(name, /\.(example|test)$/, p.path);
      name.split(".").slice(0, -1).filter((x) => x !== "example")
        .forEach((x) => assert.ok(known.has(x) || known.has(x.replace(/-(login|help|secure)$/, "")), `${x} in ${p.path}`));
    });
    assert.equal(p.answer, owner, p.path);
    values(p);
    [owner, owner.toUpperCase(), ` ${owner} `, `https://${owner}`, `${owner}/`, `${owner}.`].forEach((t) => ok(p, t));
    noted(p, labels[0], /left/);
    noted(p, labels.slice(0, 2).join("."), /left/);
    noted(p, inPath, /path/);
    noted(p, host, /whole host/);
    if (owner !== expected) { fake += 1; noted(p, expected, /expected/); }
    assert.equal(P.grade(p, "").value, null);
  });
  assert.deepEqual([...lengths].sort(), [3, 4, 5]);
  assert.ok(fake > 400 && fake < 750, String(fake));
});
