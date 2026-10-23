// Checks the course calculators' arithmetic (theme/calc.js). Run: node --test tests/calc.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { bandwidth, storage, fit, need, download, base, byte, color, grouped, rounded, exact, approx } =
  require("../theme/calc.js");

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

// The calculators below reproduce the worked examples' steps, so each test pins one
// worked example or "Your turn" answer from the lecture it serves.

test("formats converted amounts in full, and quotients as the lectures do", () => {
  assert.equal(exact(1.2 * 8), "9.6");
  assert.equal(exact(0.000005), "0.000005");
  assert.equal(approx(100 / 4.7), "21.3");
  assert.equal(approx(4000 / 60), "66.7");
  assert.equal(approx(80), "80");
});

test("Lecture 3, storage units: 2.5 GB in MB, and 750,000 KB in GB", () => {
  assert.deepEqual(storage({ amount: 2.5, amountUnit: "GB", to: "MB" }).steps, [
    ["GB to MB: one step down", "multiply by 1,000"],
    ["Multiply", "2.5 × 1,000 = 2,500"],
    ["Answer", "2,500 MB"],
  ]);
  const r = storage({ amount: 750000, amountUnit: "KB", to: "GB" });
  assert.equal(r.value, 0.75);
  assert.deepEqual(r.steps.slice(0, 2), [
    ["KB to GB: two steps up", "divide by 1,000 twice"],
    ["Divide", "750,000 ÷ 1,000 = 750; 750 ÷ 1,000 = 0.75"],
  ]);
  assert.equal(storage({ amount: 3, amountUnit: "TB", to: "TB" }).value, 3);
});

test("Lecture 3, how many fit: 4 MB songs in 32 GB, and 6 MB photos in 30 GB", () => {
  const songs = fit({ space: 32, spaceUnit: "GB", each: 4, eachUnit: "MB" }, { item: "songs" });
  assert.equal(songs.count, 8000);
  assert.deepEqual(songs.steps, [
    ["Same unit", "32 GB = 32,000 MB"],
    ["Divide", "32,000 ÷ 4 = 8,000"],
    ["Answer", "about 8,000 songs"],
  ]);
  assert.equal(fit({ space: 30, spaceUnit: "GB", each: 6, eachUnit: "MB" }).count, 5000);
  // Only whole files fit: round down.
  assert.equal(fit({ space: 1, spaceUnit: "GB", each: 3, eachUnit: "MB" }).count, 333);
});

test("Lecture 4, how many you need: 100 GB on DVDs and Blu-ray, and the 60 GB library", () => {
  const dvds = need({ data: 100, dataUnit: "GB", each: 4.7, eachUnit: "GB" }, { item: "DVDs" });
  assert.deepEqual(dvds.steps, [
    ["Same unit", "both in GB already"],
    ["Divide", "100 ÷ 4.7 = 21.3"],
    ["Round up", "22 DVDs"],
  ]);
  assert.equal(need({ data: 100, dataUnit: "GB", each: 25, eachUnit: "GB" }).steps[2][1],
    "exactly 4 discs (nothing to round)");
  assert.equal(need({ data: 60, dataUnit: "GB", each: 25, eachUnit: "GB" }).count, 3);
  assert.equal(need({ data: 60, dataUnit: "GB", each: 8, eachUnit: "GB" }).count, 8);
  // Different units: the larger one is converted to the smaller.
  assert.equal(need({ data: 100, dataUnit: "GB", each: 700, eachUnit: "MB" }).count, 143);
});

test("Lecture 3, download time: the 5 GB game, the 300 MB upload, and the 1.2 GB movie", () => {
  const game = download({ size: 5, sizeUnit: "GB", speed: 500, speedUnit: "Mbps" });
  assert.deepEqual(game.steps, [
    ["Put the size in bits", "5 GB × 8 = 40 Gb"],
    ["Match the prefix to Mbps", "40 Gb = 40,000 Mb"],
    ["Divide by the speed", "40,000 Mb ÷ 500 Mbps = 80 seconds"],
  ]);
  assert.equal(game.headline, "About 80 seconds");
  assert.deepEqual(download({ size: 300, sizeUnit: "MB", speed: 20, speedUnit: "Mbps" }).steps, [
    ["Put the size in bits", "300 MB × 8 = 2,400 Mb"],
    ["Divide by the speed", "2,400 Mb ÷ 20 Mbps = 120 seconds"],
  ]);
  assert.equal(download({ size: 1.2, sizeUnit: "GB", speed: 100, speedUnit: "Mbps" }).seconds, 96);
});

test("long downloads are also given in minutes and hours; a faster unit matches down", () => {
  const big = download({ size: 150, sizeUnit: "GB", speed: 25, speedUnit: "Mbps" });
  assert.deepEqual(big.steps.slice(3).map(([step]) => step), ["In minutes", "In hours"]);
  assert.equal(big.headline, "About 13.3 hours");
  const quick = download({ size: 300, sizeUnit: "MB", speed: 1, speedUnit: "Gbps" });
  assert.equal(quick.steps[1][1], "2,400 Mb = 2.4 Gb");
  assert.equal(quick.headline, "About 2.4 seconds");
});

