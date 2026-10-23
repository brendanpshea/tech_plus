// Checks the course calculators' arithmetic (theme/calc.js). Run: node --test tests/calc.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { bandwidth, grouped, rounded } = require("../theme/calc.js");

const FOUR_K = { width: 3840, height: 2160, bits: 24 };
const FULL_HD = { width: 1920, height: 1080, bits: 24 };

test("formats numbers the way the slides do", () => {
  assert.equal(grouped(2985984000), "2,985,984,000");
  assert.equal(rounded(11.943936), "11.9");
  assert.equal(rounded(2.985984), "2.99");
  assert.equal(rounded(23.887872), "23.9");
});

test("1080p at 60 needs about 3.0 Gbps", () => {
  const r = bandwidth({ ...FULL_HD, fps: 60 });
  assert.equal(r.need, 2985984000);
  assert.equal(r.headline, "Needs at least 2.99 Gbps");
  assert.equal(r.verdict, null);
  assert.deepEqual(r.steps.map((s) => s[0]), ["Pixels per frame", "Bits per frame", "Bits per second", "In Gbps"]);
});

test("4K at 60 doesn't fit HDMI 1.4 (10.2 Gbps), in Gbps or Mbps", () => {
  const r = bandwidth({ ...FOUR_K, fps: 60, link: 10.2 });
  assert.equal(r.need, 11943936000);
  assert.equal(r.verdict.kind, "no");
  assert.equal(bandwidth({ ...FOUR_K, fps: 60, link: 10200, linkUnit: "Mbps" }).verdict.kind, "no");
});

test("4K at 30 fits HDMI 1.4, and 4K at 60 fits HDMI 2.0 (18 Gbps), as their specs say", () => {
  assert.equal(bandwidth({ ...FOUR_K, fps: 30, link: 10.2 }).verdict.kind, "fits");
  const r = bandwidth({ ...FOUR_K, fps: 60, link: 18 });
  assert.ok(r.ratio < 2 / 3 && r.ratio > 0.66);   // just under the close-call line
  assert.equal(r.verdict.kind, "fits");
});

test("1080p at 144 over HDMI 1.4 is a close call", () => {
  assert.equal(bandwidth({ ...FULL_HD, fps: 144, link: 10.2 }).verdict.kind, "close");
});

test("4K at 120 needs HDMI 2.1 (48 Gbps), not HDMI 2.0", () => {
  assert.equal(bandwidth({ ...FOUR_K, fps: 120, link: 18 }).verdict.kind, "no");
  assert.equal(bandwidth({ ...FOUR_K, fps: 120, link: 48 }).verdict.kind, "fits");
});

test("two 4K screens at 60 fit Thunderbolt 4 (40 Gbps), and the steps show the screens", () => {
  const r = bandwidth({ ...FOUR_K, fps: 60, screens: 2, link: 40 });
  assert.equal(r.need, 23887872000);
  assert.equal(r.verdict.kind, "fits");
  assert.ok(r.steps.some(([step]) => step === "Screens"));
});
