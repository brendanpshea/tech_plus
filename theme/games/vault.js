// The Lantern Vault: the game for Lecture 2 (number systems).
//
//   ::: {.game kind="vault"}
//   :::
//
// Eight lanterns are the eight bits of one byte: lit is 1, dark is 0. Each
// lock gives a clue (a decimal number, a hex pair, one byte of a color code,
// an octal number). The student sets the lanterns and tries the lock. The
// lock opens only on the exact byte, a wrong try costs a life, and the steps
// appear only after the try. The answer is built, never picked from a list.
//
// Every lock is drawn from the four-character game code (play.js), so the
// same code always gives the same nine locks. See docs/games.md.
//
// Three levels, three locks each:
//   1  decimal clues with two or three lanterns lit; place values are shown
//   2  hex pairs; the place values are no longer shown
//   3  any byte: one color byte, one octal number, one decimal number
//
// Used in the browser and loaded by tests/game-vault.test.js in Node.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "vault";
  const LOCKS = 9;
  const LIVES = 3;
  const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];
  const HEX = "0123456789ABCDEF";
  const LEVELS = [
    { name: "Level 1: a few lanterns", labels: true },
    { name: "Level 2: hex pairs, and the place values are gone", labels: false },
    { name: "Level 3: any byte, any clue", labels: false },
  ];
  const CHANNELS = ["red", "green", "blue"];

  // 37 -> "0010 0101": the byte as two groups of four, the way hex reads it.
  function show(value) {
    const bits = value.toString(2).padStart(8, "0");
    return `${bits.slice(0, 4)} ${bits.slice(4)}`;
  }
  const hexPair = (value) => HEX[value >> 4] + HEX[value & 15];
  const four = (digit) => digit.toString(2).padStart(4, "0");
  const three = (digit) => digit.toString(2).padStart(3, "0");
  const lit = (value) => PLACES.filter((p) => value & p);
  // The same lanterns in mirror order: what you get with the 1s place on the left.
  const mirror = (value) => parseInt([...value.toString(2).padStart(8, "0")].reverse().join(""), 2);
  const swapHalves = (value) => ((value & 15) << 4) | (value >> 4);

  const MIRROR_NOTE = "Those lanterns are in mirror order. The 1s place is the lantern on the right.";
  const SWAP_NOTE = "The two groups of four are in the wrong order. The left hex digit sets the left four lanterns.";

  function hexSteps(value) {
    const hi = value >> 4, lo = value & 15;
    return [
      ["Each hex digit sets four lanterns, worth 8, 4, 2 and 1", `${HEX[hi]} = ${four(hi)}, ${HEX[lo]} = ${four(lo)}`],
      ["The left digit sets the left four", show(value)],
    ];
  }

  function decimalLock(value, level) {
    const places = lit(value);
    const mistakes = [[mirror(value), MIRROR_NOTE]];
    if (value >= 10 && value <= 99) {
      const tens = Math.floor(value / 10), ones = value % 10;
      mistakes.push([(tens << 4) | ones,
        "That sets each decimal digit as its own group of four. That works for hex digits, not for a decimal number."]);
    }
    return {
      level, kind: "decimal", value,
      clue: `This lock opens to decimal ${value}.`,
      steps: [
        ["Break the number into place values, largest first", `${value} = ${places.join(" + ")}`],
        ["Light those places and leave the rest dark", show(value)],
      ],
      result: `Decimal ${value} is ${show(value)}.`,
      mistakes,
    };
  }

  function hexLock(value, level) {
    return {
      level, kind: "hex", value,
      clue: `This lock opens to hex ${hexPair(value)}.`,
      steps: hexSteps(value),
      result: `Hex ${hexPair(value)} is ${show(value)}.`,
      mistakes: [[swapHalves(value), SWAP_NOTE], [mirror(value), MIRROR_NOTE]],
    };
  }

  function colorLock(bytes, channel, level) {
    const value = bytes[channel];
    const code = "#" + bytes.map(hexPair).join("");
    const mistakes = [];
    bytes.forEach((byte, i) => {
      if (i !== channel) mistakes.push([byte,
        `That is the ${CHANNELS[i]} byte. A color code is three bytes in the order red, green, blue.`]);
    });
    mistakes.push([swapHalves(value), SWAP_NOTE], [mirror(value), MIRROR_NOTE]);
    return {
      level, kind: "color", value,
      clue: `This lock opens to the ${CHANNELS[channel]} byte of the color ${code}.`,
      steps: [
        ["A color code is three bytes: red, green, blue", bytes.map((b, i) => `${CHANNELS[i]} ${hexPair(b)}`).join(", ")],
        ["Each hex digit sets four lanterns, left digit on the left", `${HEX[value >> 4]} = ${four(value >> 4)}, ${HEX[value & 15]} = ${four(value & 15)}, so ${show(value)}`],
      ],
      result: `The ${CHANNELS[channel]} byte of ${code} is hex ${hexPair(value)}, which is ${show(value)}.`,
      mistakes,
    };
  }

  function octalLock(value, level) {
    const digits = [value >> 6, (value >> 3) & 7, value & 7];
    const octal = digits.join("");
    const mistakes = [[mirror(value), MIRROR_NOTE]];
    if (Number(octal) <= 255 && !/[89]/.test(octal)) {
      mistakes.push([Number(octal), `That is decimal ${octal}. The clue is in octal, where each digit is three bits.`]);
    }
    return {
      level, kind: "octal", value,
      clue: `This lock opens to octal ${octal}.`,
      steps: [
        ["Each octal digit is three bits, worth 4, 2 and 1", digits.map((d) => `${d} = ${three(d)}`).join(", ")],
        ["Put the groups side by side, then drop the 0 on the far left to leave eight bits", `${digits.map(three).join(" ")} is ${show(value)}`],
      ],
      result: `Octal ${octal} is ${show(value)}.`,
      mistakes,
    };
  }

  // A byte with both hex digits above zero, at least one of them a letter, and
  // the two digits different (so swapping them is always wrong).
  function hexByte(r) {
    for (;;) {
      const hi = r.int(1, 15), lo = r.int(1, 15);
      if ((hi >= 10 || lo >= 10) && hi !== lo) return (hi << 4) | lo;
    }
  }

  function makeLocks(code) {
    const r = Play.rng(KIND, code, "locks");
    const used = new Set();
    const fresh = (draw) => {
      for (;;) {
        const value = draw();
        if (!used.has(value) && mirror(value) !== value) { used.add(value); return value; }
      }
    };
    const locks = [];

    // Level 1: two lanterns, then three, then three.
    for (const count of [2, 3, 3]) {
      const value = fresh(() => r.shuffle(PLACES).slice(0, count).reduce((a, b) => a + b, 0));
      locks.push(decimalLock(value, 1));
    }

    // Level 2: three hex pairs.
    for (let i = 0; i < 3; i++) locks.push(hexLock(fresh(() => hexByte(r)), 2));

    // Level 3: one of each kind, in an order that depends on the code.
    const makers = {
      color() {
        const bytes = [];
        while (bytes.length < 3) {
          const b = hexByte(r);
          if (!bytes.includes(b) && !used.has(b) && mirror(b) !== b) bytes.push(b);
        }
        const channel = r.int(0, 2);
        used.add(bytes[channel]);
        return colorLock(bytes, channel, 3);
      },
      // 100 to 377 in octal, with no digit of 0 to make a group vanish.
      octal: () => octalLock(fresh(() => (r.int(1, 3) << 6) | (r.int(1, 7) << 3) | r.int(1, 7)), 3),
      // Four to six lanterns lit, and the 128s place among them.
      decimal: () => decimalLock(fresh(() => {
        for (;;) {
          const value = r.int(128, 255);
          const count = lit(value).length;
          if (count >= 4 && count <= 6) return value;
        }
      }), 3),
    };
    for (const kind of r.shuffle(["color", "octal", "decimal"])) locks.push(makers[kind]());

    for (const lock of locks) {
      const seen = new Set([lock.value]);
      lock.mistakes = lock.mistakes.filter(([value]) => !seen.has(value) && seen.add(value));
    }
    return locks;
  }

  // ---- The game ----

  const dark = () => [0, 0, 0, 0, 0, 0, 0, 0];
  const valueOf = (bits) => bits.reduce((sum, bit, i) => sum + (bit ? PLACES[i] : 0), 0);

  function newGame(code) {
    return {
      code: Play.normalizeCode(code), locks: makeLocks(code), index: 0, lives: LIVES,
      opened: 0, bits: dark(), tried: null, over: false, won: false,
    };
  }

  // Light or put out lantern i (0 is the left one). Nothing moves after a try.
  function toggle(game, i) {
    if (game.over || game.tried || !(i >= 0 && i < 8)) return game;
    const bits = game.bits.slice();
    bits[i] = bits[i] ? 0 : 1;
    return { ...game, bits };
  }

  // Try the lock with the lanterns as they are. A wrong try costs a life.
  function tryLock(game) {
    if (game.over || game.tried) return game;
    const lock = game.locks[game.index];
    const value = valueOf(game.bits);
    const ok = value === lock.value;
    const mistake = lock.mistakes.find(([wrong]) => wrong === value);
    const next = { ...game, tried: { value, ok, note: !ok && mistake ? mistake[1] : "" } };
    if (ok) next.opened += 1;
    else next.lives -= 1;
    if (next.lives === 0) next.over = true;
    else if (game.index === game.locks.length - 1) { next.over = true; next.won = true; }
    return next;
  }

  function advance(game) {
    if (game.over || !game.tried) return game;
    return { ...game, index: game.index + 1, bits: dark(), tried: null };
  }

  const describeScore = (score) => `${score} of ${LOCKS} locks opened` + (score >= LOCKS - LIVES + 1 ? ", vault reached" : "");

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    const root = box.dataset.root || "";
    const sprite = { 1: `${root}images/props/lantern-lit.webp`, 0: `${root}images/props/lantern-dark.webp` };
    let game = newGame(Play.randomCode());

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: start, describe: describeScore });
    const lives = element("span", { class: "game-stat" });
    const progress = element("span", { class: "game-stat" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "The Lantern Vault" }),
      controls.label, progress, lives, controls.fresh, controls.toggle]);

    const clue = element("p", { class: "vault-clue" });
    const lanterns = PLACES.map((place, i) => {
      const image = element("img", { class: "vault-lantern", alt: "", src: sprite[0] });
      const label = element("span", { class: "vault-place", text: String(place) });
      const button = element("button", { type: "button", class: "vault-bit" }, [image, label]);
      button.addEventListener("click", () => { game = toggle(game, i); render(); });
      return { button, image, label };
    });
    const row = element("div", { class: "vault-row", role: "group", "aria-label": "Eight lanterns, one for each bit" }, [
      element("div", { class: "vault-half" }, lanterns.slice(0, 4).map((l) => l.button)),
      element("div", { class: "vault-half" }, lanterns.slice(4).map((l) => l.button)),
    ]);
    const tryButton = element("button", { type: "button", class: "lab-primary", text: "Try the lock" });
    tryButton.addEventListener("click", () => { game = tryLock(game); render(true); });
    const clear = element("button", { type: "button", class: "lab-quiet", text: "All dark" });
    clear.addEventListener("click", () => { if (!game.tried) { game = { ...game, bits: dark() }; render(); } });
    const actions = element("p", { class: "vault-actions" }, [tryButton, clear]);
    const status = element("div", { class: "lab-status vault-status", "aria-live": "polite" });
    const nextButton = element("button", { type: "button", class: "lab-primary", text: "Next lock" });
    nextButton.addEventListener("click", () => { game = advance(game); render(); lanterns[0].button.focus(); });
    const note = element("p", { class: "lab-muted game-note",
      text: "A lit lantern is a 1 and a dark one is a 0. The lock opens only on the exact byte. A wrong try costs a life." });

    function start(code) {
      game = newGame(code);
      render();
    }

    function render(justTried) {
      const lock = game.locks[game.index];
      const level = LEVELS[lock.level - 1];
      const tried = game.tried;
      controls.show(game.code);
      progress.textContent = `Lock ${game.index + 1} of ${LOCKS}`;
      lives.textContent = `Lives: ${"♥".repeat(game.lives)}${"♡".repeat(LIVES - game.lives)}`;
      lives.setAttribute("aria-label", `${game.lives} of ${LIVES} lives left`);
      clue.textContent = lock.clue;

      lanterns.forEach(({ button, image, label }, i) => {
        const on = game.bits[i];
        const shouldBe = lock.value & PLACES[i] ? 1 : 0;
        image.src = sprite[on];
        button.className = "vault-bit" + (on ? " vault-lit" : "") + (tried && !tried.ok && on !== shouldBe ? " vault-off" : "");
        button.disabled = !!tried;
        button.setAttribute("aria-pressed", on ? "true" : "false");
        button.setAttribute("aria-label",
          (level.labels ? `The ${PLACES[i]}s place lantern` : `Lantern ${i + 1} of 8 from the left`) + (on ? ", lit" : ", dark"));
        label.textContent = level.labels ? String(PLACES[i]) : "?";
        label.className = "vault-place" + (level.labels ? "" : " vault-hidden");
      });
      actions.hidden = !!tried;
      note.hidden = !!tried;

      const parts = [];
      if (!tried) {
        parts.push(element("p", { class: "lab-muted", text: level.name + ". Click lanterns to light them, then try the lock." }));
      } else {
        const said = tried.ok ? "" : `You lit ${show(tried.value)}. ` + (tried.note ? tried.note + " " : "");
        parts.push(element("p", {}, [
          element("span", { class: tried.ok ? "lab-ok" : "lab-bad", text: tried.ok ? "✓ The lock opens. " : "✗ The lock stays shut. " }),
          element("span", { text: said + lock.result }),
        ]), Play.stepsTable(lock.steps));
        if (game.over) parts.push(endPanel());
        else parts.push(nextButton);
      }
      status.replaceChildren(...parts);
      if (justTried) (game.over ? status.querySelector("button") : nextButton).focus();
    }

    function endPanel() {
      const again = element("button", { type: "button", class: "lab-primary", text: "New game" });
      again.addEventListener("click", () => start(Play.randomCode()));
      const same = element("button", { type: "button", text: "Same game again" });
      same.addEventListener("click", () => start(game.code));
      const words = game.won
        ? `You reached the vault with ${game.opened} of ${LOCKS} locks opened.`
        : `Out of lives at lock ${game.index + 1}, with ${game.opened} opened. A new game has new locks.`;
      return element("div", { class: "game-end" }, [
        element("p", {}, [element("span", { class: game.won ? "lab-ok" : "lab-warn", text: game.won ? "✓ Game complete. " : "Game over. " }),
          element("span", { text: words })]),
        element("p", {}, [element("span", { text: "Completion code: " }),
          element("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, game.opened) })]),
        element("p", { class: "game-end-buttons" }, [again, same]),
      ]);
    }

    new Image().src = sprite[1];
    box.replaceChildren(bar, controls.form, clue, row, actions, status, note);
    render();
  }

  if (inNode) {
    module.exports = {
      KIND, LOCKS, LIVES, PLACES, LEVELS, CHANNELS, show, hexPair, mirror, swapHalves, makeLocks, valueOf,
      newGame, toggle, tryLock, advance, describeScore,
    };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='vault']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
