// "Pull the plug" lab (Lecture 4). In a lecture, write
//
//   ::: {.lab kind="plug"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab" data-kind="plug">,
// which this script fills. Students open apps (each is copied from storage, the vault, onto
// the workbench, RAM), make changes, save some of them, then cut the power. The report
// shows what was only in RAM (lost) and what was in storage (kept).
//
// The rules are plain functions on an immutable state (initial, step, ramUsed, outage),
// tested in tests/lab-plug.test.js. The rest of this file only draws that state.

(function () {
  "use strict";

  const RAM_GB = 8;

  // gb: RAM the app uses. file: what its saved work is called in storage (null: nothing
  // to save). noun/progress: how its unsaved work is described.
  const ITEMS = [
    { id: "essay", name: "Essay", gb: 1, file: "essay.docx" },
    { id: "photo", name: "Photo editor", gb: 2, file: "holiday.png" },
    { id: "browser", name: "Web browser", gb: 3, file: null },
    { id: "game", name: "Game", gb: 4, file: "progress.sav", progress: true },
    { id: "music", name: "Music player", gb: 0.5, file: null },
  ];

  const byId = (id) => ITEMS.find((item) => item.id === id);

  // Work is tracked as unsaved (changes made since the last save, in RAM only) and
  // saved (how many versions have been copied to storage).
  function initial() {
    const work = {};
    ITEMS.filter((item) => item.file).forEach((item) => { work[item.id] = { unsaved: 0, saved: 0 }; });
    return { power: true, open: [], work, outage: null, last: null };
  }

  function ramUsed(state) {
    return state.open.reduce((sum, id) => sum + byId(id).gb, 0);
  }

  function unsavedText(item, n) {
    return item.progress ? "progress since your last save" : `${n} unsaved ${n === 1 ? "change" : "changes"}`;
  }

  // What a power cut would take and leave. lost: the unsaved work, then "everything you
  // had open"; kept: every app in storage, then each saved file. clean: nothing unsaved.
  function outage(state) {
    const lost = [];
    state.open.forEach((id) => {
      const item = byId(id);
      const work = state.work[id];
      if (work && work.unsaved > 0) lost.push({ id, text: `${item.name}: ${unsavedText(item, work.unsaved)}` });
    });
    const clean = lost.length === 0;
    if (state.open.length > 0) lost.push({ id: null, text: "everything you had open" });
    const kept = [{ id: null, text: `all ${ITEMS.length} apps` }];
    ITEMS.filter((item) => item.file && state.work[item.id].saved > 0).forEach((item) => {
      kept.push({ id: item.id, text: savedText(item, state.work[item.id].saved), short: `${item.file} (v${state.work[item.id].saved})` });
    });
    return { lost, kept, clean, hadOpen: state.open.length > 0 };
  }

  function savedText(item, version) {
    return `${item.file}, saved version ${version}`;
  }

  // Returns a new state; the old one is never changed. state.last says what just happened
  // (ok: false means the action was refused), and the screen turns that into words.
  function step(state, action) {
    const item = action.id ? byId(action.id) : null;
    const same = (last) => ({ ...state, last });
    const isOpen = item && state.open.includes(item.id);
    switch (action.type) {
      case "open": {
        if (!state.power || !item || isOpen) return same({ type: "open", id: action.id, ok: false, reason: "invalid" });
        if (ramUsed(state) + item.gb > RAM_GB) {
          return same({ type: "open", id: item.id, ok: false, reason: "full", free: RAM_GB - ramUsed(state) });
        }
        return { ...state, open: [...state.open, item.id], last: { type: "open", id: item.id, ok: true } };
      }
      case "change": {
        if (!isOpen || !state.work[item.id]) return same({ type: "change", id: action.id, ok: false, reason: "invalid" });
        const work = { ...state.work, [item.id]: { ...state.work[item.id], unsaved: state.work[item.id].unsaved + 1 } };
        return { ...state, work, last: { type: "change", id: item.id, ok: true } };
      }
      case "save": {
        const w = item && state.work[item.id];
        if (!isOpen || !w || w.unsaved === 0) return same({ type: "save", id: action.id, ok: false, reason: "invalid" });
        const work = { ...state.work, [item.id]: { unsaved: 0, saved: w.saved + 1 } };
        return { ...state, work, last: { type: "save", id: item.id, ok: true, version: w.saved + 1 } };
      }
      case "close": {
        if (!isOpen) return same({ type: "close", id: action.id, ok: false, reason: "invalid" });
        const w = state.work[item.id];
        const lost = w ? w.unsaved : 0;
        const work = w ? { ...state.work, [item.id]: { ...w, unsaved: 0 } } : state.work;
        return { ...state, open: state.open.filter((id) => id !== item.id), work, last: { type: "close", id: item.id, ok: true, lost } };
      }
      case "unplug": {
        if (!state.power) return same({ type: "unplug", ok: false, reason: "invalid" });
        const report = outage(state);
        const work = {};
        Object.keys(state.work).forEach((id) => { work[id] = { ...state.work[id], unsaved: 0 }; });
        return { power: false, open: [], work, outage: report, last: { type: "unplug", ok: true } };
      }
      case "power": {
        if (state.power) return same({ type: "power", ok: false, reason: "invalid" });
        return { ...state, power: true, last: { type: "power", ok: true } };
      }
      default:
        return same({ type: action.type, ok: false, reason: "invalid" });
    }
  }

  // --- Words for the status line ---------------------------------------------------

  const GB = (n) => `${n} GB`;

  function statusFor(state) {
    const last = state.last;
    const item = last && last.id ? byId(last.id) : null;
    if (!last) return ["Open some apps, make changes, and save some of them. Then pull the plug."];
    if (!last.ok) {
      if (last.reason === "full") {
        return [["bad", "RAM is full. "], "Close something before you open more. ",
          ["muted", `${item.name} needs ${GB(item.gb)}; ${GB(last.free)} is free.`]];
      }
      return ["Nothing happened."];
    }
    switch (last.type) {
      case "open":
        return [`${item.name} was copied from storage to RAM. `, ["muted", "It is still in storage too."]];
      case "change":
        return [`You changed the ${item.name.toLowerCase()}. `, ["warn", "The change is only in RAM so far."]];
      case "save":
        return [["ok", "Saved. "], `A copy of your work is now in storage: ${savedText(item, last.version)}.`];
      case "close":
        return last.lost > 0
          ? [["bad", `Closed ${item.name}. `], "Its unsaved work is gone, because it was only in RAM."]
          : [`Closed ${item.name}. `, ["muted", "It is still in storage."]];
      case "unplug": {
        const o = state.outage;
        if (o.clean) {
          return [["ok", "Nothing was lost: you had saved everything. "],
            o.hadOpen ? "The open apps closed, but they are still in storage." : "The workbench was already empty."];
        }
        return [["bad", "Power cut. "], "Everything on the workbench is gone. Storage kept what it held."];
      }
      default:
        return [["ok", "Power is back. "], "RAM is volatile: it forgets without power. Storage is non-volatile. ",
          ["muted", "Open your apps again: they load from storage."]];
    }
  }

  // --- The screen -----------------------------------------------------------------

  function element(tag, attrs, children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "text") el.textContent = v;
      else el.setAttribute(k, v);
    });
    (children || []).forEach((child) => el.append(child));
    return el;
  }

  function build(box) {
    let state = initial();
    let focusKeys = [];

    const power = element("button", { type: "button", class: "lab-primary", "data-key": "power" });
    const reset = element("button", { type: "button", class: "lab-quiet", "data-key": "reset", text: "Reset" });
    const bar = element("div", { class: "lab-bar" }, [element("p", { class: "lab-title", text: "Pull the plug" }), power, reset]);
    const stage = element("div", { class: "plug-stage" });
    const status = element("p", { class: "lab-status", "aria-live": "polite" });
    box.replaceChildren(bar, stage, status);

    function act(action, keys) {
      state = step(state, action);
      focusKeys = keys;
      draw();
    }

    function button(label, key, onClick, opts) {
      const b = element("button", { type: "button", "data-key": key, text: label });
      if (opts && opts.label) b.setAttribute("aria-label", opts.label);
      if (opts && opts.disabled) b.disabled = true;
      b.addEventListener("click", onClick);
      return b;
    }

    function benchBlock(id) {
      const item = byId(id);
      const work = state.work[id];
      const badge = element("span", { class: "plug-badge" });
      if (!work) {
        badge.className += " lab-muted";
        badge.textContent = "nothing to save";
      } else if (work.unsaved > 0) {
        badge.className += " lab-warn";
        badge.textContent = `✗ ${item.progress ? "unsaved progress" : unsavedText(item, work.unsaved)}`;
      } else if (work.saved > 0) {
        badge.className += " lab-ok";
        badge.textContent = `✓ saved, version ${work.saved}`;
      } else {
        badge.className += " lab-muted";
        badge.textContent = "no changes yet";
      }
      const buttons = [];
      if (work) {
        buttons.push(button("Change", `change:${id}`, () => act({ type: "change", id }, [`change:${id}`]),
          { label: `Make changes in ${item.name}` }));
        buttons.push(button("Save", `save:${id}`, () => act({ type: "save", id }, [`save:${id}`, `change:${id}`]),
          { label: `Save ${item.name}`, disabled: work.unsaved === 0 }));
      }
      buttons.push(button("Close", `close:${id}`, () => act({ type: "close", id }, [`open:${id}`, "power"]),
        { label: `Close ${item.name}` }));
      const dirty = work && work.unsaved > 0;
      return element("div", { class: "plug-block" + (dirty ? " plug-dirty" : ""), style: `--gb: ${item.gb}` }, [
        element("p", { class: "plug-block-head" }, [
          element("strong", { text: item.name }), element("span", { class: "lab-muted", text: ` ${GB(item.gb)}` })]),
        badge,
        element("div", { class: "plug-actions" }, buttons),
      ]);
    }

    function reportList(heading, mark, markClass, entries) {
      return element("div", { class: "plug-report-part" }, [
        element("p", { class: "plug-report-head", text: heading }),
        element("ul", {}, entries.map((text) => element("li", {}, [
          element("span", { class: markClass, "aria-hidden": "true", text: mark }), ` ${text}`]))),
      ]);
    }

    function benchBody() {
      if (state.power) {
        if (state.open.length === 0) {
          return element("p", { class: "plug-empty lab-muted", text: "The workbench is empty. Open an app from the vault." });
        }
        return element("div", { class: "plug-bench" }, state.open.map(benchBlock));
      }
      const o = state.outage;
      if (!o) return element("p", { class: "plug-empty lab-muted", text: "No power. RAM is blank." });
      const parts = [element("p", { class: "plug-report-title", text: "No power: the workbench is blank." })];
      if (o.clean) {
        parts.push(element("p", {}, [element("span", { class: "lab-ok", text: "✓ Nothing was lost: you had saved everything." })]));
        if (o.hadOpen) parts.push(element("p", { class: "lab-muted", text: "The open apps closed. They are still in storage." }));
      } else {
        parts.push(reportList("Lost (was only in RAM):", "✗", "lab-bad", o.lost.map((e) => e.text)));
      }
      // The saved files share one line, so a long report still fits.
      const kept = [o.kept[0].text];
      const files = o.kept.filter((e) => e.id).map((e) => e.short);
      if (files.length) kept.push(`saved work: ${files.join(", ")}`);
      parts.push(reportList("Kept (in storage):", "✓", "lab-ok", kept));
      return element("div", { class: "plug-report" }, parts);
    }

    function vaultRow(item) {
      const work = state.work[item.id];
      const isOpen = state.open.includes(item.id);
      const note = !item.file ? "app only: nothing to save"
        : work.saved > 0 ? savedText(item, work.saved)
        : `${item.file}: no saved version yet`;
      const saved = item.file && work.saved > 0;
      const line = element("p", { class: "plug-row-note" }, [
        saved ? element("span", { class: "lab-ok", "aria-hidden": "true", text: "✓ " }) : "", note]);
      const head = element("p", { class: "plug-row-head" }, [
        element("strong", { text: item.name }), element("span", { class: "lab-muted", text: ` ${GB(item.gb)}` }),
        isOpen ? element("span", { class: "plug-copy", text: " copy in RAM" }) : ""]);
      return element("li", { class: "plug-row" }, [
        element("div", {}, [head, line]),
        button("Open", `open:${item.id}`, () => act({ type: "open", id: item.id }, [`open:${item.id}`, `change:${item.id}`, `close:${item.id}`]),
          { label: `Open ${item.name}`, disabled: !state.power || isOpen }),
      ]);
    }

    function draw() {
      const used = ramUsed(state);
      power.textContent = state.power ? "Pull the plug" : "Turn the power back on";
      power.setAttribute("data-key", "power");
      power.onclick = () => act({ type: state.power ? "unplug" : "power" }, ["power"]);
      reset.onclick = () => { state = initial(); focusKeys = ["power"]; draw(); };

      const meter = element("div", { class: "plug-meter", role: "img", "aria-label": `${used} of ${RAM_GB} GB in use` },
        state.open.map((id) => element("span", { class: "plug-seg", style: `flex-grow: ${byId(id).gb}` })));
      meter.append(element("span", { class: "plug-free", style: `flex-grow: ${RAM_GB - used}` }));

      const ram = element("div", { role: "group", class: "plug-panel plug-ram" + (state.power ? "" : " plug-off") }, [
        element("div", { class: "plug-head" }, [element("span", { text: "RAM: the workbench" }),
          element("span", { class: "plug-tag", text: "volatile" })]),
        element("div", { class: "plug-usage" }, [element("p", { class: "plug-used", text: `${used} of ${RAM_GB} GB in use` }), meter]),
        benchBody(),
      ]);
      const vault = element("div", { role: "group", class: "plug-panel plug-vault" }, [
        element("div", { class: "plug-head" }, [element("span", { text: "Storage: the vault" }),
          element("span", { class: "plug-tag", text: "non-volatile" })]),
        element("ul", { class: "plug-rows" }, ITEMS.map(vaultRow)),
      ]);
      stage.replaceChildren(ram, vault);

      status.replaceChildren(...statusFor(state).map((part) => Array.isArray(part)
        ? element("span", { class: `lab-${part[0]}`, text: part[1] }) : document.createTextNode(part)));

      for (const key of focusKeys) {
        const target = box.querySelector(`[data-key="${key}"]`);
        if (target && !target.disabled) { target.focus(); break; }
      }
    }

    // Keep reveal.js from changing slides when a student presses Space or an arrow key here.
    box.addEventListener("keydown", (e) => e.stopPropagation());
    draw();
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { ITEMS, RAM_GB, initial, step, ramUsed, outage };
  } else {
    const start = () => document.querySelectorAll("div.lab[data-kind='plug']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
