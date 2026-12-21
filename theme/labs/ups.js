// Course lab: Load the UPS (Lecture 6). In a lecture, write
//
//   ::: {.lab kind="ups"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab">, which this
// script fills. Students plug eight devices into a small UPS (battery outlets, surge-only
// outlets, or the wall), watch the load meter, then cut the wall power to see what stays on
// and what happens to the desktop PC. The UPS figures come from the lecture slide and
// curriculum/data/ups.yml (CyberPower SX650U: 360 W, 4 + 4 outlets, 9 minutes at half load,
// 2 at full load; the 80% rule; no laser printer). The device wattages are the course's own
// illustrative round numbers, and the lab says so.
//
// The logic (load, evaluate, outage, move) is plain functions, tested in tests/lab-ups.test.js.

(function () {
  "use strict";

  const UPS = {
    name: "CyberPower SX650U",
    va: 650,
    watts: 360,
    batteryOutlets: 4,
    surgeOutlets: 4,
    limit: 0.8,         // stay under about 80% of the watt rating (Eaton, APC)
    nearFull: 0.95,     // "about at full load" for the 2 minute band
    halfLoadMinutes: 9, // maker's figure at half load, new and fully charged
    fullLoadMinutes: 2, // maker's figure at full load
  };
  const LIMIT_WATTS = UPS.watts * UPS.limit; // 288

  // Example wattages only; not from a source.
  const DEVICES = [
    { id: "pc", name: "Desktop PC", watts: 200, sprite: "desktop-tower" },
    { id: "monitor", name: "Monitor", watts: 30, sprite: "monitor" },
    { id: "monitor2", name: "Second monitor", watts: 30, sprite: "monitor" },
    { id: "router", name: "Router and modem", watts: 15, sprite: "router" },
    { id: "console", name: "Game console", watts: 150, sprite: "game-console" },
    { id: "inkjet", name: "Inkjet printer", watts: 20, sprite: "printer" },
    { id: "laser", name: "Laser printer", watts: 500, sprite: "printer" },
    { id: "lamp", name: "Desk lamp", watts: 10, sprite: null },
  ];
  const ZONES = ["battery", "surge", "wall"];
  const CAPACITY = { battery: UPS.batteryOutlets, surge: UPS.surgeOutlets, wall: Infinity };
  const ZONE_NAMES = { battery: "battery + surge outlets", surge: "surge-only outlets", wall: "the wall" };

  const byId = (id) => DEVICES.find((d) => d.id === id);

  // Every device starts plugged straight into the wall.
  function start() {
    return Object.fromEntries(DEVICES.map((d) => [d.id, "wall"]));
  }

  function inZone(assignments, zone) {
    return DEVICES.filter((d) => assignments[d.id] === zone);
  }

  // Total watts on the battery outlets. Surge-only and wall devices don't count.
  function load(assignments) {
    return inZone(assignments, "battery").reduce((sum, d) => sum + d.watts, 0);
  }

  // The runtime band, built only from the maker's two figures (half load and full load).
  function runtimeBand(watts) {
    if (watts <= 0) return { key: "none", text: "Nothing is on the battery outlets." };
    if (watts > UPS.watts) return { key: "over", text: "Overloaded: the UPS can't carry this." };
    if (watts <= UPS.watts / 2) return { key: "long", text: `About ${UPS.halfLoadMinutes} minutes or more` };
    if (watts >= UPS.watts * UPS.nearFull) return { key: "full", text: `About ${UPS.fullLoadMinutes} minutes` };
    return { key: "mid", text: `Between ${UPS.fullLoadMinutes} and ${UPS.halfLoadMinutes} minutes` };
  }

  // ok: at most 80% of the rating. close: over 80% but within the rating. over: past the rating.
  function verdictFor(watts) {
    return watts > UPS.watts ? "over" : watts > LIMIT_WATTS ? "close" : "ok";
  }

  // Load, verdict, runtime, and warnings for the current plugging.
  function evaluate(assignments, options) {
    const usb = !!(options && options.usb);
    const watts = load(assignments);
    const verdict = verdictFor(watts);
    const warnings = [];
    if (assignments.laser === "battery" || assignments.laser === "surge") {
      warnings.push({ key: "laser", text: "Don't plug a laser printer into a UPS, on either kind of outlet." });
    }
    if (assignments.pc === "battery" && !usb) {
      warnings.push({ key: "no-usb", text: "Nothing will tell the PC to shut down when the battery runs low." });
    }
    return { watts, percent: (watts / UPS.watts) * 100, verdict, runtime: runtimeBand(watts), warnings };
  }

  // What happens when the wall power is cut: which devices stay on, and the PC's outcome.
  function outage(assignments, options) {
    const usb = !!(options && options.usb);
    const overloaded = evaluate(assignments, { usb }).verdict === "over";
    const on = {};
    DEVICES.forEach((d) => { on[d.id] = assignments[d.id] === "battery" && !overloaded; });
    let pc;
    if (assignments.pc !== "battery") pc = "lost-power";
    else if (overloaded) pc = "overload";
    else pc = usb ? "safe-shutdown" : "unattended";
    const notes = [];
    if (on.router) notes.push("router-up");
    if (on.inkjet) notes.push("printer-waste");
    return { on, pc, overloaded, notes };
  }

  // Move a device to a zone. Each UPS zone has 4 outlets; the wall holds everything.
  function move(assignments, deviceId, zone) {
    if (!byId(deviceId) || !ZONES.includes(zone)) return { ok: false, reason: "unknown", assignments };
    if (assignments[deviceId] === zone) return { ok: true, same: true, assignments };
    if (inZone(assignments, zone).length >= CAPACITY[zone]) return { ok: false, reason: "full", assignments };
    return { ok: true, assignments: { ...assignments, [deviceId]: zone } };
  }

  const PC_OUTCOMES = {
    "safe-shutdown": "The PC keeps running, and the UPS tells it to save and shut down in time.",
    unattended: "The PC keeps running for a few minutes. If no one shuts it down, it loses power when the battery runs out.",
    "lost-power": "The PC lost power at once. Unsaved work is gone.",
    overload: "The UPS was overloaded, so the PC lost power at once. Unsaved work is gone.",
  };
  const NOTES = {
    "router-up": "The router is on battery, so the network stays up.",
    "printer-waste": "A printer on battery outlets wastes battery.",
  };

  // ---- DOM ----

  function element(tag, attrs, children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "text") el.textContent = v;
      else el.setAttribute(k, v);
    });
    (children || []).forEach((child) => el.append(child));
    return el;
  }

  const ICONS = { ok: "✓", close: "!", over: "✗" };
  const VERDICTS = {
    ok: ["lab-ok", "Under 80%: good"],
    close: ["lab-warn", "Over 80%: too close to the limit"],
    over: ["lab-bad", `Overloaded: more than ${UPS.watts} W`],
  };
  const PROMPT = "Plug devices into the UPS. Keep the battery load under 80%. Then cut the wall power.";

  function build(box) {
    const root = box.dataset.root || "";
    let assignments = start();
    let usb = false;
    let cut = false;
    let selected = null;
    let message = "";

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const cutButton = element("button", { type: "button", class: "lab-primary" });
    const usbButton = element("button", { type: "button", "aria-pressed": "false", text: "USB cable to the PC: off" });
    const resetButton = element("button", { type: "button", class: "lab-quiet", text: "Reset" });
    const power = element("span", { class: "ups-power" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "Load the UPS" }), power, cutButton, usbButton, resetButton]);

    const zones = {};
    ZONES.forEach((zone) => {
      const title = {
        battery: "Battery + surge outlets",
        surge: "Surge-only outlets",
        wall: "Not on the UPS (wall)",
      }[zone];
      const here = element("button", { type: "button", class: "ups-here", hidden: "", text: zone === "wall" ? "Unplug" : "Plug in" });
      const list = element("div", { class: "ups-slots" });
      const head = element("div", { class: "ups-zone-head" }, [
        element("p", { class: "ups-zone-title", text: title }), here]);
      const section = element("div", { role: "group", class: `ups-zone ups-zone-${zone}`, "aria-label": title }, [head, list]);
      here.addEventListener("click", () => place(zone));
      zones[zone] = { section, here, list };
    });
    const stage = element("div", { class: "ups-stage" }, ZONES.map((z) => zones[z].section));

    const fill = element("div", { class: "ups-fill" });
    const track = element("div", { class: "ups-track" }, [
      fill,
      element("span", { class: "ups-mark", style: `left:${UPS.limit * 100}%` }),
    ]);
    const marks = element("div", { class: "ups-scale lab-muted" }, [
      element("span", { text: "0 W" }),
      element("span", { class: "ups-scale-limit", style: `left:${UPS.limit * 100}%`, text: `80% = ${LIMIT_WATTS} W` }),
      element("span", { text: `${UPS.watts} W` }),
    ]);
    const reading = element("p", { class: "ups-reading" });
    const verdict = element("p", { class: "ups-verdict" });
    const runtime = element("p", { class: "ups-runtime" });
    const meter = element("div", { class: "ups-meter" }, [
      element("div", { class: "ups-gauge" }, [
        element("p", { class: "ups-meter-title", text: "Battery outlet load" }), track, marks]),
      element("div", { class: "ups-readout" }, [reading, verdict, runtime]),
    ]);
    const status = element("p", { class: "lab-status", "aria-live": "polite" });
    const note = element("p", { class: "lab-muted ups-note",
      text: `Example wattages: check the label on your own equipment. Runtimes: ${UPS.name} maker figures, new battery.` });

    function chip(d) {
      const children = [];
      children.push(d.sprite
        ? element("img", { src: `${root}images/props/${d.sprite}.webp`, alt: "", width: "28", height: "28" })
        : element("span", { class: "ups-nosprite", "aria-hidden": "true" }));
      children.push(element("span", { class: "ups-name", text: d.name }));
      let tag = `${d.watts} W`;
      let cls = "ups-watts";
      if (cut) {
        const isOn = result.on[d.id];
        tag = isOn ? "\u2713 on" : "\u2717 off";
        cls += isOn ? " lab-ok" : " lab-bad";
      }
      children.push(element("span", { class: cls, text: tag }));
      const button = element("button", {
        type: "button",
        class: "ups-chip" + (cut && !result.on[d.id] ? " ups-off" : ""),
        "aria-pressed": String(selected === d.id),
        "data-id": d.id,
      }, children);
      // Nothing moves during an outage: a PC that lost power can't be plugged in and saved.
      button.disabled = cut;
      button.addEventListener("click", () => {
        selected = selected === d.id ? null : d.id;
        message = selected ? `${d.name} (${d.watts} W) selected. Choose where to plug it in.` : "";
        render(d.id);
      });
      return button;
    }

    let result = outage(assignments, { usb });

    function render(focusId) {
      const ev = evaluate(assignments, { usb });
      result = outage(assignments, { usb });
      power.textContent = cut ? "✗ Wall power: off" : "✓ Wall power: on";
      power.className = "ups-power " + (cut ? "lab-bad" : "lab-ok");
      cutButton.textContent = cut ? "Restore power" : "Cut the wall power";
      usbButton.disabled = cut;
      usbButton.setAttribute("aria-pressed", String(usb));
      usbButton.textContent = `USB cable to the PC: ${usb ? "on" : "off"}`;

      ZONES.forEach((zone) => {
        const z = zones[zone];
        const devices = inZone(assignments, zone);
        const cap = CAPACITY[zone];
        z.list.replaceChildren(...devices.map(chip));
        if (zone !== "wall") {
          for (let i = devices.length; i < cap; i++) {
            z.list.append(element("div", { class: "ups-empty", text: "empty outlet" }));
          }
        }
        z.here.hidden = !selected || assignments[selected] === zone;
        if (selected) z.here.setAttribute("aria-label", `Move ${byId(selected).name} to ${ZONE_NAMES[zone]}`);
      });

      const [cls, words] = VERDICTS[ev.verdict];
      fill.style.width = Math.min(100, ev.percent) + "%";
      fill.className = `ups-fill ups-fill-${ev.verdict}`;
      reading.textContent = `${ev.watts} W of ${UPS.watts} W (${Math.round(ev.percent)}%)`;
      verdict.className = `ups-verdict ${cls}`;
      verdict.textContent = `${ICONS[ev.verdict]} ${words}`;
      runtime.textContent = ev.watts > 0 && ev.verdict !== "over"
        ? `${cut ? "Runs for" : "Estimated runtime"}: ${ev.runtime.text.charAt(0).toLowerCase()}${ev.runtime.text.slice(1)}`
        : ev.runtime.text;
      status.replaceChildren(...statusParts(ev));
      if (focusId) {
        const again = box.querySelector(`.ups-chip[data-id="${focusId}"]`);
        if (again) again.focus();
      }
    }

    // The status line: what just happened, then any warnings (or, in an outage, the outcome).
    function statusParts(ev) {
      const parts = [];
      if (message) parts.push(element("span", { text: message + " " }));
      if (cut) {
        parts.push(element("span", { text: [PC_OUTCOMES[result.pc], ...result.notes.map((n) => NOTES[n]), "Restore the power to change the setup."].join(" ") }));
      } else {
        if (!message && ev.warnings.length === 0) parts.push(element("span", { text: PROMPT }));
        ev.warnings.forEach((w) => parts.push(element("span", { class: "lab-warn", text: `! ${w.text} ` })));
      }
      return parts;
    }

    function place(zone) {
      if (!selected) return;
      const d = byId(selected);
      const moved = move(assignments, selected, zone);
      const id = selected;
      if (!moved.ok) {
        message = `That zone is full (${CAPACITY[zone]} of ${CAPACITY[zone]}).`;
        render(id);
        return;
      }
      assignments = moved.assignments;
      selected = null;
      message = `${d.name} is on ${zone === "wall" ? "the wall, not the UPS" : "the " + ZONE_NAMES[zone]}.`;
      render(id);
    }

    cutButton.addEventListener("click", () => {
      cut = !cut;
      selected = null;
      message = cut ? "" : "Power is back. " + PROMPT;
      render();
    });
    usbButton.addEventListener("click", () => {
      usb = !usb;
      message = usb ? "USB cable connected. Software on the PC can now shut it down before the battery runs out." : "USB cable removed.";
      render();
    });
    resetButton.addEventListener("click", () => {
      assignments = start();
      usb = false;
      cut = false;
      selected = null;
      message = "";
      render();
    });

    box.replaceChildren(bar, stage, meter, status, note);
    render();
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { UPS, LIMIT_WATTS, DEVICES, ZONES, CAPACITY, PC_OUTCOMES, start, load, verdictFor, runtimeBand, evaluate, outage, move };
  } else {
    const startAll = () => document.querySelectorAll("div.lab[data-kind='ups']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