test("Lecture 2, binary to decimal: 10110 and 11001010", () => {
  assert.deepEqual(base({ number: "10110", from: "binary", to: "decimal" }).steps, [
    ["Bits", "1 0 1 1 0"],
    ["Place values", "16 8 4 2 1"],
    ["Keep where the bit is 1, and add", "16 + 4 + 2 = 22"],
  ]);
  assert.equal(base({ number: "11001010", from: "binary", to: "decimal" }).value, 202);
  assert.equal(base({ number: "1101", from: "binary", to: "decimal" }).answer, "13");
});

test("Lecture 2, decimal to binary: 45 by the subtract table, and 100", () => {
  const r = base({ number: "45", from: "decimal", to: "binary" });
  assert.equal(r.answer, "101101");
  assert.deepEqual(r.steps[0], ["Place value 32", "45 left: fits, so 1; 45 − 32 = 13"]);
  assert.deepEqual(r.steps[1], ["Place value 16", "13 left: doesn't fit, so 0"]);
  assert.deepEqual(r.steps.at(-1), ["Read the bits, top to bottom", "101101"]);
  assert.equal(base({ number: "100", from: "decimal", to: "binary" }).answer, "1100100");
});

test("Lecture 2, hex to decimal: 7C, 1F4, and 1A", () => {
  assert.deepEqual(base({ number: "7C", from: "hex", to: "decimal" }).steps, [
    ["× place values", "7 × 16 = 112; C (12) × 1 = 12"],
    ["Add", "112 + 12 = 124"],
  ]);
  assert.equal(base({ number: "1F4", from: "hex", to: "decimal" }).value, 500);
  assert.equal(base({ number: "0x1a", from: "hex", to: "decimal" }).value, 26);
});

test("Lecture 2, binary and hex: 1011011 to hex, 3E to binary", () => {
  assert.deepEqual(base({ number: "1011011", from: "binary", to: "hex" }).steps, [
    ["Split the bits into fours, from the right", "101 1011"],
    ["Pad the leftmost group with 0s", "0101 1011"],
    ["Convert each group with 8 4 2 1", "0101 = 4 + 1 = 5; 1011 = 8 + 2 + 1 = 11 = B"],
    ["Write the digits in order", "5B"],
  ]);
  const r = base({ number: "3E", from: "hex", to: "binary" });
  assert.deepEqual(r.steps, [
    ["Write each hex digit as four bits", "3 = 0011; E = 14 = 1110"],
    ["Join the groups in order", "00111110"],
  ]);
  assert.equal(r.answer, "00111110");
});

test("Lecture 2, Your turn: 11010110 to hex, A7 to binary, octal 644 to binary", () => {
  assert.equal(base({ number: "11010110", from: "binary", to: "hex" }).answer, "D6");
  assert.equal(base({ number: "A7", from: "hex", to: "binary" }).answer, "10100111");
  assert.equal(base({ number: "644", from: "octal", to: "binary" }).answer, "110100100");
});

test("pairs the lecture doesn't teach directly go through binary: 200 to hex, 1A to octal", () => {
  const r = base({ number: "200", from: "decimal", to: "hex" });
  assert.equal(r.answer, "C8");
  assert.ok(r.steps.some(([, work]) => work === "11001000"));
  assert.equal(base({ number: "1A", from: "hex", to: "octal" }).answer, "32");
  assert.equal(base({ number: "45", from: "decimal", to: "decimal" }).answer, "45");
});

test("number systems reject digits the base doesn't have, and numbers over 16 bits", () => {
  assert.match(base({ number: "102", from: "binary", to: "decimal" }).error, /0 and 1/);
  assert.match(base({ number: "G1", from: "hex", to: "decimal" }).error, /A to F/);
  assert.match(base({ number: "8", from: "octal", to: "decimal" }).error, /0 to 7/);
  assert.match(base({ number: "70000", from: "decimal", to: "hex" }).error, /65,535/);
});

test("Lecture 2, the bit flipper: 01000001 is 65, hex 41, the letter A", () => {
  const r = byte({ bits: "01000001" });
  assert.equal(r.value, 65);
  assert.equal(r.headline, "01000001 = 65");
  assert.deepEqual(r.steps.at(-1), ["In hex, a digit per four bits", "0100 0001 = 4 1 = 41"]);
  assert.match(r.note, /"A"/);
  assert.equal(byte({ bits: "11111111" }).value, 255);
});

test("Lecture 2, hex colors: #4CD3E6 is red 76, green 211, blue 230", () => {
  const r = color({ code: "#4cd3e6" });
  assert.deepEqual(r.channels, [76, 211, 230]);
  assert.deepEqual(r.steps[1], ["Red", "4C = 4 × 16 + C (12) = 76"]);
  assert.equal(r.swatch, "#4CD3E6");
  assert.ok(color({ code: "#FFF" }).error);
});
