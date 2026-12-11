// Checks the Load the UPS lab's logic (theme/labs/ups.js). Run: node --test tests/lab-ups.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { UPS, LIMIT_WATTS, DEVICES, PC_OUTCOMES, start, load, verdictFor, runtimeBand, evaluate, outage, move } =
  require("../theme/labs/ups.js");

// All devices on the wall except the ones named: plug({ pc: "battery", laser: "surge" }).
const plug = (zones) => ({ ...start(), ...zones });
const warningKeys = (a, usb = true) => evaluate(a, { usb }).warnings.map((w) => w.key);

test("the UPS ratings match the lecture: SX650U, 360 W, 4 + 4 outlets, 80%", () => {
  assert.equal(UPS.va, 650);
  assert.equal(UPS.watts, 360);
  assert.equal(UPS.batteryOutlets, 4);
  assert.equal(UPS.surgeOutlets, 4);
  assert.equal(LIMIT_WATTS, 288);
  assert.equal(DEVICES.length, 8);
});

test("everything starts on the wall, with no load", () => {
  const a = start();
  assert.ok(Object.values(a).every((zone) => zone === "wall"));
  assert.equal(load(a), 0);
  assert.equal(evaluate(a, { usb: false }).runtime.key, "none");
});

test("load adds up only the devices on the battery outlets", () => {
  assert.equal(load(plug({ pc: "battery", monitor: "battery", console: "surge", router: "wall" })), 230);
  assert.equal(load(plug({ console: "surge", laser: "surge" })), 0);
});

test("288 W is under the 80% line and 289 W is not", () => {
  assert.equal(verdictFor(288), "ok");
  assert.equal(verdictFor(289), "close");
  assert.equal(verdictFor(360), "close");
});

test("more than 360 W is overloaded", () => {
  assert.equal(verdictFor(361), "over");
  const r = evaluate(plug({ laser: "battery" }), { usb: true });   // 500 W
  assert.equal(r.watts, 500);
  assert.equal(r.verdict, "over");
  assert.equal(r.runtime.key, "over");
  assert.equal(r.runtime.text, "Overloaded: the UPS can't carry this.");
});

test("evaluate reports watts, percent, and the verdict for a real plugging", () => {
  const r = evaluate(plug({ pc: "battery", monitor: "battery", monitor2: "battery", router: "battery" }), { usb: true });
  assert.equal(r.watts, 275);
  assert.equal(Math.round(r.percent), 76);
  assert.equal(r.verdict, "ok");
  assert.equal(evaluate(plug({ pc: "battery", console: "battery" }), { usb: true }).verdict, "close");   // 350 W
});

test("runtime bands: 180 W or less, in between, and at full load", () => {
  assert.equal(runtimeBand(180).key, "long");
  assert.equal(runtimeBand(180).text, "About 9 minutes or more");
  assert.equal(runtimeBand(30).key, "long");
  assert.equal(runtimeBand(181).key, "mid");
  assert.equal(runtimeBand(181).text, "Between 2 and 9 minutes");
  assert.equal(runtimeBand(275).key, "mid");
  assert.equal(runtimeBand(360).key, "full");
  assert.equal(runtimeBand(360).text, "About 2 minutes");
  assert.equal(runtimeBand(361).key, "over");
});

test("a fifth device is refused on a full UPS zone, and the assignments don't change", () => {
  let a = plug({ pc: "battery", monitor: "battery", monitor2: "battery", router: "battery" });
  const refused = move(a, "lamp", "battery");
  assert.equal(refused.ok, false);
  assert.equal(refused.reason, "full");
  assert.equal(refused.assignments.lamp, "wall");
  a = plug({ pc: "surge", monitor: "surge", monitor2: "surge", router: "surge" });
  assert.equal(move(a, "lamp", "surge").ok, false);
});

test("a move works when there's room, and moving to the same zone is a no-op", () => {
  const a = plug({ pc: "battery", monitor: "battery", monitor2: "battery", router: "battery" });
  const freed = move(move(a, "router", "wall").assignments, "lamp", "battery");
  assert.equal(freed.ok, true);
  assert.equal(freed.assignments.lamp, "battery");
  assert.equal(a.lamp, "wall");                                  // the original isn't changed
  assert.equal(move(a, "pc", "battery").ok, true);               // already there, even though full
  assert.equal(move(a, "toaster", "battery").ok, false);
  assert.equal(move(a, "pc", "garage").ok, false);
  assert.equal(move(a, "laser", "wall").ok, true);                // the wall never fills
});

test("a laser printer warns on both UPS zones, and not on the wall", () => {
  assert.deepEqual(warningKeys(plug({ laser: "battery" })), ["laser"]);
  assert.deepEqual(warningKeys(plug({ laser: "surge" })), ["laser"]);
  assert.deepEqual(warningKeys(plug({ laser: "wall" })), []);
  assert.equal(evaluate(plug({ laser: "surge" }), { usb: true }).warnings[0].text,
    "Don't plug a laser printer into a UPS, on either kind of outlet.");
});

test("the PC on battery without the USB cable warns that nothing will shut it down", () => {
  assert.deepEqual(warningKeys(plug({ pc: "battery" }), false), ["no-usb"]);
  assert.deepEqual(warningKeys(plug({ pc: "battery" }), true), []);
  assert.deepEqual(warningKeys(plug({ pc: "surge" }), false), []);
});

test("outage: PC on battery with USB shuts down safely", () => {
  const r = outage(plug({ pc: "battery", monitor: "battery" }), { usb: true });
  assert.equal(r.pc, "safe-shutdown");
  assert.equal(r.on.pc, true);
  assert.equal(PC_OUTCOMES[r.pc], "The PC keeps running, and the UPS tells it to save and shut down in time.");
});

test("outage: PC on battery without USB runs unattended", () => {
  const r = outage(plug({ pc: "battery" }), { usb: false });
  assert.equal(r.pc, "unattended");
  assert.equal(r.on.pc, true);
});

test("outage: PC on surge-only or the wall loses power at once", () => {
  for (const zone of ["surge", "wall"]) {
    const r = outage(plug({ pc: zone }), { usb: true });
    assert.equal(r.pc, "lost-power");
    assert.equal(r.on.pc, false);
  }
});

test("outage: only battery devices stay on, and the router keeps the network up", () => {
  const r = outage(plug({ pc: "battery", router: "battery", monitor: "surge", lamp: "wall" }), { usb: true });
  assert.deepEqual(Object.keys(r.on).filter((id) => r.on[id]).sort(), ["pc", "router"]);
  assert.deepEqual(r.notes, ["router-up"]);
  assert.deepEqual(outage(plug({ inkjet: "battery" }), { usb: true }).notes, ["printer-waste"]);
});

test("outage: an overload turns off everything on the battery outlets, the PC included", () => {
  const a = plug({ pc: "battery", console: "battery", monitor: "battery", router: "battery", lamp: "surge" });   // 395 W
  const r = outage(a, { usb: true });
  assert.equal(r.overloaded, true);
  assert.equal(r.pc, "overload");
  assert.ok(Object.values(r.on).every((on) => on === false));
  assert.deepEqual(r.notes, []);
});
