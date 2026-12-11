// Checks the "Pull the plug" lab's rules (theme/labs/plug.js). Run: node --test tests/lab-plug.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { ITEMS, RAM_GB, initial, step, ramUsed, outage } = require("../theme/labs/plug.js");

const run = (...actions) => actions.reduce((state, action) => step(state, action), initial());
const open = (id) => ({ type: "open", id });
const change = (id) => ({ type: "change", id });
const save = (id) => ({ type: "save", id });
const close = (id) => ({ type: "close", id });
const unplug = { type: "unplug" };
const power = { type: "power" };

function deepFreeze(value) {
  Object.values(value).forEach((v) => { if (v && typeof v === "object") deepFreeze(v); });
  return Object.freeze(value);
}

test("the apps add up to more than the RAM, so not all fit at once", () => {
  assert.equal(RAM_GB, 8);
  assert.ok(ITEMS.reduce((sum, item) => sum + item.gb, 0) > RAM_GB);
});

test("opening adds RAM use and never removes anything from storage", () => {
  const s = run(open("essay"), open("photo"));
  assert.equal(ramUsed(s), 3);
  assert.deepEqual(s.open, ["essay", "photo"]);
  assert.equal(outage(s).kept[0].text, "all 5 apps");
});

test("open is refused over 8 GB, and the state stays as it was", () => {
  const s = run(open("game"), open("browser"), open("browser"));
  assert.equal(ramUsed(s), 7);
  const refused = step(s, open("photo"));
  assert.equal(refused.last.ok, false);
  assert.equal(refused.last.reason, "full");
  assert.equal(refused.last.free, 1);
  assert.deepEqual(refused.open, ["game", "browser"]);
  assert.equal(step(s, open("music")).last.ok, true);
});

test("a change that is not saved is lost in a power cut", () => {
  const s = run(open("essay"), change("essay"), change("essay"), unplug);
  assert.deepEqual(outage(run(open("essay"), change("essay"), change("essay"))).lost.map((e) => e.text),
    ["Essay: 2 unsaved changes", "everything you had open"]);
  assert.equal(s.power, false);
  assert.equal(s.work.essay.unsaved, 0);
  assert.equal(s.work.essay.saved, 0);
  assert.equal(s.outage.clean, false);
});

test("a saved change survives a power cut", () => {
  const s = run(open("photo"), change("photo"), save("photo"), unplug);
  assert.equal(s.work.photo.saved, 1);
  assert.equal(s.outage.clean, true);
  assert.deepEqual(s.outage.kept.map((e) => e.text), ["all 5 apps", "holiday.png, saved version 1"]);
});

test("saving, then changing again: the saved version stays, the newer change is lost", () => {
  const before = run(open("essay"), change("essay"), save("essay"), change("essay"));
  assert.deepEqual(outage(before).lost.map((e) => e.text), ["Essay: 1 unsaved change", "everything you had open"]);
  const s = step(before, unplug);
  assert.equal(s.work.essay.saved, 1);
  assert.equal(s.work.essay.unsaved, 0);
});

test("a game reports progress since the last save", () => {
  const s = run(open("game"), change("game"), save("game"), change("game"));
  assert.equal(outage(s).lost[0].text, "Game: progress since your last save");
});

test("closing with unsaved work loses it; closing after a save does not", () => {
  const lost = run(open("essay"), change("essay"), close("essay"));
  assert.equal(lost.last.lost, 1);
  assert.equal(lost.work.essay.unsaved, 0);
  assert.equal(lost.work.essay.saved, 0);
  const kept = run(open("essay"), change("essay"), save("essay"), close("essay"));
  assert.equal(kept.last.lost, 0);
  assert.equal(kept.work.essay.saved, 1);
  assert.equal(ramUsed(kept), 0);
});

test("saved work is loaded again when the app is reopened", () => {
  const s = run(open("essay"), change("essay"), save("essay"), close("essay"), open("essay"));
  assert.equal(s.work.essay.saved, 1);
  assert.equal(s.work.essay.unsaved, 0);
});

test("actions that make no sense are refused", () => {
  assert.equal(step(initial(), change("essay")).last.ok, false);
  assert.equal(step(initial(), save("essay")).last.ok, false);
  assert.equal(step(initial(), close("essay")).last.ok, false);
  assert.equal(step(run(open("essay")), save("essay")).last.ok, false);
  assert.equal(step(run(open("browser")), change("browser")).last.ok, false);
  assert.equal(step(run(open("essay")), open("essay")).last.ok, false);
  assert.equal(step(run(unplug), open("essay")).last.ok, false);
  assert.equal(step(initial(), power).last.ok, false);
});

test("nothing unsaved: the report says nothing was lost", () => {
  const empty = outage(initial());
  assert.equal(empty.clean, true);
  assert.deepEqual(empty.lost, []);
  const apps = outage(run(open("browser")));
  assert.equal(apps.clean, true);
  assert.deepEqual(apps.lost.map((e) => e.text), ["everything you had open"]);
});

test("after the power comes back, RAM is empty and storage is unchanged", () => {
  const before = run(open("essay"), change("essay"), save("essay"), open("photo"), change("photo"), unplug);
  const s = step(before, power);
  assert.equal(s.power, true);
  assert.deepEqual(s.open, []);
  assert.equal(ramUsed(s), 0);
  assert.deepEqual(s.work, { essay: { unsaved: 0, saved: 1 }, photo: { unsaved: 0, saved: 0 }, game: { unsaved: 0, saved: 0 } });
  assert.equal(step(s, open("essay")).last.ok, true);
});

test("the reducer never changes its input", () => {
  const actions = [open("essay"), change("essay"), save("essay"), change("essay"), open("photo"), open("game"),
    open("browser"), close("photo"), unplug, power, open("music"), { type: "nonsense" }];
  let s = deepFreeze(initial());
  for (const action of actions) {
    s = deepFreeze(step(s, action));
  }
  assert.ok(Object.isFrozen(s));
});
