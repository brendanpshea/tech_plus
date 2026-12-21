// Match the Color: the page shows a color, and the student guesses its hex code. In a
// lecture, write
//
//   ::: {.game kind="match"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. Every student gets a different color, so nobody can read the answer
// off a neighbor's screen. After each guess the page shows the guessed color beside the
// target and says, for red, green, and blue separately, whether that byte is too low, too
// high, or close enough. The student never sees the target's code until all three bytes
// are close enough.
//
// How it keeps the rules in docs/games.md:
//   - One clear answer: the target's three bytes are drawn, and a byte counts as matched
//     when it is within CLOSE of the target, a difference the eye can't see.
//   - Not given away: the only evidence is the color itself and "too low / too high"
//     after a committed guess. There are no options to pick from.
//
// This is practice, not credit: there is no game code and no completion code.
// The logic is plain functions, tested in tests/game-match.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "match";
  const CLOSE = 8;   // a byte within this many of the target counts as matched
  const FAR = 64;    // a byte at least this far off is "far" too low or too high
  const CHANNELS = ["Red", "Green", "Blue"];

  const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  const toCode = (bytes) => "#" + bytes.map(hex2).join("");

  // A target color for a seed word. Any byte can come up.
  function makeTarget(seed) {
    const r = Play.rng(KIND, seed, "target");
    return [r.int(0, 255), r.int(0, 255), r.int(0, 255)];
  }

  // Read what the student typed: six hex digits, with or without the #. Returns three
  // bytes, or null when it isn't a color code.
  function readCode(text) {
    const s = String(text).trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(s)) return null;
    return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
  }

  // Compare a guess with the target, one byte at a time.
  function compare(target, guess) {
    const parts = target.map((want, i) => {
      const diff = guess[i] - want;
      const size = Math.abs(diff);
      const verdict = size <= CLOSE ? "close" : diff < 0 ? "low" : "high";
      return { channel: CHANNELS[i], guess: hex2(guess[i]), verdict, far: size >= FAR };
    });
    return { parts, matched: parts.every((p) => p.verdict === "close") };
  }

  function verdictText(part) {
    if (part.verdict === "close") return "close enough";
    return (part.far ? "far " : "") + (part.verdict === "low" ? "too low" : "too high");
  }

  // ---- The page ----

  function build(box) {
    const el = Play.element;
    box.replaceChildren();
    box.addEventListener("keydown", (e) => e.stopPropagation());

    let target, guesses;
    const tries = el("span", { class: "game-stat" });
    const again = el("button", { type: "button", text: "New color" });
    const want = el("div", { class: "match-swatch", role: "img", "aria-label": "The color to match" });
    const mine = el("div", { class: "match-swatch match-empty", role: "img", "aria-label": "Your guess" });
    const input = el("input", {
      type: "text", class: "game-code-input match-input", maxlength: "7", placeholder: "#RRGGBB",
      autocomplete: "off", autocapitalize: "characters", spellcheck: "false", "aria-label": "Your hex color code",
    });
    const check = el("button", { type: "button", class: "lab-primary", text: "Check" });
    const status = el("div", { class: "match-status", "aria-live": "polite" });

    const start = () => {
      target = makeTarget(Play.randomCode() + Play.randomCode());
      guesses = 0;
      want.style.backgroundColor = toCode(target);
      mine.style.backgroundColor = "";
      mine.classList.add("match-empty");
      input.value = "";
      input.disabled = check.disabled = false;
      tries.textContent = "Guesses: 0";
      status.replaceChildren(el("p", { class: "lab-muted", text: "Two hex digits each for red, green, and blue: 00 is none of that light, FF is all of it." }));
    };

    const submit = () => {
      if (input.disabled) return;
      const guess = readCode(input.value);
      if (!guess) {
        status.replaceChildren(el("p", { class: "lab-bad", text: "Type six hex digits (0 to 9 and A to F), such as #4CD3E6." }));
        return;
      }
      guesses += 1;
      tries.textContent = `Guesses: ${guesses}`;
      mine.style.backgroundColor = toCode(guess);
      mine.classList.remove("match-empty");
      const result = compare(target, guess);
      const rows = result.parts.map((p) => el("div", { class: "match-part" }, [
        el("span", { class: "match-channel", text: p.channel }),
        el("code", { text: p.guess }),
        el("span", { class: p.verdict === "close" ? "lab-ok" : "lab-bad", text: (p.verdict === "close" ? "✓ " : p.verdict === "low" ? "↑ " : "↓ ") + verdictText(p) }),
      ]));
      const lines = [el("div", { class: "match-parts" }, rows)];
      if (result.matched) {
        input.disabled = check.disabled = true;
        lines.push(el("p", {}, [
          el("span", { class: "lab-ok", text: "✓ Matched " }),
          el("span", { text: `in ${guesses} ${guesses === 1 ? "guess" : "guesses"}. The exact code was ` }),
          el("code", { text: toCode(target) }),
          el("span", { text: "." }),
        ]));
      }
      status.replaceChildren(...lines);
      if (result.matched) again.focus(); else input.select();
    };

    check.addEventListener("click", submit);
    // preventDefault: submit() moves focus to a button, which this same Enter would then press.
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    again.addEventListener("click", () => { start(); input.focus(); });

    box.append(
      el("div", { class: "lab-bar" }, [el("p", { class: "lab-title", text: "Match the color" }), tries, again]),
      el("div", { class: "match-board" }, [
        el("div", { class: "match-pair" }, [
          el("div", { class: "match-side" }, [want, el("span", { class: "lab-muted", text: "Match this" })]),
          el("div", { class: "match-side" }, [mine, el("span", { class: "lab-muted", text: "Your guess" })]),
        ]),
        el("div", { class: "match-work" }, [el("div", { class: "match-row" }, [input, check]), status]),
      ]),
    );
    start();
  }

  if (inNode) {
    module.exports = { KIND, CLOSE, FAR, CHANNELS, makeTarget, readCode, compare, verdictText, toCode };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='match']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll); else startAll();
  }
})();
