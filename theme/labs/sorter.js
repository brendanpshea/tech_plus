// "Sort the parts" lab (Lecture 1). Pick a device, click a part, then click the job it
// does: input, processing, output, or storage. Four very different devices end up with
// the same four jobs. The logic (DEVICES, check, state helpers) is separate from the DOM
// code so tests/lab-sorter.test.js can run it under Node.
(function () {
  "use strict";

  const JOBS = [
    { id: "input", label: "Input", meaning: "brings data in" },
    { id: "processing", label: "Processing", meaning: "turns data into results" },
    { id: "output", label: "Output", meaning: "delivers results" },
    { id: "storage", label: "Storage", meaning: "keeps data for later" },
  ];
  const LABELS = Object.fromEntries(JOBS.map((j) => [j.id, j.label.toLowerCase()]));

  // Each part: jobs[0] is its main job; a second entry means either bin is correct.
  // reason (and alsoReason for a two-job part) says why; hint nudges without naming the job.
  // Parts are listed in the order they appear in the tray (mixed on purpose).
  const DEVICES = [
    { id: "console", name: "Game console", short: "game console", parts: [
      { id: "disk", name: "Drive holding installed games", jobs: ["storage"],
        reason: "The drive keeps your games for later: that's storage.",
        hint: "This part holds on to data after the power goes off. Which job is that?" },
      { id: "controller", name: "Controller buttons and sticks", jobs: ["input"],
        reason: "Your presses become data for the console: that's input.",
        hint: "Your thumbs are sending something to the console here. Which job is that?" },
      { id: "picture", name: "Picture on the TV", jobs: ["output"],
        reason: "The picture is a result shown to you: that's output.",
        hint: "This is something the console shows you, not something it takes in. Which job is that?" },
      { id: "cpu", name: "Processor", jobs: ["processing"],
        reason: "The processor follows the game's instructions step by step: that's processing.",
        hint: "This part follows the game's instructions one small step at a time. Which job is that?" },
      { id: "saves", name: "Saved games", jobs: ["storage"],
        reason: "Saved games stay on the console until you delete them: that's storage.",
        hint: "Your progress has to survive when you turn the console off. Which job is that?" },
      { id: "mic", name: "Headset microphone", jobs: ["input"],
        reason: "A microphone brings your voice in as data: that's input.",
        hint: "Your voice goes from the room into the console here. Which job is that?" },
      { id: "sound", name: "Sound from the speakers", jobs: ["output"],
        reason: "Sound is a result sent out to you: that's output.",
        hint: "A speaker sends results out to you. Which job is that?" },
      { id: "gpu", name: "Graphics chip", jobs: ["processing"],
        reason: "The graphics chip works out what each pixel should look like: that's processing.",
        hint: "This chip does a huge amount of math to draw each frame. Which job is that?" },
    ] },
    { id: "thermostat", name: "Smart thermostat", short: "smart thermostat", parts: [
      { id: "schedule", name: "Your saved schedule", jobs: ["storage"],
        reason: "The schedule stays saved until you change it: that's storage.",
        hint: "Your settings are still there after a power cut. Which job is that?" },
      { id: "sensor", name: "Temperature sensor", jobs: ["input"],
        reason: "A sensor turns the room's warmth into data: that's input.",
        hint: "This part measures the room and tells the thermostat. Which job is that?" },
      { id: "furnace", name: "Signal that switches the furnace on", jobs: ["output"],
        reason: "The signal is a result sent to the furnace: that's output.",
        hint: "The thermostat sends this to the world to make something happen. Which job is that?" },
      { id: "chip", name: "Processor chip", jobs: ["processing"],
        reason: "The chip runs the thermostat's program: that's processing.",
        hint: "This chip follows the thermostat's instructions. Which job is that?" },
      { id: "touch", name: "Touchscreen", jobs: ["input", "output"],
        reason: "Your taps go in as data: that's input.",
        alsoReason: "The screen shows you the temperature: that's output.",
        hint: "This part does more than one thing: it listens to you and it talks to you. Which job fits?" },
      { id: "history", name: "Temperature history", jobs: ["storage"],
        reason: "The history is kept for later: that's storage.",
        hint: "Last week's numbers are still available this week. Which job is that?" },
      { id: "program", name: "Program deciding when to heat", jobs: ["processing"],
        reason: "The program compares the temperature to your goal and decides: that's processing.",
        hint: "This is a list of steps that makes a decision from the data. Which job is that?" },
      { id: "display", name: "Display showing the temperature", jobs: ["output"],
        reason: "The display is a result shown to you: that's output.",
        hint: "This part shows you a number. Which job is that?" },
    ] },
    { id: "car", name: "Car", short: "car", parts: [
      { id: "codes", name: "Stored trouble codes", jobs: ["storage"],
        reason: "Trouble codes are kept for a mechanic to read later: that's storage.",
        hint: "A mechanic can read these days after the problem happened. Which job is that?" },
      { id: "pedals", name: "Pedal and wheel sensors", jobs: ["input"],
        reason: "The sensors turn your driving into data: that's input.",
        hint: "These measure what you are doing and report it. Which job is that?" },
      { id: "chime", name: "Warning chime", jobs: ["output"],
        reason: "The chime is a result sent out to you: that's output.",
        hint: "This is the car getting your attention. Which job is that?" },
      { id: "engine", name: "Engine control computer", jobs: ["processing"],
        reason: "It works out how much fuel the engine needs: that's processing.",
        hint: "This part runs a program that decides what the engine should do. Which job is that?" },
      { id: "camera", name: "Backup camera", jobs: ["input"],
        reason: "A camera brings in a picture of what is behind you: that's input.",
        hint: "This part collects a view of the world for the car. Which job is that?" },
      { id: "dash", name: "Dashboard display", jobs: ["output"],
        reason: "The dashboard shows results to the driver: that's output.",
        hint: "This part shows the driver a speed and a fuel level. Which job is that?" },
      { id: "settings", name: "Saved seat and radio settings", jobs: ["storage"],
        reason: "Your settings are remembered for next time: that's storage.",
        hint: "The car remembers where you like the seat after you park. Which job is that?" },
      { id: "assist", name: "Driver-assist computer", jobs: ["processing"],
        reason: "It decides whether to warn you or brake: that's processing.",
        hint: "This part reads the data and makes a decision from it. Which job is that?" },
    ] },
    { id: "phone", name: "Smartphone", short: "smartphone", parts: [
      { id: "flash", name: "Flash storage with apps and photos", jobs: ["storage"],
        reason: "Flash memory keeps your apps and photos until you delete them: that's storage.",
        hint: "Your photos are still here tomorrow. Which job is that?" },
      { id: "touch", name: "Touchscreen", jobs: ["input", "output"],
        reason: "Your taps and swipes go in as data: that's input.",
        alsoReason: "The screen shows you the picture: that's output.",
        hint: "This part does more than one thing: it listens to you and it talks to you. Which job fits?" },
      { id: "speaker", name: "Speaker and vibration motor", jobs: ["output"],
        reason: "Sound and buzzing are results sent out to you: that's output.",
        hint: "These get your attention without you touching anything. Which job is that?" },
      { id: "camera", name: "Camera", jobs: ["input"],
        reason: "A camera brings in a picture as data: that's input.",
        hint: "This part collects light from the world. Which job is that?" },
      { id: "chip", name: "Processor chip", jobs: ["processing"],
        reason: "The chip runs every app, one small step at a time: that's processing.",
        hint: "This chip follows the instructions in every app. Which job is that?" },
      { id: "contacts", name: "Saved contacts and messages", jobs: ["storage"],
        reason: "Contacts and messages are kept for later: that's storage.",
        hint: "Your friends' numbers are still there when you reopen the phone. Which job is that?" },
      { id: "faceunlock", name: "Face-unlock program", jobs: ["processing"],
        reason: "The program compares the camera's picture to your face: that's processing.",
        hint: "This is a set of steps that compares and decides. Which job is that?" },
      { id: "screen", name: "Picture on the screen", jobs: ["output"],
        reason: "The picture is a result shown to you: that's output.",
        hint: "This is what the phone shows you, not what it takes in. Which job is that?" },
    ] },
  ];

  const deviceById = (id) => DEVICES.find((d) => d.id === id) || DEVICES[0];
  const partById = (deviceId, partId) => deviceById(deviceId).parts.find((p) => p.id === partId);

  // Is `job` an accepted answer for this part? Returns the reason, or the hint if not.
  function check(deviceId, partId, job) {
    const part = partById(deviceId, partId);
    if (!part) throw new Error(`No part ${partId} in ${deviceId}`);
    const index = part.jobs.indexOf(job);
    if (index < 0) return { correct: false, also: null, message: part.hint };
    const also = part.jobs.find((j) => j !== job) || null;
    const why = index === 0 ? part.reason : part.alsoReason;
    const message = also ? `${why} It also does ${LABELS[also]} work, so either bin works.` : why;
    return { correct: true, also, message };
  }

  // State: which device, which parts are sorted (partId -> job), which part is selected.
  function newState(deviceId) {
    return { device: deviceById(deviceId).id, placed: {}, selected: null };
  }
  const total = (state) => deviceById(state.device).parts.length;
  const sortedCount = (state) => Object.keys(state.placed).length;
  const isDone = (state) => sortedCount(state) === total(state);
  function filled(state) {
    // Which jobs have at least one part sorted into them.
    return JOBS.filter((j) => Object.values(state.placed).includes(j.id)).map((j) => j.id);
  }
  // Put the selected part in a bin. Returns the check result (or null if nothing selected).
  function place(state, job) {
    if (!state.selected) return null;
    const result = check(state.device, state.selected, job);
    if (result.correct) {
      state.placed[state.selected] = job;
      state.selected = null;
    }
    return result;
  }

  function element(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (key === "text") el.textContent = value;
      else el.setAttribute(key, value);
    }
    el.append(...children);
    return el;
  }

  function build(box) {
    box.addEventListener("keydown", (e) => e.stopPropagation());
    let state = newState({ console: "console", thermostat: "thermostat", car: "car", phone: "phone" }[box.dataset.device] || "console");

    const status = element("p", { class: "lab-status", "aria-live": "polite" });
    const progress = element("span", { class: "sorter-progress lab-muted" });
    const deviceButtons = DEVICES.map((d) => {
      const b = element("button", { type: "button", "aria-pressed": "false", text: d.name });
      b.addEventListener("click", () => { state = newState(d.id); render(); say(intro()); });
      return b;
    });
    const reset = element("button", { type: "button", class: "lab-quiet", text: "Reset" });
    reset.addEventListener("click", () => { state = newState(state.device); render(); say(intro()); });

    const tray = element("div", { class: "sorter-tray", role: "group", "aria-label": "Parts to sort" });
    const binButtons = {};
    const binParts = {};
    const bins = {};
    for (const job of JOBS) {
      binParts[job.id] = element("span", { class: "sorter-placed" });
      binButtons[job.id] = element("button", { type: "button", class: "sorter-bin", "data-job": job.id }, [
        element("span", { class: "sorter-bin-head" }, [
          element("span", { class: "sorter-bin-name", text: job.label }),
          element("span", { class: "sorter-bin-meaning", text: job.meaning })]),
        binParts[job.id],
      ]);
      binButtons[job.id].addEventListener("click", () => choose(job.id));
      bins[job.id] = binButtons[job.id];
    }
    const arrow = (cls, glyph) => element("span", { class: `sorter-arrow ${cls}`, "aria-hidden": "true", text: glyph });
    const stage = element("div", { class: "sorter-stage" }, [
      bins.input, arrow("sorter-a1", "→"), bins.processing, arrow("sorter-a2", "→"), bins.output,
      arrow("sorter-a3", "⇅"), bins.storage,
    ]);

    function intro() {
      const d = deviceById(state.device);
      return `Pick a part of the ${d.short}, then pick the job it does.`;
    }
    function say(html) { status.replaceChildren(...[].concat(html)); }

    function selectPart(partId) {
      state.selected = state.selected === partId ? null : partId;
      const part = state.selected && partById(state.device, state.selected);
      render();
      focusPart(partId);
      say(part ? [element("strong", { text: part.name }), `. Where does it belong?`] : intro());
    }

    function choose(job) {
      if (!state.selected) {
        say(isDone(state) ? "Everything is sorted. Try another device or press Reset." : "Pick a part from the tray first.");
        return;
      }
      const partId = state.selected;
      const part = partById(state.device, partId);
      const result = place(state, job);
      render();
      if (result.correct) {
        const msg = [element("span", { class: "lab-ok", text: "✓ " }), `${part.name}: ${result.message}`];
        if (isDone(state)) {
          msg.push(element("br"), element("strong", { text: "All four jobs are covered." }), ` A ${deviceById(state.device).short} is a computer. Try another device.`);
        }
        say(msg);
        focusPart();
      } else {
        const chip = tray.querySelector(`[data-part="${partId}"]`);
        if (chip) {
          chip.classList.add("sorter-shake");
          chip.addEventListener("animationend", () => chip.classList.remove("sorter-shake"), { once: true });
        }
        say([element("span", { class: "lab-warn", text: "Not yet. " }), result.message]);
      }
    }

    // Rendering rebuilds the tray, which drops the keyboard focus: put it back on the part,
    // or on the first one left (or on Reset, when the tray is empty).
    function focusPart(partId) {
      const target = tray.querySelector(`[data-part="${partId}"]`) || tray.querySelector("[data-part]") || reset;
      target.focus();
    }

    function render() {
      const device = deviceById(state.device);
      deviceButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(DEVICES[i].id === state.device)));
      const chips = device.parts.filter((p) => !(p.id in state.placed)).map((p) => {
        const chip = element("button", { type: "button", class: "sorter-chip", "data-part": p.id,
          "aria-pressed": String(state.selected === p.id), text: p.name });
        chip.addEventListener("click", () => selectPart(p.id));
        return chip;
      });
      tray.replaceChildren(...chips);
      tray.hidden = chips.length === 0;
      const lit = isDone(state);
      for (const job of JOBS) {
        const mine = device.parts.filter((p) => state.placed[p.id] === job.id);
        binParts[job.id].replaceChildren(...mine.map((p) => element("span", { class: "sorter-part", text: `✓ ${p.name}` })));
        binButtons[job.id].classList.toggle("sorter-lit", lit);
        binButtons[job.id].disabled = false;
      }
      progress.textContent = `${sortedCount(state)} of ${total(state)} sorted`;
    }

    box.replaceChildren(
      element("div", { class: "lab-bar" }, [
        element("p", { class: "lab-title", text: "Sort the parts" }),
        element("div", { class: "sorter-devices", role: "group", "aria-label": "Device" }, deviceButtons),
        progress, reset]),
      element("div", { class: "sorter-body" }, [tray, stage]),
      status);
    render();
    say(intro());
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { DEVICES, JOBS, check, newState, sortedCount, isDone, filled, place };
  } else {
    const start = () => document.querySelectorAll("div.lab[data-kind='sorter']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
