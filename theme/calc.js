// Course calculators. In a lecture, write
//
//   ::: {.calc kind="bandwidth" width="3840" height="2160"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="calc">,
// which this script fills with labeled inputs, a result, and the steps behind it,
// in the same Step | Work table the worked examples use. Attributes preset inputs;
// steps="closed" starts the steps folded, to save room on a slide.
//
// Each calculator's arithmetic is a plain function, tested in tests/calc.test.js.
// The calculators work things out; the lecture's problems ask students to choose
// the inputs and decide what the result means.

(function () {
  "use strict";

  // 2985984000 -> "2,985,984,000"
  function grouped(n) {
    return n.toLocaleString("en-US", { maximumFractionDigits: 3 });
  }

  // Three significant figures, for a rounded result: 11.943936 -> "11.9"
  function rounded(n) {
    return grouped(Number(n.toPrecision(3)));
  }

  const UNIT_BITS = { Gbps: 1e9, Mbps: 1e6 };

  // Above this share of a link's top speed, a picture may not fit: real links also
  // send timing signals and spend part of their speed on encoding, which can make the
  // true need about 1.5 times this estimate (curriculum/data/display-bandwidth.yml).
  const CLOSE_CALL = 2 / 3;

  // The bits per second a picture needs at minimum, and whether a link can carry it.
  function bandwidth({ width, height, bits, fps, screens = 1, link, linkUnit = "Gbps" }) {
    const pixels = width * height;
    const perFrame = pixels * bits;
    const perSecond = perFrame * fps;
    const need = perSecond * screens;
    const needGbps = need / 1e9;
    const steps = [
      ["Pixels per frame", `${grouped(width)} × ${grouped(height)} = ${grouped(pixels)} pixels`],
      ["Bits per frame", `${grouped(pixels)} × ${grouped(bits)} bits = ${grouped(perFrame)} bits`],
      ["Bits per second", `${grouped(perFrame)} × ${grouped(fps)} frames = ${grouped(perSecond)} bits`],
    ];
    if (screens !== 1) {
      steps.push(["Screens", `${grouped(perSecond)} × ${grouped(screens)} screens = ${grouped(need)} bits`]);
    }
    steps.push(["In Gbps", `${grouped(need)} ÷ 1,000,000,000 = ${rounded(needGbps)} Gbps`]);

    const result = { need, needGbps, steps, headline: `Needs at least ${rounded(needGbps)} Gbps`, verdict: null };
    if (link > 0) {
      const ratio = need / (link * UNIT_BITS[linkUnit]);
      const share = `${Math.round(ratio * 100)}% of the link's ${grouped(link)} ${linkUnit}`;
      steps.push(["Compare", `${rounded(needGbps)} Gbps is ${share}`]);
      result.ratio = ratio;
      result.verdict =
        ratio > 1 ? { kind: "no", text: "Too much: the link can't carry this picture." }
        : ratio > CLOSE_CALL ? { kind: "close", text: "Close call: over two-thirds of the link. Check the specs." }
        : { kind: "fits", text: "Fits, with room to spare." };
    }
    return result;
  }

  // What each calculator asks for. A field with `units` gets a menu, read as key + "Unit".
  // `optional` fields may be left blank (the bandwidth link: leave it out to just measure).
  const KINDS = {
    bandwidth: {
      title: "Display bandwidth calculator",
      compute: bandwidth,
      fields: [
        { key: "width", label: "Width", unit: "pixels", value: 1920 },
        { key: "height", label: "Height", unit: "pixels", value: 1080 },
        { key: "bits", label: "Color", unit: "bits per pixel", value: 24 },
        { key: "fps", label: "Frame rate", unit: "frames per second", value: 60 },
        { key: "screens", label: "Screens", unit: "", value: 1 },
        { key: "link", label: "Link speed", units: ["Gbps", "Mbps"], value: "", optional: true },
      ],
    },
  };

  const VERDICT_ICONS = { fits: "✓", close: "!", no: "✗" };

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
    const kind = KINDS[box.dataset.kind];
    if (!kind) {
      box.textContent = `Unknown calculator: ${box.dataset.kind}`;
      return;
    }
    const inputs = {};
    const fields = kind.fields.map((field) => {
      const preset = box.dataset[field.key];
      const input = element("input", {
        type: "number", min: "0", step: "any", inputmode: "decimal",
        value: preset !== undefined ? preset : field.value,
      });
      inputs[field.key] = input;
      const entry = [input];
      if (field.units) {
        const menu = element("select", { "aria-label": `${field.label} unit` },
          field.units.map((u) => element("option", { value: u, text: u })));
        menu.value = box.dataset[field.key + "Unit"] || field.units[0];
        inputs[field.key + "Unit"] = menu;
        entry.push(menu);
      } else if (field.unit) {
        entry.push(element("span", { class: "calc-unit", text: field.unit }));
      }
      return element("label", { class: "calc-field" }, [
        element("span", { class: "calc-label", text: field.label }),
        element("span", { class: "calc-entry" }, entry),
      ]);
    });

    const headline = element("p", { class: "calc-headline" });
    const verdict = element("p", { class: "calc-verdict" });
    const body = element("tbody");
    const steps = element("details", { class: "calc-steps" }, [
      element("summary", { text: "Show the steps" }),
      element("table", {}, [
        element("thead", {}, [element("tr", {}, [element("th", { text: "Step" }), element("th", { text: "Work" })])]),
        body,
      ]),
    ]);
    if (box.dataset.steps !== "closed") steps.open = true;

    function update() {
      const values = {};
      for (const field of kind.fields) {
        const raw = inputs[field.key].value.trim();
        const n = Number(raw);
        if (raw === "" && field.optional) continue;
        if (raw === "" || !Number.isFinite(n) || n <= 0) {
          headline.textContent = `Enter a number above 0 for ${field.label.toLowerCase()}.`;
          verdict.hidden = true;
          steps.hidden = true;
          return;
        }
        values[field.key] = n;
        if (field.units) values[field.key + "Unit"] = inputs[field.key + "Unit"].value;
      }
      const result = kind.compute(values);
      headline.textContent = result.headline;
      verdict.hidden = !result.verdict;
      if (result.verdict) {
        verdict.className = `calc-verdict calc-${result.verdict.kind}`;
        verdict.replaceChildren(
          element("span", { class: "calc-icon", "aria-hidden": "true", text: VERDICT_ICONS[result.verdict.kind] }),
          " " + result.verdict.text);
      }
      steps.hidden = false;
      body.replaceChildren(...result.steps.map(([step, work]) =>
        element("tr", {}, [element("td", { text: step }), element("td", { text: work })])));
    }

    const form = element("form", { class: "calc-inputs" }, fields);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    box.replaceChildren(
      element("p", { class: "calc-title", text: kind.title }),
      form,
      element("div", { class: "calc-output", "aria-live": "polite" }, [headline, verdict, steps]));
    update();
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { bandwidth, grouped, rounded, CLOSE_CALL };
  } else {
    const start = () => document.querySelectorAll("div.calc[data-kind]").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
