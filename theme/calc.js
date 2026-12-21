// Course calculators. In a lecture, write
//
//   ::: {.calc kind="bandwidth" width="3840" height="2160"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="calc">,
// which this script fills with labeled inputs, a result, and the steps behind it,
// in the same Step | Work table the worked examples use. Attributes preset inputs
// (a unit menu by the field's name plus "-unit": size="5" size-unit="GB");
// steps="closed" starts the steps folded, to save room on a slide.
//
//   bandwidth  Lecture 5: the bits per second a picture needs, and whether a link fits it
//   storage    Lecture 3: convert storage units, one step of 1,000 at a time
//   fit        Lecture 3: how many files fit in a space (item="photos" names them)
//   need       Lecture 4: how many discs or drives a backup needs (item="DVDs")
//   download   Lecture 3: how long a download takes
//
// Each calculator's arithmetic is a plain function whose steps match the lecture's
// worked examples, tested in tests/calc.test.js. The calculators work things out;
// the lecture's problems ask students to choose the inputs and decide what the
// result means.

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

  // A converted amount, in full but without floating-point noise:
  // 9.600000000000001 -> "9.6", 0.000005 -> "0.000005"
  function exact(n) {
    return Number(n.toPrecision(12)).toLocaleString("en-US", { maximumFractionDigits: 20 });
  }

  // A quotient as the lectures write one: whole numbers as they are, others to one
  // decimal place (21.276... -> "21.3"), and three significant figures below 1.
  function approx(n) {
    const clean = Number(n.toPrecision(12));
    if (Number.isInteger(clean)) return grouped(clean);
    if (Math.abs(clean) >= 1) return grouped(Math.round(clean * 10) / 10);
    return rounded(clean);
  }

  // "photos" -> "photo"; "1 photo", "3 photos"
  function singular(plural) {
    return plural.replace(/s$/, "");
  }
  function counted(n, plural) {
    return `${grouped(n)} ${n === 1 ? singular(plural) : plural}`;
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

  const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"];
  const BIT_UNITS = ["bps", "Kbps", "Mbps", "Gbps", "Tbps"];
  const BITS = ["b", "Kb", "Mb", "Gb", "Tb", "Pb"];   // a size in bits, by prefix
  const STEP_WORDS = ["no", "one", "two", "three", "four", "five"];

  // An amount in another unit, a factor of 1,000 at a time: each step is written out
  // ("750,000 ÷ 1,000 = 750"), and `value` is the result.
  function rescale(amount, from, to) {
    const n = Math.abs(to - from);
    const down = to < from;   // to a smaller unit: multiply
    const work = [];
    let value = amount;
    for (let i = 0; i < n; i++) {
      const next = down ? value * 1000 : value / 1000;
      work.push(`${exact(value)} ${down ? "×" : "÷"} 1,000 = ${exact(next)}`);
      value = next;
    }
    return { n, down, work, value };
  }

  // Storage units, the way Lecture 3 converts them: count the steps between the
  // units, then multiply or divide by 1,000 once for each step.
  function storage({ amount, amountUnit = "GB", to = "MB" }) {
    const r = rescale(amount, BYTE_UNITS.indexOf(amountUnit), BYTE_UNITS.indexOf(to));
    const steps = [];
    if (r.n === 0) {
      steps.push([`${amountUnit} to ${to}`, "the same unit: nothing to convert"]);
    } else {
      const times = r.n === 1 ? "" : r.n === 2 ? " twice" : ` ${STEP_WORDS[r.n]} times`;
      steps.push([`${amountUnit} to ${to}: ${STEP_WORDS[r.n]} step${r.n === 1 ? "" : "s"} ${r.down ? "down" : "up"}`,
        `${r.down ? "multiply" : "divide"} by 1,000${times}`]);
      steps.push([r.down ? "Multiply" : "Divide", r.work.join("; ")]);
    }
    steps.push(["Answer", `${exact(r.value)} ${to}`]);
    return { value: r.value, steps, headline: `${exact(amount)} ${amountUnit} = ${exact(r.value)} ${to}`, verdict: null };
  }

  // Lecture 3's "how many fit" and Lecture 4's "how many do you need": put both
  // amounts in the same unit (the smaller one), divide, then round. Only whole files
  // fit, so `fit` rounds down; a partly filled disc is still a disc, so `need` rounds up.
  function divideSpace(total, totalUnit, each, eachUnit) {
    const a = BYTE_UNITS.indexOf(totalUnit), b = BYTE_UNITS.indexOf(eachUnit);
    const unit = BYTE_UNITS[Math.min(a, b)];
    let same = `both in ${unit} already`;
    let x = total, y = each;
    if (a > b) {
      x = rescale(total, a, b).value;
      same = `${exact(total)} ${totalUnit} = ${exact(x)} ${unit}`;
    } else if (b > a) {
      y = rescale(each, b, a).value;
      same = `${exact(each)} ${eachUnit} = ${exact(y)} ${unit}`;
    }
    const quotient = x / y;
    return { quotient, steps: [["Same unit", same], ["Divide", `${exact(x)} ÷ ${exact(y)} = ${approx(quotient)}`]] };
  }

  function fit({ space, spaceUnit = "GB", each, eachUnit = "MB" }, { item = "files" } = {}) {
    const { quotient, steps } = divideSpace(space, spaceUnit, each, eachUnit);
    const count = Math.floor(Number(quotient.toPrecision(12)));
    steps.push(["Answer", `about ${counted(count, item)}`]);
    return { count, steps, headline: `About ${counted(count, item)} fit`, verdict: null };
  }

  function need({ data, dataUnit = "GB", each, eachUnit = "GB" }, { item = "discs" } = {}) {
    const { quotient, steps } = divideSpace(data, dataUnit, each, eachUnit);
    const clean = Number(quotient.toPrecision(12));
    const count = Math.ceil(clean);
    steps.push(["Round up", Number.isInteger(clean)
      ? `exactly ${counted(count, item)} (nothing to round)`
      : counted(count, item)]);
    return { count, steps, headline: `You need ${counted(count, item)}`, verdict: null };
  }

  // Lecture 3's download time: put the size in bits, match its prefix to the speed's,
  // and divide. Long answers are also given in minutes, then hours.
  function download({ size, sizeUnit = "GB", speed, speedUnit = "Mbps" }) {
    const p = BYTE_UNITS.indexOf(sizeUnit), q = BIT_UNITS.indexOf(speedUnit);
    const bits = size * 8;
    const steps = [["Put the size in bits", `${exact(size)} ${sizeUnit} × 8 = ${exact(bits)} ${BITS[p]}`]];
    const matched = rescale(bits, p, q).value;
    if (p !== q) steps.push([`Match the prefix to ${speedUnit}`, `${exact(bits)} ${BITS[p]} = ${exact(matched)} ${BITS[q]}`]);
    const seconds = matched / speed;
    let time = `${approx(seconds)} second${approx(seconds) === "1" ? "" : "s"}`;
    steps.push(["Divide by the speed", `${exact(matched)} ${BITS[q]} ÷ ${exact(speed)} ${speedUnit} = ${time}`]);
    if (seconds > 120) {
      const minutes = seconds / 60;
      steps.push(["In minutes", `${approx(seconds)} ÷ 60 = ${approx(minutes)} minutes`]);
      time = `${approx(minutes)} minutes`;
      if (minutes > 120) {
        const hours = minutes / 60;
        steps.push(["In hours", `${approx(minutes)} ÷ 60 = ${approx(hours)} hours`]);
        time = `${approx(hours)} hours`;
      }
    }
    return {
      seconds, steps, headline: `About ${time}`, verdict: null,
      note: "Expect it to take longer: other devices share the connection, servers have limits, and data carries extra addressing.",
    };
  }

  // Number systems (Lecture 2). Numbers are written as text, since hex has letters.
  const BASES = { binary: 2, octal: 8, decimal: 10, hex: 16 };
  const DIGITS = "0123456789ABCDEF";
  const ALLOWED = { 2: "0 and 1", 8: "0 to 7", 10: "0 to 9", 16: "0 to 9 and A to F" };
  const PREFIXES = { 2: /^0B/, 8: /^0O/, 16: /^(0X|#)/ };
  const MAX_VALUE = 65535;   // 16 bits: enough for every example, short enough to show

  // "2D" in base 16 -> { digits: "2D", value: 45 }, or { error } for a digit the base lacks.
  function readNumber(text, base) {
    let digits = String(text).trim().toUpperCase().replace(/[\s_]/g, "");
    if (PREFIXES[base]) digits = digits.replace(PREFIXES[base], "");
    if (!digits) return { error: "Enter a number." };
    const name = Object.keys(BASES).find((k) => BASES[k] === base);
    for (const ch of digits) {
      const d = DIGITS.indexOf(ch);
      if (d < 0 || d >= base) return { error: `${name[0].toUpperCase() + name.slice(1)} uses only the digits ${ALLOWED[base]}.` };
    }
    const value = parseInt(digits, base);
    if (value > MAX_VALUE) return { error: "Keep it to 65,535 or less (16 bits)." };
    return { digits: base === 10 ? digits.replace(/^0+(?=.)/, "") : digits, value };
  }

  // A digit's value as the lecture writes it: "C (12)" for a letter, "7" for a number.
  const digitValue = (ch) => (DIGITS.indexOf(ch) > 9 ? `${ch} (${DIGITS.indexOf(ch)})` : ch);

  // Any base to decimal. Binary: keep the place values under a 1 and add them.
  // Hex and octal: each digit's value times its place value, then add.
  function toDecimalSteps(digits, base) {
    const places = [...digits].map((_, i) => base ** (digits.length - 1 - i));
    const value = parseInt(digits, base);
    if (base === 2) {
      const kept = places.filter((_, i) => digits[i] === "1").map(grouped);
      return [
        ["Bits", [...digits].join(" ")],
        ["Place values", places.map(grouped).join(" ")],
        ["Keep where the bit is 1, and add", kept.length ? `${kept.join(" + ")} = ${grouped(value)}` : "no 1s, so 0"],
      ];
    }
    const worth = [...digits].map((ch, i) => DIGITS.indexOf(ch) * places[i]);
    return [
      ["× place values", [...digits].map((ch, i) => `${digitValue(ch)} × ${grouped(places[i])} = ${grouped(worth[i])}`).join("; ")],
      ["Add", `${worth.map(grouped).join(" + ")} = ${grouped(value)}`],
    ];
  }

  // Decimal to binary, Lecture 2's way: from the largest place value that fits, write
  // 1 and subtract if it fits, 0 if it doesn't, down to the 1s place.
  function toBinarySteps(value) {
    if (value === 0) return { bits: "0", steps: [["Place value 1", "0 left: doesn't fit, so 0"]] };
    let place = 1;
    while (place * 2 <= value) place *= 2;
    const steps = [];
    let left = value, bits = "";
    for (; place >= 1; place /= 2) {
      if (place <= left) {
        steps.push([`Place value ${grouped(place)}`, `${grouped(left)} left: fits, so 1; ${grouped(left)} − ${grouped(place)} = ${grouped(left - place)}`]);
        left -= place;
        bits += "1";
      } else {
        steps.push([`Place value ${grouped(place)}`, `${grouped(left)} left: doesn't fit, so 0`]);
        bits += "0";
      }
    }
    steps.push(["Read the bits, top to bottom", bits]);
    return { bits, steps };
  }

  // Binary to hex (groups of four) or octal (groups of three), as Lecture 2 does it.
  function groupSteps(bits, size) {
    const word = size === 4 ? "fours" : "threes";
    const places = size === 4 ? "8 4 2 1" : "4 2 1";
    const split = [];
    for (let end = bits.length; end > 0; end -= size) split.unshift(bits.slice(Math.max(0, end - size), end));
    const padded = split.map((g) => g.padStart(size, "0"));
    const steps = [[`Split the bits into ${word}, from the right`, split.join(" ")]];
    if (split[0].length < size) steps.push([`Pad the leftmost group with 0s`, padded.join(" ")]);
    const each = padded.map((g) => {
      const v = parseInt(g, 2);
      const kept = [...g].map((b, i) => (b === "1" ? 2 ** (size - 1 - i) : 0)).filter(Boolean);
      const sum = kept.length > 1 ? `${kept.join(" + ")} = ` : "";
      return `${g} = ${sum}${v}${v > 9 ? ` = ${DIGITS[v]}` : ""}`;
    });
    steps.push([`Convert each group with ${places}`, each.join("; ")]);
    const digits = padded.map((g) => DIGITS[parseInt(g, 2)]).join("");
    steps.push(["Write the digits in order", digits]);
    return { digits, steps };
  }

  // Hex or octal to binary: each digit as four (or three) bits, then join them.
  function ungroupSteps(digits, size) {
    const groups = [...digits].map((ch) => DIGITS.indexOf(ch).toString(2).padStart(size, "0"));
    const bits = groups.join("");
    return {
      bits,
      steps: [
        [`Write each ${size === 4 ? "hex" : "octal"} digit as ${size === 4 ? "four" : "three"} bits`,
          [...digits].map((ch, i) => `${DIGITS.indexOf(ch) > 9 ? `${ch} = ${DIGITS.indexOf(ch)}` : ch} = ${groups[i]}`).join("; ")],
        ["Join the groups in order", bits],
      ],
    };
  }

  // Convert between any two of binary, octal, decimal, and hex, with the steps the
  // lecture teaches for that pair. Pairs it doesn't teach directly go through binary.
  function base({ number, from = "binary", to = "decimal" }) {
    const b = BASES[from], t = BASES[to];
    const read = readNumber(number, b);
    if (read.error) return { error: read.error };
    const { digits, value } = read;
    let answer = value.toString(t).toUpperCase();
    let steps;
    if (b === t) {
      steps = [["Same system", "nothing to convert"]];
    } else if (t === 10) {
      steps = toDecimalSteps(digits, b);
    } else {
      // Get to binary first, unless we're already there.
      let bits = digits;
      steps = [];
      if (b === 10) ({ bits, steps } = toBinarySteps(value));
      else if (b !== 2) ({ bits, steps } = ungroupSteps(digits, b === 16 ? 4 : 3));
      if (t === 2) {
        answer = bits;   // hex 3E is 00111110: every digit's four bits
      } else {
        if (steps.length) bits = bits.replace(/^0+(?=.)/, "");
        steps = steps.concat(groupSteps(bits, t === 16 ? 4 : 3).steps);
      }
    }
    const named = (n, k) => `${k} ${n}`;
    return {
      value, answer, steps, verdict: null,
      headline: `${named(digits, from[0].toUpperCase() + from.slice(1))} = ${named(answer, to)}`,
      note: `All four: binary ${value.toString(2)} · octal ${value.toString(8)} · decimal ${value} · hex ${value.toString(16).toUpperCase()}`,
    };
  }

  // One byte (or another number of bits) as switches: the value they make.
  function byte({ bits }) {
    const value = parseInt(bits, 2);
    const hex = value.toString(16).toUpperCase().padStart(Math.ceil(bits.length / 4), "0");
    const steps = toDecimalSteps(bits, 2);
    if (bits.length % 4 === 0) {
      const nibbles = bits.match(/.{4}/g);
      steps.push(["In hex, a digit per four bits", `${nibbles.join(" ")} = ${nibbles.map((g) => DIGITS[parseInt(g, 2)]).join(" ")} = ${hex}`]);
    }
    const text = value >= 33 && value <= 126 ? `; as text, ${value} is "${String.fromCharCode(value)}"` : "";
    return { value, steps, verdict: null, headline: `${bits} = ${grouped(value)}`, note: `Hex ${hex}${text}` };
  }

  // A web color: three bytes of red, green, and blue light, each written in hex.
  function color({ code }) {
    const hex = String(code).trim().toUpperCase().replace(/^#/, "");
    if (!/^[0-9A-F]{6}$/.test(hex)) return { error: "Use # and six hex digits, like #4CD3E6." };
    const pairs = hex.match(/../g);
    const channels = pairs.map((p) => parseInt(p, 16));
    const names = ["Red", "Green", "Blue"];
    const steps = [["Split into three bytes", pairs.join(" ")]].concat(pairs.map((p, i) => [names[i],
      `${p} = ${digitValue(p[0])} × 16 + ${digitValue(p[1])} = ${channels[i]}`]));
    return {
      channels, steps, verdict: null, swatch: `#${hex}`,
      headline: `#${hex}: red ${channels[0]}, green ${channels[1]}, blue ${channels[2]}, out of 255`,
    };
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
    storage: {
      title: "Storage unit converter",
      compute: storage,
      fields: [
        { key: "amount", label: "Amount", units: BYTE_UNITS, unitValue: "GB", value: 2.5 },
        { key: "to", label: "Convert to", choices: BYTE_UNITS, value: "MB" },
      ],
    },
    fit: {
      title: "How many fit?",
      compute: fit,
      fields: [
        { key: "space", label: "Free space", units: BYTE_UNITS, unitValue: "GB", value: 32 },
        { key: "each", label: (o) => `Each ${singular(o.item || "files")}`, units: BYTE_UNITS, unitValue: "MB", value: 4 },
      ],
    },
    need: {
      title: "How many do you need?",
      compute: need,
      fields: [
        { key: "data", label: "Data to store", units: BYTE_UNITS, unitValue: "GB", value: 100 },
        { key: "each", label: (o) => o.item ? `Each ${singular(o.item)}` : "Each disc or drive", units: BYTE_UNITS, unitValue: "GB", value: 4.7 },
      ],
    },
    base: {
      title: "Number system converter",
      compute: base,
      fields: [
        { key: "number", label: "Number", text: true, value: "101101" },
        { key: "from", label: "Written in", choices: Object.keys(BASES), value: "binary" },
        { key: "to", label: "Convert to", choices: Object.keys(BASES), value: "decimal" },
      ],
    },
    byte: {
      title: "Bit flipper",
      compute: byte,
      fields: [{ key: "bits", label: "Click a bit to flip it", bits: true, value: "01000001" }],
    },
    color: {
      title: "Hex color mixer",
      compute: color,
      fields: [{ key: "code", label: "Color code", text: true, picker: true, wide: true, value: "#4CD3E6" }],
    },
    download: {
      title: "Download time calculator",
      compute: download,
      fields: [
        { key: "size", label: "File size", units: BYTE_UNITS.slice(0, 5), unitValue: "GB", value: 5 },
        { key: "speed", label: "Speed", units: BIT_UNITS, unitValue: "Mbps", value: 500 },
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
    const labels = {};
    const menu = (options, value, name) => {
      const m = element("select", { "aria-label": name }, options.map((u) => element("option", { value: u, text: u })));
      m.value = value;
      return m;
    };
    const fields = kind.fields.map((field) => {
      const preset = box.dataset[field.key];
      const label = typeof field.label === "function" ? field.label(box.dataset) : field.label;
      labels[field.key] = label;
      let entry;
      if (field.bits) {
        // A row of switches, each labeled with its place value. Clicking one flips it.
        const start = String(preset || field.value);
        const buttons = [...start].map((b, i) => {
          const place = grouped(2 ** (start.length - 1 - i));
          const button = element("button", { type: "button", class: "calc-bit", "aria-pressed": String(b === "1"),
            "aria-label": `Bit worth ${place}` }, [
            element("span", { class: "calc-bit-digit", text: b === "1" ? "1" : "0" }),
            element("span", { class: "calc-bit-place", text: place }),
          ]);
          button.addEventListener("click", () => {
            const on = button.getAttribute("aria-pressed") !== "true";
            button.setAttribute("aria-pressed", String(on));
            button.firstChild.textContent = on ? "1" : "0";
            update();
          });
          return button;
        });
        inputs[field.key] = { get value() { return buttons.map((b) => b.firstChild.textContent).join(""); } };
        return element("div", { class: "calc-field calc-wide", role: "group", "aria-label": label }, [
          element("span", { class: "calc-label", text: label }),
          element("span", { class: "calc-bits" }, buttons),
        ]);
      } else if (field.choices) {
        // A menu with no number: a unit to convert to.
        inputs[field.key] = menu(field.choices, preset || field.value, label);
        entry = [inputs[field.key]];
      } else if (field.text) {
        // Text, for numbers with letters in them (hex), checked by the calculator itself.
        const text = element("input", { type: "text", spellcheck: "false", autocomplete: "off",
          value: preset !== undefined ? preset : field.value });
        inputs[field.key] = text;
        entry = [text];
        if (field.picker) {
          // A color picker beside the code: picking a color writes its code.
          const picker = element("input", { type: "color", "aria-label": `${label}: pick a color` });
          picker.addEventListener("input", () => { text.value = picker.value.toUpperCase(); });
          text.addEventListener("input", () => {
            if (/^#?[0-9a-f]{6}$/i.test(text.value.trim())) picker.value = "#" + text.value.trim().replace(/^#/, "").toLowerCase();
          });
          if (/^#?[0-9a-f]{6}$/i.test(text.value)) picker.value = "#" + text.value.replace(/^#/, "").toLowerCase();
          entry.push(picker);
        }
      } else {
        inputs[field.key] = element("input", {
          type: "number", min: "0", step: "any", inputmode: "decimal",
          value: preset !== undefined ? preset : field.value,
        });
        entry = [inputs[field.key]];
        if (field.units) {
          inputs[field.key + "Unit"] = menu(field.units,
            box.dataset[field.key + "Unit"] || field.unitValue || field.units[0], `${label} unit`);
          entry.push(inputs[field.key + "Unit"]);
        } else if (field.unit) {
          entry.push(element("span", { class: "calc-unit", text: field.unit }));
        }
      }
      return element("label", { class: field.wide ? "calc-field calc-wide" : "calc-field" }, [
        element("span", { class: "calc-label", text: label }),
        element("span", { class: "calc-entry" }, entry),
      ]);
    });

    const headline = element("p", { class: "calc-headline" });
    const verdict = element("p", { class: "calc-verdict" });
    const note = element("p", { class: "calc-note" });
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
        if (field.choices || field.text || field.bits) {
          values[field.key] = inputs[field.key].value;
          continue;
        }
        const raw = inputs[field.key].value.trim();
        const n = Number(raw);
        if (raw === "" && field.optional) continue;
        if (raw === "" || !Number.isFinite(n) || n <= 0) {
          headline.textContent = `Enter a number above 0 for ${labels[field.key].toLowerCase()}.`;
          verdict.hidden = true;
          note.hidden = true;
          steps.hidden = true;
          return;
        }
        values[field.key] = n;
        if (field.units) values[field.key + "Unit"] = inputs[field.key + "Unit"].value;
      }
      const result = kind.compute(values, box.dataset);
      if (result.error) {
        headline.textContent = result.error;
        verdict.hidden = true;
        note.hidden = true;
        steps.hidden = true;
        return;
      }
      headline.replaceChildren(result.headline);
      if (result.swatch) {
        headline.prepend(element("span", { class: "calc-swatch", style: `background: ${result.swatch}`, "aria-hidden": "true" }), " ");
      }
      note.hidden = !result.note;
      note.textContent = result.note || "";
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

    // Keep reveal.js from changing slides when a student presses an arrow key in a unit menu.
    box.addEventListener("keydown", (e) => e.stopPropagation());
    const form = element("form", { class: "calc-inputs" }, fields);
    form.addEventListener("submit", (e) => e.preventDefault());
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    box.replaceChildren(
      element("p", { class: "calc-title", text: kind.title }),
      form,
      element("div", { class: "calc-output", "aria-live": "polite" }, [headline, verdict, note, steps]));
    update();
  }

  if (typeof module === "object" && module.exports) {
    module.exports = { bandwidth, storage, fit, need, download, base, byte, color, grouped, rounded, exact, approx, CLOSE_CALL };
  } else {
    const start = () => document.querySelectorAll("div.calc[data-kind]").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
  }
})();
