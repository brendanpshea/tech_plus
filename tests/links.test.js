// Links in pages must go to the rendered page (.html), never to its source (.qmd).
// A plain render does not turn a .qmd link into an .html one: it publishes the source file.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const pages = ["", "lectures", "cases"].flatMap((dir) =>
  fs.readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith(".qmd")).map((f) => path.join(dir, f)));

test("no page links to a .qmd source file", () => {
  const bad = pages.filter((p) => /\]\([^)\s]*\.qmd|href="[^"]*\.qmd/.test(fs.readFileSync(path.join(ROOT, p), "utf8")));
  assert.deepStrictEqual(bad, []);
});

test("every case on the list exists and is rendered", () => {
  const list = fs.readFileSync(path.join(ROOT, "cases/index.qmd"), "utf8");
  const config = fs.readFileSync(path.join(ROOT, "_quarto.yml"), "utf8");
  const names = [...list.matchAll(/\]\((cs\w+)\.html\)/g)].map((m) => m[1]);
  assert.ok(names.length >= 12);
  for (const n of names) {
    assert.ok(fs.existsSync(path.join(ROOT, `cases/${n}.qmd`)), n);
    assert.ok(config.includes(`- cases/${n}.qmd`), `${n} is not in the render list`);
  }
});
