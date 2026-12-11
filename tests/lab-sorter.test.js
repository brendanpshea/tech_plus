// Checks the "Sort the parts" lab's data and answer checking (theme/labs/sorter.js).
// Run: node --test tests/lab-sorter.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const { DEVICES, JOBS, check, newState, sortedCount, isDone, place } = require("../theme/labs/sorter.js");

const JOB_IDS = JOBS.map((j) => j.id);

test("there are four jobs and four devices", () => {
  assert.deepEqual(JOB_IDS, ["input", "processing", "output", "storage"]);
  assert.deepEqual(DEVICES.map((d) => d.id), ["console", "thermostat", "car", "phone"]);
});

for (const device of DEVICES) {
  test(`${device.name}: 8 parts, unique ids, 2 per job`, () => {
    assert.equal(device.parts.length, 8);
    assert.equal(new Set(device.parts.map((p) => p.id)).size, 8);
    for (const job of JOB_IDS) {
      assert.equal(device.parts.filter((p) => p.jobs[0] === job).length, 2, job);
    }
  });

  test(`${device.name}: every part has a reason, a hint, and valid jobs`, () => {
    for (const p of device.parts) {
      assert.ok(p.reason && p.hint, p.id);
      assert.ok(p.jobs.length >= 1 && p.jobs.length <= 2, p.id);
      assert.ok(p.jobs.every((j) => JOB_IDS.includes(j)), p.id);
      if (p.jobs.length === 2) assert.ok(p.alsoReason, p.id);
    }
  });

  test(`${device.name}: hints never name a job`, () => {
    for (const p of device.parts) {
      for (const job of JOBS) {
        assert.ok(!p.hint.toLowerCase().includes(job.id), `${p.id} hint names ${job.id}`);
      }
    }
  });

  test(`${device.name}: check accepts the right jobs and rejects the rest`, () => {
    for (const p of device.parts) {
      for (const job of JOB_IDS) {
        const r = check(device.id, p.id, job);
        assert.equal(r.correct, p.jobs.includes(job), `${p.id} in ${job}`);
        if (!r.correct) assert.equal(r.message, p.hint);
      }
    }
  });
}

test("a touchscreen is input and output, and says it also does the other job", () => {
  const input = check("thermostat", "touch", "input");
  assert.equal(input.correct, true);
  assert.equal(input.also, "output");
  assert.match(input.message, /output/);
  const output = check("phone", "touch", "output");
  assert.equal(output.correct, true);
  assert.equal(output.also, "input");
  assert.equal(check("phone", "touch", "storage").correct, false);
});

test("a single-job part has no 'also'", () => {
  const r = check("console", "mic", "input");
  assert.deepEqual([r.correct, r.also], [true, null]);
});

test("state: wrong answers leave the part unsorted, right ones sort it", () => {
  const s = newState("car");
  assert.equal(place(s, "input"), null);
  s.selected = "camera";
  assert.equal(place(s, "storage").correct, false);
  assert.equal(sortedCount(s), 0);
  assert.equal(s.selected, "camera");
  assert.equal(place(s, "input").correct, true);
  assert.equal(sortedCount(s), 1);
  assert.equal(s.selected, null);
});

test("state: sorting all 8 parts finishes the device", () => {
  const s = newState("phone");
  for (const p of DEVICES[3].parts) { s.selected = p.id; place(s, p.jobs[0]); }
  assert.equal(isDone(s), true);
});
