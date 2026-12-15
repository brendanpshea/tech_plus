// Shared by every course game (theme/games/<kind>.js): game codes, the seeded random
// numbers behind them, completion codes, and the small DOM helpers the games share.
//
// A game code (four characters, such as K7QF) is the seed for everything random in one
// play. The same code always gives the same game, so a class can all play one code from
// the projector; a new game draws a new code, so two students side by side get different
// answers. A completion code (K7QF-11-M3X) adds the score and a check, for students who
// play on their own to hand in. The check keeps honest typing honest; it is not security:
// the code that makes it is on the page.
//
// The logic is plain functions, tested in tests/game-play.test.js.

(function () {
  "use strict";

  // No I, O, 0, or 1: they are easy to misread from a projector.
  const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const CODE_LENGTH = 4;
  const CODES = Math.pow(ALPHABET.length, CODE_LENGTH); // 1,048,576

  function seedToCode(seed) {
    let n = ((seed % CODES) + CODES) % CODES;
    let code = "";
    for (let i = 0; i < CODE_LENGTH; i++) {
      code = ALPHABET[n % ALPHABET.length] + code;
      n = Math.floor(n / ALPHABET.length);
    }
    return code;
  }

  // What a person typed, tidied: capitals, no spaces.
  function normalizeCode(text) {
    return String(text || "").toUpperCase().replace(/\s/g, "");
  }

  // The seed for a code, or null when the text isn't a game code.
  function codeToSeed(text) {
    const code = normalizeCode(text);
    if (code.length !== CODE_LENGTH) return null;
    let n = 0;
    for (const ch of code) {
      const at = ALPHABET.indexOf(ch);
      if (at < 0) return null;
      n = n * ALPHABET.length + at;
    }
    return n;
  }

  function randomCode() {
    return seedToCode(Math.floor(Math.random() * CODES));
  }

  // FNV-1a, 32 bits: a small, well-known hash, here only to spread seeds and make checks.
  function hash(text) {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  }

  // A random-number source for one game: the same kind and code give the same numbers.
  // (mulberry32.) Each game names its streams ("rounds", "calls") so adding a draw to one
  // part of a game doesn't change another part.
  function rng(kind, code, stream) {
    let a = hash(`${kind}|${normalizeCode(code)}|${stream || ""}`);
    const next = function () {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      // A whole number from low to high, both included.
      int: (low, high) => low + Math.floor(next() * (high - low + 1)),
      pick: (list) => list[Math.floor(next() * list.length)],
      chance: (p) => next() < p,
      // A number between low and high, evenly spread across the ratios (so 1 to 2 is as
      // likely as 2 to 4).
      between: (low, high) => low * Math.pow(high / low, next()),
      shuffle: (list) => {
        const out = list.slice();
        for (let i = out.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [out[i], out[j]] = [out[j], out[i]];
        }
        return out;
      },
    };
  }

  function checkFor(kind, code, score) {
    let h = hash(`done|${kind}|${code}|${score}`);
    let check = "";
    for (let i = 0; i < 3; i++) {
      check += ALPHABET[h % ALPHABET.length];
      h = Math.floor(h / ALPHABET.length);
    }
    return check;
  }

  // score is a whole number, 0 or more; each game says what it means.
  function completionCode(kind, code, score) {
    const clean = normalizeCode(code);
    return `${clean}-${score}-${checkFor(kind, clean, score)}`;
  }

  // { code, score } when the text is a real completion code for this game, else null.
  function readCompletion(kind, text) {
    const parts = String(text || "").trim().toUpperCase().split(/\s*-\s*/);
    if (parts.length !== 3 || !/^\d{1,6}$/.test(parts[1])) return null;
    const code = normalizeCode(parts[0]);
    if (codeToSeed(code) === null) return null;
    const score = Number(parts[1]);
    if (normalizeCode(parts[2]) !== checkFor(kind, code, score)) return null;
    return { code, score };
  }

  // ---- DOM (browser only) ----

  function element(tag, attrs, children) {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => {
      if (k === "text") el.textContent = v;
      else el.setAttribute(k, v);
    });
    (children || []).forEach((child) => el.append(child));
    return el;
  }

  // A Step | Work table, the same shape as the lectures' worked examples.
  function stepsTable(rows) {
    const body = element("tbody", {}, rows.map(([step, work]) =>
      element("tr", {}, [element("td", { text: step }), element("td", { text: work })])));
    return element("table", { class: "game-steps" }, [
      element("thead", {}, [element("tr", {}, [
        element("th", { scope: "col", text: "Step" }), element("th", { scope: "col", text: "Work" })])]),
      body]);
  }

  // The code controls every game puts in its top bar: the code, "New game", and a box to
  // type a code. A game code starts that game (onStart); a completion code is checked and
  // described (describe(score) gives the words for the score).
  function codeControls(kind, options) {
    const label = element("span", { class: "game-code" });
    const fresh = element("button", { type: "button", text: "New game" });
    const toggle = element("button", { type: "button", class: "lab-quiet", "aria-expanded": "false", text: "Enter a code" });
    const input = element("input", {
      type: "text", class: "game-code-input", maxlength: "16", autocomplete: "off", spellcheck: "false",
      "aria-label": "A game code, or a completion code to check",
    });
    const go = element("button", { type: "button", text: "Go" });
    const reply = element("span", { class: "game-code-reply", "aria-live": "polite" });
    const form = element("div", { class: "game-code-form", hidden: "" }, [input, go, reply]);

    function submit() {
      const text = input.value;
      if (text.includes("-")) {
        const done = readCompletion(kind, text);
        reply.className = "game-code-reply " + (done ? "lab-ok" : "lab-bad");
        reply.textContent = done
          ? `✓ Real code: game ${done.code}, ${options.describe(done.score)}.`
          : "✗ That isn't a completion code for this game.";
        return;
      }
      if (codeToSeed(text) === null) {
        reply.className = "game-code-reply lab-bad";
        reply.textContent = `✗ A game code is ${CODE_LENGTH} letters and digits, like K7QF.`;
        return;
      }
      reply.textContent = "";
      input.value = "";
      form.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
      options.onStart(normalizeCode(text));
    }

    fresh.addEventListener("click", () => options.onStart(randomCode()));
    toggle.addEventListener("click", () => {
      form.hidden = !form.hidden;
      toggle.setAttribute("aria-expanded", String(!form.hidden));
      if (!form.hidden) input.focus();
    });
    go.addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });

    return {
      label, fresh, toggle, form,
      show: (code) => { label.textContent = `Game ${code}`; },
    };
  }

  const api = {
    ALPHABET, CODE_LENGTH, CODES, seedToCode, codeToSeed, normalizeCode, randomCode,
    hash, rng, completionCode, readCompletion, element, stepsTable, codeControls,
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else window.CoursePlay = window.CoursePlay || api;
})();
