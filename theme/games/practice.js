// Course practice: a "Your turn" problem with the student's own numbers. In a lecture, write
//
//   ::: {.game kind="practice" problem="download"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. A fixed problem on a slide is used up by the first student to call
// out the answer; here every student gets different numbers, types an answer, and only
// then sees the worked steps, in the lecture's own Step | Work form. "New numbers" gives
// another, and three right in a row is the goal.
//
// The problems (PROBLEMS, below) follow the rules in docs/games.md:
//   - The answer is computed from the numbers drawn, and comes out round.
//   - The student types the answer, so there is nothing to pick from or cross off.
//   - Each problem lists the answers that named mistakes would give (forgetting the x 8,
//     using the phone's total instead of its free space), so a wrong answer gets a note
//     about what probably happened.
//
// Problems are grouped by lecture in PROBLEMS, below. Each lecture's problems are tested in
// tests/game-practice*.test.js.
// The logic is plain functions, tested in tests/game-practice.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "practice";
  const GOAL = 3;          // right in a row
  const TOLERANCE = 0.005; // an answer within half a percent counts

  // 900000 -> "900,000"; 62.5 -> "62.5".
  function fmt(n) {
    return Number(n.toPrecision(6)).toLocaleString("en-US", { maximumFractionDigits: 6 });
  }
  const plural = (n, one, many) => (n === 1 ? one : many);
  const twice = (steps) => (steps === 1 ? "" : " twice");

  // "2.5 x 1,000 = 2,500" or, for two steps, "750,000 / 1,000 = 750; 750 / 1,000 = 0.75".
  function chain(value, steps, sign) {
    const parts = [];
    let v = value;
    for (let i = 0; i < steps; i++) {
      const next = sign === "×" ? v * 1000 : v / 1000;
      parts.push(`${fmt(v)} ${sign} 1,000 = ${fmt(next)}`);
      v = next;
    }
    return parts.join("; ");
  }

  const UNITS = ["KB", "MB", "GB", "TB"];

  const HEX = "0123456789ABCDEF";

  // A binary number of the given length that starts with 1 and has a 0 and
  // at least two more 1s, so no single shortcut lands on the answer.
  function someBits(r, length) {
    for (;;) {
      let bits = "1";
      for (let i = 1; i < length; i++) bits += r.chance(0.5) ? "1" : "0";
      const ones = bits.split("1").length - 1;
      if (ones >= 3 && ones < length) return bits;
    }
  }

  // Two mistakes can land on the same value; the first one listed keeps its note.
  const distinct = (mistakes) => mistakes.filter(([v], i) => mistakes.findIndex(([w]) => w === v) === i);

  // Commas only between groups of three digits. "1,5" is not 15: it is probably a decimal
  // comma, so it is no number here, and the student is asked again instead of marked wrong.
  const commasOk = (text) => !text.includes(",") || /^[1-9]\d{0,2}(,\d{3})+(\.\d*)?$/.test(text);

  // How an answer is typed. A problem with no `form` takes a decimal number and
  // allows rounding (TOLERANCE). The forms below are whole numbers, matched exactly;
  // spaces, leading zeros, capitals and the 0b / 0x prefixes do not matter.
  const digits = (pattern, base, prefix) => (text) => {
    const tidy = String(text || "").replace(/[,\s]/g, "").toLowerCase().replace(prefix, "");
    return pattern.test(tidy) ? parseInt(tidy, base) : null;
  };
  const FORMS = {
    whole: { read: (text) => (commasOk(String(text || "").replace(/\s/g, "")) ? digits(/^\d+$/, 10, /^$/)(text) : null), hint: "Type a whole number, such as 22.", show: (n) => String(n) },
    binary: { read: digits(/^[01]+$/, 2, /^0b/), hint: "Type a binary number, using only 0s and 1s.", show: (n) => n.toString(2) },
    hex: { read: digits(/^[0-9a-f]+$/, 16, /^0x/), hint: "Type hex digits: 0 to 9 and A to F.", show: (n) => n.toString(16).toUpperCase() },
  };
  // Lecture 8's path, as typed. Spaces around separators and quotes around the whole path
  // don't matter; capitals don't matter on Windows, and do on Linux. A path with the other
  // system's separator anywhere in it reads as written all with that separator. A separator
  // at the end is kept: after a file's name it is not harmless.
  function readPath(text, os) {
    let s = String(text || "").trim().replace(/^(["'`])(.*)\1$/, "$2").trim().replace(/\s*([\\/])\s*/g, "$1");
    if (!s) return null;
    const [right, wrong] = os === "Windows" ? ["\\", "/"] : ["/", "\\"];
    if (s.includes(wrong)) s = s.split(right).join(wrong);
    return os === "Windows" ? s.toLowerCase() : s;
  }
  FORMS.path = {
    read(text, problem) {
      const typed = readPath(text, problem.os);
      if (typed === null) return null;
      // "folder" questions: the folder's name, or its whole path, with or without a last separator.
      if (problem.same && problem.same.includes(typed)) return problem.answer;
      // Linux only: right apart from the capital letters.
      if (problem.os !== "Windows" && typed !== problem.answer && typed.toLowerCase() === problem.answer.toLowerCase()) return `case:${problem.answer}`;
      return typed;
    },
    hint: "Type the path or the name.",
  };
  // A list of people's names: any order, any capitals, with commas, spaces, or "and".
  // A word that is not a name in the problem is asked about again, not marked wrong.
  const nameList = (names) => [...new Set(names.map((n) => n.toLowerCase()))].sort().join(",");
  FORMS.names = {
    read(text, problem) {
      let typed = String(text || "").toLowerCase();
      let group = false;
      problem.groups.forEach((name) => {
        const found = typed.split(name.toLowerCase());
        if (found.length > 1) { group = true; typed = found.join(" "); }
      });
      const words = typed.split(/(?:[\s,;.&+]|\band\b)+/).filter(Boolean);
      if (group) return "group";
      if (!words.length || words.some((w) => !problem.people.some((p) => p.toLowerCase() === w))) return null;
      return nameList(words);
    },
    hint: "Type names from this problem, with commas between them.",
  };
  // Dollars and cents, matched to the cent. The value is in cents.
  FORMS.money = {
    read(text) {
      const tidy = String(text || "").replace(/\s/g, "").replace(/^\$/, "").replace(/dollars$/i, "");
      if (!commasOk(tidy)) return null;
      const plain = tidy.replace(/,/g, "");
      return /^\d+(\.\d{1,2})?$/.test(plain) ? Math.round(Number(plain) * 100) : null;
    },
    hint: "Type an amount in dollars and cents, such as 12.50.",
  };
  const DECIMAL_HINT = "Type a number, such as 2,500 or 0.75.";
  const hintFor = (problem) => problem.hint || (FORMS[problem.form] || { hint: DECIMAL_HINT }).hint;

  const PROBLEMS = {
    // ==== Lecture 2: number systems ====
    // Answers here are whole numbers written in some base, so each problem names a
    // `form` (see FORMS) and stores `answer` and each mistake as the plain value.

    bin2dec: {
      title: "Binary to decimal",
      make(r) {
        const bits = someBits(r, r.int(5, 8));
        const n = parseInt(bits, 2);
        const places = [...bits].map((b, i) => 2 ** (bits.length - 1 - i));
        const used = places.filter((p, i) => bits[i] === "1");
        const backward = [...bits].reduce((sum, b, i) => sum + (b === "1" ? 2 ** i : 0), 0);
        return {
          text: `Convert binary ${bits} to decimal.`,
          unit: "decimal", form: "whole", answer: n,
          steps: [
            ["Write the place values over the digits, starting from 1 on the right", places.join("  ")],
            ["Keep the places that hold a 1", used.join(", ")],
            ["Add them", `${used.join(" + ")} = ${n}`],
          ],
          result: `Binary ${bits} is ${n}.`,
          mistakes: [
            [used.length, "That counts the 1s. Each 1 is worth its place value, and the places are not all worth 1."],
            [backward, "That reads the place values in the wrong order. The 1s place is on the right."],
            [Number(bits), "That reads the digits as a decimal number. In binary each place is worth twice the one to its right."],
          ],
        };
      },
    },

    dec2bin: {
      title: "Decimal to binary",
      make(r) {
        // Not a number that reads the same both ways: writing it backward must be wrong.
        let bits;
        do { bits = someBits(r, r.int(6, 8)); } while (bits === [...bits].reverse().join(""));
        const n = parseInt(bits, 2);
        const work = [];
        let left = n;
        for (let p = 2 ** (bits.length - 1); p >= 1 && left > 0; p /= 2) {
          if (p <= left) { work.push(`${left} − ${p} = ${left - p}`); left -= p; }
        }
        const used = [...bits].map((b, i) => 2 ** (bits.length - 1 - i)).filter((p, i) => bits[i] === "1");
        const backward = parseInt([...bits].reverse().join(""), 2);
        const early = parseInt(bits.replace(/0+$/, ""), 2);
        return {
          text: `Convert decimal ${n} to binary.`,
          unit: "binary", form: "binary", answer: n,
          steps: [
            ["Find the largest place value that fits, subtract it, and repeat", work.join("; ")],
            ["Write 1 for each place you used and 0 for each you skipped", `${used.join(" + ")} = ${n}`],
            ["Read the digits from the largest place down", bits],
          ],
          result: `Decimal ${n} is binary ${bits}.`,
          // For a number like 111000 the two mistakes are the same value, so one note covers both.
          mistakes: backward === early
            ? [[early, "The 1s are there, but not in their places. The largest place goes on the left, and every skipped place needs a 0, down to the 1s place."]]
            : [
              [backward, "Those are the right digits in the wrong order. The largest place goes on the left."],
              [early, "That stops too early. Write a 0 for every place you skipped, down to the 1s place."],
            ],
        };
      },
    },

    hex2dec: {
      title: "Hex to decimal",
      make(r) {
        // Two digits, at least one of them a letter, and no zero to make a step vanish.
        let hi, lo;
        do { hi = r.int(1, 15); lo = r.int(1, 15); } while ((hi < 10 && lo < 10) || hi === lo);
        const n = hi * 16 + lo;
        const hex = HEX[hi] + HEX[lo];
        return {
          text: `Convert hex ${hex} to decimal.`,
          unit: "decimal", form: "whole", answer: n,
          steps: [
            ["Turn each hex digit into its value", `${HEX[hi]} = ${hi}, ${HEX[lo]} = ${lo}`],
            ["Multiply each value by its place value", `${hi} × 16 = ${hi * 16}; ${lo} × 1 = ${lo}`],
            ["Add the results", `${hi * 16} + ${lo} = ${n}`],
          ],
          result: `Hex ${hex} is ${n}.`,
          mistakes: distinct([
            [hi + lo, "That adds the two digit values. The left digit is in the 16s place, so multiply it by 16 first."],
            [hi * 16, "That counts only the 16s place. Add the digit in the 1s place too."],
            [Number(`${hi}${lo}`), "That writes the two digit values side by side. Multiply each by its place value, then add."],
            ...(lo >= 10 ? [[hi * 10 + lo, "That treats the left place as tens. In hex the place values are 16 and 1."]] : []),
            [lo * 16 + hi, "That swaps the places. The 16s place is on the left."],
          ]),
        };
      },
    },

    bin2hex: {
      title: "Binary to hex",
      make(r) {
        // Five to eight bits; both groups hold something, and at least one becomes a letter.
        let bits, n;
        do { bits = someBits(r, r.int(5, 8)); n = parseInt(bits, 2); } while ((n >> 4) < 10 && (n & 15) < 10 || (n & 15) === 0);
        const padded = bits.padStart(8, "0");
        const groups = [padded.slice(0, 4), padded.slice(4)];
        const hex = HEX[n >> 4] + HEX[n & 15];
        const fromLeft = bits.padEnd(8, "0");
        const sideBySide = `${n >> 4}${n & 15}`;
        const pad = bits.length < 8 ? `, then pad the left group with ${8 - bits.length === 1 ? "a zero" : "zeros"}` : "";
        return {
          text: `Convert binary ${bits} to hex.`,
          unit: "hex", form: "hex", answer: n,
          steps: [
            [`Split into groups of four, starting from the right${pad}`, groups.join("  ")],
            ["Convert each group to one hex digit", `${groups[0]} = ${HEX[n >> 4]}, ${groups[1]} = ${HEX[n & 15]}`],
            ["Write the digits side by side", hex],
          ],
          result: `Binary ${bits} is hex ${hex}.`,
          mistakes: distinct([
            [parseInt(fromLeft, 2), "That splits the groups starting from the left. Start from the right, and pad the left group."],
            [parseInt(sideBySide, 16), "A group worth 10 to 15 is one hex digit, a letter from A to F, not two decimal digits."],
            [parseInt(String(n), 16), `That is the decimal value. Write one hex digit for each group of four bits.`],
            [(n & 15) * 16 + (n >> 4), "Those are the right digits in the wrong order. The left group gives the left digit."],
          ]),
        };
      },
    },

    hex2bin: {
      title: "Hex to binary",
      make(r) {
        // The second digit is under 8 half the time, so its group needs padding.
        let hi, lo;
        do { hi = r.int(1, 15); lo = r.chance(0.5) ? r.int(1, 7) : r.int(8, 15); } while ((hi < 10 && lo < 10) || hi === lo || parseInt(hi.toString(2) + lo.toString(2), 2) === lo * 16 + hi);
        const n = hi * 16 + lo;
        const hex = HEX[hi] + HEX[lo];
        const four = (d) => d.toString(2).padStart(4, "0");
        return {
          text: `Convert hex ${hex} to binary.`,
          unit: "binary", form: "binary", answer: n,
          steps: [
            ["Write each hex digit as its own group of four bits", `${HEX[hi]} = ${four(hi)}, ${HEX[lo]} = ${four(lo)}`],
            ["Put the groups side by side", `${four(hi)} ${four(lo)}`],
          ],
          result: `Hex ${hex} is binary ${four(hi)}${four(lo)}.`,
          mistakes: [
            [parseInt(hi.toString(2) + lo.toString(2), 2), "Every hex digit is exactly four bits. Pad a short group with zeros on its left."],
            [lo * 16 + hi, "Those are the right groups in the wrong order. The left digit gives the left group."],
          ],
        };
      },
    },

    oct2bin: {
      title: "Octal to binary",
      make(r) {
        let digits;
        do { digits = [r.int(1, 7), r.int(0, 7), r.int(0, 7)]; } while (digits.every((d) => d >= 4) || digits.filter((d) => d === 0).length > 1);
        const n = digits[0] * 64 + digits[1] * 8 + digits[2];
        const octal = digits.join("");
        const three = (d) => d.toString(2).padStart(3, "0");
        return {
          text: `Convert octal ${octal} to binary.`,
          unit: "binary", form: "binary", answer: n,
          steps: [
            ["Write each octal digit as its own group of three bits", digits.map((d) => `${d} = ${three(d)}`).join(", ")],
            ["Put the groups side by side", digits.map(three).join(" ")],
          ],
          result: `Octal ${octal} is binary ${digits.map(three).join("")}.`,
          mistakes: distinct([
            [parseInt(digits.map((d) => d.toString(2)).join(""), 2), "Every octal digit is exactly three bits. Pad a short group with zeros on its left."],
            [parseInt(digits.map((d) => d.toString(2).padStart(4, "0")).join(""), 2), "Groups of four are for hex. An octal digit is three bits."],
            [parseInt(digits.map(three).reverse().join(""), 2), "Those are the right groups in the wrong order. The left digit gives the left group."],
          ]),
        };
      },
    },

    // Lecture 2, "How to tell which number system you're looking at": read the label, then
    // convert. The digits alone could be read in more than one base, so the label decides.
    identify: {
      title: "Which system is it?",
      make(r) {
        const [prefix, name, base] = r.pick([["0b", "binary", 2], ["0o", "octal", 8], ["0x", "hex", 16]]);
        const digits = base === 2 ? someBits(r, r.int(4, 5)) : `${r.int(1, base === 8 ? 7 : 9)}${r.int(1, 7)}`;
        const n = parseInt(digits, base);
        const places = [...digits].map((d, i) => [Number(d), base ** (digits.length - 1 - i)]);
        const other = { 2: "binary", 8: "octal", 10: "decimal", 16: "hex" };
        const readable = [10, 16, 8].filter((b) => b !== base && [...digits].every((d) => Number(d) < b));
        return {
          text: `A program shows the value ${prefix}${digits}. What is it in decimal?`,
          unit: "decimal", form: "whole", answer: n,
          steps: [
            ["Read the label", `${prefix} in front means ${name}, base ${base}`],
            ["Multiply each digit by its place value", places.map(([d, p]) => `${d} × ${p}`).join(", ")],
            ["Add", `${places.map(([d, p]) => d * p).join(" + ")} = ${n}`],
          ],
          result: `${prefix}${digits} is ${n}.`,
          mistakes: distinct(readable.map((b) => [parseInt(digits, b),
            `That reads the digits as ${other[b]}. The label ${prefix} says ${name}.`])),
        };
      },
    },

    // ==== Lecture 3: units of measure ====

    // Lecture 3, "How to convert storage units": count the steps, multiply or divide.
    convert: {
      title: "Convert the units",
      make(r) {
        const steps = r.chance(0.65) ? 1 : 2;
        const down = r.chance(0.5); // to a smaller unit
        const big = r.int(steps, UNITS.length - 1);
        const small = big - steps;
        // The amount in the bigger unit; the amount in the smaller one follows from it.
        const inBig = r.pick([0.25, 0.5, 0.75, 1.5, 2.5, 3, 4.5, 6, 8, 12, 40, 64]);
        const inSmall = inBig * Math.pow(1000, steps);
        const [value, from, to, answer] = down
          ? [inBig, UNITS[big], UNITS[small], inSmall]
          : [inSmall, UNITS[small], UNITS[big], inBig];
        const sign = down ? "×" : "÷";
        return {
          text: `What is ${fmt(value)} ${from} in ${to}?`,
          unit: to,
          answer,
          steps: [
            [`${from} to ${to}: ${steps === 1 ? "one step" : "two steps"} ${down ? "down" : "up"}`,
              `${down ? "multiply" : "divide"} by 1,000${twice(steps)}`],
            [down ? "Multiply" : "Divide", chain(value, steps, sign)],
            ["Check", `a ${down ? "smaller" : "bigger"} unit needs a ${down ? "bigger" : "smaller"} number: ` +
              `${fmt(answer)} is ${down ? "more" : "less"} than ${fmt(value)}`],
          ],
          result: `${fmt(value)} ${from} = ${fmt(answer)} ${to}`,
          mistakes: [
            [down ? value / Math.pow(1000, steps) : value * Math.pow(1000, steps),
              `Going to a ${down ? "smaller" : "bigger"} unit, ${down ? "multiply" : "divide"}: a ${down ? "smaller" : "bigger"} unit needs a ${down ? "bigger" : "smaller"} number.`],
            [answer * 1000, `Count the steps from ${from} to ${to}: each step is 1,000.`],
            [answer / 1000, `Count the steps from ${from} to ${to}: each step is 1,000.`],
          ],
        };
      },
    },

    // Lecture 3, worked example 3 and "Your turn": how many files fit in the free space?
    fit: {
      title: "How many fit?",
      make(r) {
        const item = r.pick([
          { one: "photo", many: "photos", sizes: [2, 3, 4, 5, 6] },
          { one: "song", many: "songs", sizes: [3, 4, 5, 6, 8] },
          { one: "video", many: "videos", sizes: [200, 250, 400, 500] },
        ]);
        const size = r.pick(item.sizes);
        const total = r.pick([64, 128, 256, 512]);
        let free;
        do { free = r.pick([6, 8, 10, 12, 15, 18, 20, 24, 30, 36, 40, 45, 48, 60]); }
        while (free >= total / 2 || !Number.isInteger((free * 1000) / size));
        const answer = (free * 1000) / size;
        return {
          text: `A ${total} GB phone has ${free} GB free. About how many ${fmt(size)} MB ${item.many} will fit?`,
          unit: item.many,
          answer,
          steps: [
            ["Put both in the same unit", `${free} GB = ${fmt(free * 1000)} MB`],
            [`Divide the space by one ${item.one}'s size`, `${fmt(free * 1000)} ÷ ${fmt(size)} = ${fmt(answer)}`],
            ["Leave out", `the phone's ${total} GB total: only the free space counts`],
          ],
          result: `About ${fmt(answer)} ${plural(answer, item.one, item.many)} fit.`,
          mistakes: [
            [(total * 1000) / size, `That is the phone's whole ${total} GB. Only the ${free} GB of free space counts.`],
            [free / size, `Put both in the same unit first: ${free} GB is ${fmt(free * 1000)} MB.`],
            [free * 1000 * size, "Divide the space by the size of one file; don't multiply."],
          ],
        };
      },
    },

    // Lecture 3, "How to work out a download time": size in bits, then divide by the speed.
    download: {
      title: "How long is the download?",
      make(r) {
        for (;;) {
          const seconds = r.pick([20, 24, 32, 40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480]);
          const mbps = r.pick([10, 20, 25, 40, 50, 80, 100, 200, 250, 400, 500]);
          const mb = (seconds * mbps) / 8; // the file's size in megabytes
          const inGb = mb >= 1000;
          const n = inGb ? mb / 1000 : mb;
          // Round sizes only: 1.2 GB or 300 MB, not 93.75 MB.
          if (Math.abs(n - Number(n.toPrecision(2))) > 1e-9 || (!inGb && (!Number.isInteger(n) || n < 20))) continue;
          const unit = inGb ? "GB" : "MB";
          const noun = mb >= 20000 ? "game" : mb >= 1000 ? "movie" : "video";
          const megabits = mb * 8;
          const steps = inGb
            ? [["Put the size in bits", `${fmt(n)} GB × 8 = ${fmt(n * 8)} Gb`],
              ["Match the prefix to Mbps", `${fmt(n * 8)} Gb = ${fmt(megabits)} Mb`]]
            : [["Put the size in bits", `${fmt(n)} MB × 8 = ${fmt(megabits)} Mb`]];
          steps.push(["Divide by the speed", `${fmt(megabits)} Mb ÷ ${fmt(mbps)} Mbps = ${fmt(seconds)} seconds`]);
          const mistakes = [
            [seconds / 8, "That is what you get if you forget the × 8: the size is in bytes, and the speed is in bits."],
            [seconds * 8, "Multiply the size by 8 once, to turn bytes into bits. Then divide by the speed."],
          ];
          if (inGb) {
            mistakes.push([seconds / 1000, `Match the prefix: ${fmt(n * 8)} Gb is ${fmt(megabits)} Mb.`]);
            mistakes.push([seconds / 8000, `Two things to fix: multiply the size by 8 to get bits, and turn Gb into Mb.`]);
          }
          return {
            text: `How long does a ${fmt(n)} ${unit} ${noun} take to download on ${/^8/.test(String(mbps)) ? "an" : "a"} ${fmt(mbps)} Mbps connection, at best?`,
            unit: "seconds",
            answer: seconds,
            steps,
            result: `About ${fmt(seconds)} seconds, and longer in practice.`,
            mistakes,
          };
        }
      },
    },

    // ==== Lecture 4: components and storage ====

    // Lecture 4, "How to work out how many discs or drives you need": same unit, divide,
    // round up. The capacities are the lecture's. Answers stay at 30 or under, and a
    // quotient that needs rounding sits well clear of a whole number, so the answer, the
    // one below it, and the unrounded quotient can't be taken for one another.
    need: {
      title: "How many do you need?",
      make(r) {
        const MEDIA = [
          { one: "CD", many: "CDs", cap: 700, unit: "MB" },
          { one: "DVD", many: "DVDs", cap: 4.7, unit: "GB" },
          { one: "dual-layer DVD", many: "dual-layer DVDs", cap: 8.5, unit: "GB" },
          { one: "Blu-ray disc", many: "Blu-ray discs", cap: 25, unit: "GB" },
          { one: "dual-layer Blu-ray disc", many: "dual-layer Blu-ray discs", cap: 50, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 8, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 32, unit: "GB" },
          { one: "flash drive", many: "flash drives", cap: 64, unit: "GB" },
        ];
        const NOUNS = ["photo library", "video project", "game library", "music collection"];
        for (;;) {
          const media = r.pick(MEDIA);
          const capMb = media.unit === "MB" ? media.cap : media.cap * 1000;
          // The data: in GB, or (for the big media) sometimes in TB, so the units differ.
          const inTb = media.cap >= 25 && r.chance(0.4);
          const amount = inTb ? r.pick([0.5, 0.6, 0.75, 0.8, 1, 1.2, 1.5]) : r.pick([5, 6, 8, 10, 12, 15, 20, 30, 40, 60, 80, 100, 120, 150, 200, 250, 300, 400]);
          const dataUnit = inTb ? "TB" : "GB";
          const dataMb = amount * (inTb ? 1e6 : 1e3);
          const raw = dataMb / capMb;
          const answer = Math.ceil(raw - 1e-9);
          const whole = Math.abs(raw - Math.round(raw)) < 1e-9;
          if (answer < 2 || answer > 30) continue;
          if (!whole && (answer - raw < 0.2 || raw - Math.floor(raw) < 0.1)) continue;

          const sameUnit = dataUnit === media.unit;
          // Both amounts in the disc's or drive's own unit.
          const dataIn = media.unit === "MB" ? dataMb : dataMb / 1000;
          const shown = whole ? fmt(Math.round(raw)) : (Math.round(raw * 10) / 10).toFixed(1);
          const mistakes = [];
          if (!whole) {
            mistakes.push([Math.floor(raw), `Round up, not down: ${shown} means ${fmt(answer - 1)} full and one more partly filled, and a partly filled ${media.one} is still a whole one.`]);
            mistakes.push([raw, `Round up to a whole number: you can't use part of a ${media.one}.`]);
          }
          if (!sameUnit) {
            const naive = amount / media.cap;
            const note = `Put both in the same unit first: ${fmt(amount)} ${dataUnit} is ${fmt(dataIn)} ${media.unit}.`;
            mistakes.push([naive, note], [Math.ceil(naive), note]);
          }
          const flipped = capMb / dataMb;
          const flipNote = `Divide the data by the size of one ${media.one}, not the other way around.`;
          mistakes.push([flipped, flipNote]);
          return {
            text: `A ${fmt(amount)} ${dataUnit} ${r.pick(NOUNS)} needs backing up. How many ${fmt(media.cap)} ${media.unit} ${media.many} would it take?`,
            unit: media.many,
            answer,
            steps: [
              ["Put both in the same unit", sameUnit ? `both in ${media.unit} already` : `${fmt(amount)} ${dataUnit} = ${fmt(dataIn)} ${media.unit}`],
              ["Divide", `${fmt(dataIn)} \u00f7 ${fmt(media.cap)} = ${shown}`],
              ["Round up", whole ? `exactly ${fmt(answer)} (nothing to round)` : `${fmt(answer)}: a partly filled ${media.one} is still a whole one`],
            ],
            result: `It takes ${fmt(answer)} ${media.many}.`,
            mistakes,
          };
        }
      },
    },

    // ==== Lecture 5: ports and connectors ====

    // "A picture is a lot of bits": pixels x 24 bits x frames per second, in Gbps. The
    // lecture names two sizes (1080p and 4K); any other size is given in pixels.
    bandwidth: {
      title: "Practice: the bits a picture needs",
      make(r) {
        const [name, width, height] = r.pick([
          ["1080p", 1920, 1080], ["1080p", 1920, 1080], ["4K", 3840, 2160], ["4K", 3840, 2160],
          ["", 1280, 720], ["", 2560, 1440], ["", 3440, 1440]]);
        const fps = r.pick([24, 30, 50, 60, 75, 90, 100, 120, 144, 165, 240]);
        const screens = r.chance(0.3) ? 2 : 1;
        const pixels = width * height;
        const perFrame = pixels * 24;
        const perSecond = perFrame * fps * screens;
        const gbps = perSecond / 1e9;
        const round3 = (n) => Number(n.toPrecision(3)).toLocaleString("en-US");
        const whole = (n) => n.toLocaleString("en-US");
        const size = name || `${whole(width)} × ${whole(height)}`;
        const what = screens === 2 ? `two ${size} screens` : (name ? `a ${size} picture` : `a ${size} picture (in pixels)`);
        const steps = [
          ["Bits per frame", `${whole(width)} × ${whole(height)} × 24 = ${whole(perFrame)}`],
          ["Bits per second", `${whole(perFrame)} × ${fps}${screens === 2 ? " × 2 screens" : ""} = ${whole(perSecond)}`],
          ["In Gbps", `${whole(perSecond)} ÷ 1,000,000,000 = ${round3(gbps)}`],
        ];
        // At 24 Hz, forgetting the bits and forgetting the frames give the same number.
        const mistakes = [
          [gbps / 24, fps === 24
            ? "There are two 24s here: 24 bits for each pixel, and 24 frames every second. Multiply by both."
            : "That counts pixels, not bits. Each pixel takes 24 bits: multiply by 24."],
          [gbps / 3, "Each pixel takes 24 bits, not 8: 8 bits for each of red, green, and blue."],
          [gbps / fps, `That is one frame. The screen shows ${fps} frames every second: multiply by ${fps}.`],
          [gbps * 1000, "That is in Mbps. Divide the bits per second by 1,000,000,000 to get Gbps."],
          [gbps * 8, "No × 8 here: 24 is already the bits in a pixel, not the bytes."],
          [perSecond, "That is in bits per second. Divide by 1,000,000,000 to get Gbps."],
        ];
        if (screens === 2) mistakes.push([gbps / 2, "That is one screen. Two screens need twice the bits."]);
        return {
          text: `How many gigabits per second do${screens === 2 ? "" : "es"} ${what} at ${fps} Hz need, at least?`,
          unit: "Gbps",
          answer: gbps,
          steps,
          result: `At least ${round3(gbps)} Gbps. Over two-thirds of a link's top speed is a close call.`,
          mistakes,
        };
      },
    },

    // ==== Lecture 6: peripherals and troubleshooting ====

    // Lecture 6, "Worked example: how big a UPS?": add the watts, then divide by 0.8 so the
    // load is 80% of the rating. The wattages are made up, and the total divides evenly.
    ups: {
      title: "How big a UPS?",
      make(r) {
        const pc = 10 * r.int(12, 30);
        const others = r.shuffle([["a monitor", 4 * r.int(5, 12)], ["a laptop", 4 * r.int(11, 18)], ["a router", 4 * r.int(2, 4)], ["an external drive", 4 * r.int(2, 3)]]).slice(0, r.int(1, 2));
        const load = [["a desktop computer", pc - (pc % 4)], ...others];
        const total = load.reduce((sum, [, w]) => sum + w, 0);
        const answer = (total * 10) / 8;
        const words = load.map(([name, w]) => `${name} (${w} W)`);
        return {
          text: `The battery outlets will run ${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}. The load should be no more than 80% of the UPS's watt rating. What is the smallest rating that works?`,
          unit: "watts",
          answer,
          steps: [
            ["Add the watts on the battery outlets", `${load.map(([, w]) => w).join(" + ")} = ${fmt(total)} W`],
            ["Divide by 0.8", `${fmt(total)} ÷ 0.8 = ${fmt(answer)} W`],
            ["Check", `80% of ${fmt(answer)} W is ${fmt(total)} W, the whole load`],
          ],
          result: `At least ${fmt(answer)} watts. In a store, take the next size up.`,
          mistakes: [
            [total, "That rating would be 100% loaded. Leave room: divide the total by 0.8."],
            [total * 0.8, "That is 80% of the load, so the UPS would be overloaded. The load is 80% of the rating: divide by 0.8."],
            [total * 1.2, "Adding 20% isn't quite enough: the load would be over 80% of that rating. Divide by 0.8."],
            [load[0][1] / 0.8, "That counts only the computer. Add everything on the battery outlets first."],
          ],
        };
      },
    },

    // ==== Lecture 8: files and processes ====

    // Lecture 8, "How to read a path": start at the drive or root, each separator means
    // "go into this folder", the last part is the file. One form draws a tree and asks for
    // the file's full path; the other gives a path and asks for the folder the file is in.
    path: {
      title: "Practice: paths",
      make(r) {
        const windows = r.chance(0.5);
        const os = windows ? "Windows" : "Linux";
        const sep = windows ? "\\" : "/";
        const [person, other] = r.shuffle(["Ada", "Ben", "Maya", "Omar", "Priya", "Sam", "Mina", "Noor"])
          .map((name) => (windows ? name : name.toLowerCase()));
        // A folder, a folder with a name much like it, and a file for each.
        const [wanted, sibling, stem, ext, kind, otherFile] = r.pick([
          ["Essays", "Essays-old", "river", "docx", "a document", "poem.docx"],
          ["Photos", "Photos-2025", "beach", "jpg", "a picture", "garden.jpg"],
          ["Reports", "Report-drafts", "sales", "xlsx", "a spreadsheet", "costs.xlsx"],
          ["Homework", "Homework-done", "fractions", "pdf", "pages laid out to print", "maps.pdf"],
          ["Songs", "Songs-new", "drums", "mp3", "a sound file", "piano.mp3"],
          ["Recipes", "Recipes-2", "soup", "txt", "plain text", "bread.txt"],
          ["Invoices", "Invoices-paid", "march", "pdf", "pages laid out to print", "april.pdf"],
        ]);
        const above = r.chance(0.5) ? r.pick(["Documents", "Desktop", "Work", "School"]) : null;
        const top = windows ? "Users" : "home";
        const start = windows ? "C:" : "";
        const file = `${stem}.${ext}`;
        const folders = [top, person, ...(above ? [above] : []), wanted];
        const join = (parts) => [start, ...parts].join(sep);
        const full = join([...folders, file]);
        const canon = (text) => readPath(text, os);
        const startName = windows ? "the drive C:" : "the root /";
        const notes = {
          sep: windows
            ? "Those are forward slashes. Windows puts a backslash \\ between the parts of a path."
            : "Those are backslashes. Linux puts a forward slash / between the parts of a path.",
          case: "On Linux, capital letters matter: Report and report are two different names. Copy each name exactly.",
        };
        const otherSep = (text) => canon(text.split(sep).join(windows ? "/" : "\\"));
        const steps = [
          ["Start", startName],
          ["Go in", folders.join(", then ")],
          ["Name", `${file}, ${kind}`],
        ];
        const problem = { form: "path", os, wide: true, unit: "", label: "Your answer" };

        if (r.chance(0.3)) {
          const parent = folders[folders.length - 2];
          const folderPath = join(folders);
          const up = join(folders.slice(0, -1));
          const tooHigh = "That folder is one step too high. The folder the file is in is the last one before the file's name.";
          return {
            ...problem,
            text: `A ${os} computer has a file at this path. What is the name of the folder the file is in?`,
            path: full,
            answer: canon(wanted),
            same: [folderPath, folderPath + sep, wanted + sep].map(canon),
            steps: [...steps, ["Folder", `${wanted}, the last folder before the file's name`]],
            result: `The file is in the folder ${wanted}.`,
            mistakes: [
              [canon(file), "That is the file's name. The question asks for the folder that holds it."],
              [canon(full), "That is the whole path to the file. Stop before the file's name."],
              [canon(stem), "That is part of the file's name. The question asks for the folder that holds the file."],
              [canon(parent), tooHigh], [canon(up), tooHigh], [canon(up + sep), tooHigh],
              [canon(top), "That is the first folder on the way down. Keep going, to the last folder before the file's name."],
              [otherSep(folderPath), notes.sep],
              ...(windows ? [] : [[`case:${canon(wanted)}`, notes.case]]),
            ],
          };
        }

        const folder = (name, children) => ({ name, folder: true, children });
        const leaf = (name) => ({ name, folder: false, children: [] });
        const pair = [folder(wanted, r.shuffle([leaf(file), leaf(r.chance(0.5) ? "notes.txt" : "list.csv")])), folder(sibling, [leaf(otherFile)])];
        const mine = above ? [folder(above, pair)] : pair;
        const tree = folder(windows ? "C:" : "/", [folder(top, [
          folder(person, mine),
          folder(other, [folder("Music", [leaf("song.mp3")])]),
        ])]);
        const noStart = "The start is missing. A full path begins at " + startName + (windows ? "." : ", so its first character is /.");
        const stops = "Your path stops at the folder. The last part of a file's path is the file's name.";
        const bare = [...folders, file].join(sep);
        return {
          ...problem,
          text: `This is the folder tree of a ${os} computer. Write the full path of the file ${file}.`,
          tree,
          answer: canon(full),
          steps: [...steps, ["Write it", full]],
          result: `${full} is the full path.`,
          mistakes: [
            [canon(bare), noStart],
            ...(windows ? [[canon(sep + bare), noStart]] : []),
            [otherSep(full), notes.sep],
            [canon(join(folders)), stops], [canon(join(folders) + sep), stops],
            [canon(join([...folders, stem])), `The extension is missing. A file's name includes the dot and what follows it, here .${ext}.`],
            [canon(join([...folders.slice(0, -1), sibling, file])), `Your path goes into ${sibling}. The file is in ${wanted}, a different folder with a similar name.`],
            ...(windows ? [] : [[`case:${canon(full)}`, notes.case]]),
          ],
        };
      },
    },

    // Lecture 8, "How to read a permissions list": the person's own entry, then every group
    // they belong to, then what those allow; not listed means no access; on Windows a deny
    // wins. The question is always who may change it (write), and names are typed.
    perms: {
      title: "Practice: a permissions list",
      make(r) {
        for (;;) {
          const people = r.shuffle(["Ada", "Ben", "Maya", "Omar", "Priya", "Leo", "Sam", "Mina", "Noor", "Jon"]).slice(0, 5);
          const [what, groupNames] = r.pick([
            ["the class project folder", ["Students", "Team 3"]],
            ["the file budget.xlsx", ["Staff", "Accounts"]],
            ["the file rota.docx", ["Volunteers", "Organizers"]],
            ["the club's photo folder", ["Members", "Editors"]],
            ["the Invoices folder", ["Office", "Accounts"]],
          ]);
          const size = [r.int(3, 4), r.int(2, 3)];
          const groups = groupNames.map((name, i) => ({ name, members: r.shuffle(people).slice(0, size[i]) }));
          const hard = r.chance(0.5);
          const [readers, writers] = groups;
          const own = r.pick(people);
          const entries = [
            { who: readers.name, group: true, read: true, write: "no" },
            { who: writers.name, group: true, read: true, write: "yes" },
            { who: own, group: false, read: true, write: "yes" },
          ];
          const denied = hard ? r.pick(writers.members) : null;
          if (hard) {
            if (denied === own) continue;
            entries.push({ who: denied, group: false, read: false, write: "deny" });
          } else if (r.chance(0.6)) {
            entries.push({ who: r.pick(people.filter((p) => p !== own)), group: false, read: true, write: "no" });
          }
          const entriesFor = (p, withGroups) => entries.filter((e) => (e.group
            ? withGroups && groups.find((g) => g.name === e.who).members.includes(p)
            : e.who === p));
          const may = (p) => entriesFor(p, true).some((e) => e.write === "yes") && p !== denied;
          const answer = people.filter(may);
          const direct = people.filter((p) => entriesFor(p, false).some((e) => e.write === "yes"));
          const readersAll = people.filter((p) => entriesFor(p, true).some((e) => e.read));
          const noDeny = hard ? people.filter((p) => may(p) || p === denied) : null;
          const sets = [answer, direct, readersAll, ...(hard ? [noDeny] : [])].map(nameList);
          if (answer.length < 2 || answer.length > 3 || new Set(sets).size !== sets.length) continue;

          const list = (names) => names.join(", ");
          const said = `${answer.slice(0, -1).join(", ")} and ${answer[answer.length - 1]}`;
          const allows = (e) => (e.write === "deny" ? "write denied" : e.write === "yes" ? "read and write" : "read only");
          const ownEntries = entries.filter((e) => !e.group);
          const steps = [
            ["Find each person's own entry", ownEntries.map((e) => `${e.who}: ${allows(e)}`).join("; ")],
            ["Add every group they belong to", groups.map((g) => `${g.name} (${list(g.members)}): ${allows(entries.find((e) => e.group && e.who === g.name))}`).join("; ")],
            ["Read what they allow", `${hard ? `${denied}'s deny beats ${writers.name}. ` : ""}No write from any entry means no change.`],
            ["Answer", `${said} may change it`],
          ];
          return {
            text: `On a Windows computer, who may change ${what}? Type every name.`,
            table: entries,
            groupList: groups,
            people,
            groups: groupNames,
            form: "names", wide: true, unit: "", label: "Names of everyone who may change it",
            answer: nameList(answer),
            steps,
            result: `${said} may change it.`,
            mistakes: [
              [nameList(direct), "That counts only the people with their own entry. Add every group each person belongs to."],
              [nameList(readersAll), "That is everyone who may read it. To change it, a person needs write."],
              ...(hard ? [[nameList(noDeny), `${denied} is in a group that may write, but ${denied}'s own entry says deny. On Windows, a deny wins.`]] : []),
              ["group", "Type the names of people, not of groups. Look at who is in each group."],
            ],
          };
        }
      },
    },

    // ==== Lecture 9: applications and licensing ====

    // Lecture 9, "How to work out the break-even point": same unit, divide, round up, check
    // the month before. The division is never near a whole number. The other form asks for
    // the difference in total cost after some years.
    breakeven: {
      title: "Practice: once, or every month?",
      make(r) {
        const thing = r.pick(["A drawing program", "A photo editor", "A music program", "An office suite", "A video editor", "A planning app"]);
        let price, cents, raw;
        do {
          price = r.int(8, 40) * 5 - (r.chance(0.5) ? 1 : 0);
          cents = r.int(3, 12) * 100 + r.pick([49, 99]);
          raw = (price * 100) / cents;
        } while (raw < 9 || raw > 38 || raw % 1 < 0.1 || raw % 1 > 0.9);
        const month = Math.floor(raw) + 1;
        const money = (c) => "$" + (c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
        const yearly = cents * 10;
        const monthly = money(cents);
        const once = money(price * 100);

        if (r.chance(0.3)) {
          const years = r.int(4, 6);
          const months = years * 12;
          const total = cents * months;
          const answer = total - price * 100;
          return {
            text: `${thing} costs ${once} once, or ${monthly} a month. The prices stay the same. After ${years} years, how much more has the subscription cost in total than the one-time purchase?`,
            form: "money", unit: "dollars", answer,
            steps: [
              ["Same unit", `${years} years = ${years} × 12 = ${months} months`],
              ["Subscription total", `${months} × ${monthly} = ${money(total)}`],
              ["Take away the one-time price", `${money(total)} − ${once} = ${money(answer)}`],
              ["Left out", "a new major version, support, cloud storage"],
            ],
            result: `The subscription has cost ${money(answer)} more.`,
            mistakes: [
              [total, "That is the subscription's total. The question asks how much more it is, so take away the one-time price."],
              [Math.abs(cents * years - price * 100), "That counts one payment for each year. The price is for each month: there are 12 months in a year."],
              [Math.abs(cents * 12 - price * 100), `That is for one year only. Count all ${years} years.`],
            ],
          };
        }

        const other = "That divides by the yearly price, so it counts years. Use the monthly price: both must be in months.";
        const before = month - 1;
        const times = (price * cents) / 100;
        const multiplied = "That multiplies the two prices. Divide the one-time price by the monthly price.";
        return {
          text: `${thing} costs ${once} once. The subscription is ${monthly} a month, or ${money(yearly)} a year. If you pay by the month, in which month has the subscription first cost more than the one-time price?`,
          form: "whole", unit: "", label: "The month number", hint: "Type the month as a whole number.",
          answer: month,
          steps: [
            ["Same unit", `${once} once; ${monthly} each month`],
            ["Divide", `${price} ÷ ${(cents / 100).toFixed(2)} = ${raw.toFixed(1)} months`],
            ["Round up", `month ${month}: ${month} × ${monthly} = ${money(month * cents)}, more than ${once}`],
            ["Check the month before", `month ${before}: ${before} × ${monthly} = ${money(before * cents)}, still less`],
            ["Left out", "a new major version, support, cloud storage"],
          ],
          result: `Month ${month}.`,
          mistakes: distinct([
            [before, `That rounds down. In month ${before} the subscription has cost ${money(before * cents)}, still less than ${once}. Round up.`],
            [Math.ceil((price * 100) / yearly), other],
            [Math.floor((price * 100) / yearly), other],
            [Math.round(times), multiplied],
            [Math.floor(times), multiplied],
            [Math.ceil(times), multiplied],
          ]),
        };
      },
    },
  };

  // Problem number n for a code. The same code and number always give the same problem.
  function makeProblem(type, code, n) {
    const spec = PROBLEMS[type];
    if (!spec) return null;
    const problem = spec.make(Play.rng(KIND, code, `${type}:${n}`));
    problem.type = type;
    // A mistake that happens to give the right answer isn't a mistake.
    problem.mistakes = problem.mistakes.filter(([value]) => !same(problem, value, problem.answer));
    return problem;
  }

  const close = (a, b) => Math.abs(a - b) <= Math.abs(b) * TOLERANCE;
  const same = (problem, a, b) => (FORMS[problem.form] ? a === b : close(a, b));

  // What the student typed, as a number: spaces and thousands commas are fine. null if it
  // isn't one.
  function readNumber(text) {
    const typed = String(text || "").replace(/\s/g, "");
    if (!commasOk(typed)) return null;
    const tidy = typed.replace(/,/g, "");
    if (!/^\d*\.?\d+$|^\d+\.$/.test(tidy)) return null;
    return Number(tidy);
  }

  // { ok, value, note }: note names the likely mistake when the answer matches one.
  function grade(problem, text) {
    const value = (FORMS[problem.form] || { read: readNumber }).read(text, problem);
    if (value === null) return { ok: false, value: null, note: "" };
    if (same(problem, value, problem.answer)) return { ok: true, value, note: "" };
    const mistake = problem.mistakes.find(([wrong]) => same(problem, value, wrong));
    return { ok: false, value, note: mistake ? mistake[1] : "" };
  }

  // The run of right answers: a wrong one starts it again.
  const streakAfter = (streak, ok) => (ok ? streak + 1 : 0);

  // ---- DOM ----

  // What a problem shows under its question: a folder tree, a path, or a permissions list.
  function drawFigure(problem) {
    const { element } = Play;
    if (problem.tree) {
      // Nested lists, so a screen reader hears the levels; each item says what it is.
      const item = (node, depth) => {
        const kind = depth === 0 ? (node.name === "/" ? "root" : "drive") : node.folder ? "folder" : "file";
        const line = element("span", { class: `practice-${node.folder ? "folder" : "file"}` }, [
          element("span", { class: "practice-sr", text: `${kind} ` }),
          element("span", { text: node.name }),
          depth === 0 ? element("span", { class: "lab-muted", "aria-hidden": "true", text: ` (${kind})` }) : ""]);
        const parts = [line];
        if (node.children.length) parts.push(element("ul", {}, node.children.map((c) => item(c, depth + 1))));
        return element("li", {}, parts);
      };
      return element("ul", { class: "practice-tree", "aria-label": "Folder tree" }, [item(problem.tree, 0)]);
    }
    if (problem.path) return element("p", {}, [element("code", { class: "practice-path", text: problem.path })]);
    if (problem.table) {
      const cell = (text, head, scope) => element(head ? "th" : "td",
        { text, ...(scope ? { scope } : {}), ...(text === "Deny" ? { class: "lab-bad" } : {}) });
      const row = (cells, header) => element("tr", {}, cells.map((text, i) => cell(text, header || i === 0, header ? "col" : i === 0 ? "row" : "")));
      return element("div", { class: "practice-perms" }, [
        element("table", { class: "practice-list", "aria-label": "Permissions list" }, [
          element("thead", {}, [row(["Who", "Read", "Write"], true)]),
          element("tbody", {}, problem.table.map((e) => row([
            `${e.who} (${e.group ? "group" : "user"})`, e.read ? "yes" : "no", e.write === "deny" ? "Deny" : e.write])))]),
        element("div", {}, [
          element("p", { class: "practice-groups-title", text: "Who is in each group" }),
          element("ul", { class: "practice-groups" }, problem.groupList.map((g) => element("li", { text: `${g.name}: ${g.members.join(", ")}` })))])]);
    }
    return null;
  }

  function build(box) {
    const { element } = Play;
    const type = box.dataset.problem;
    const spec = PROBLEMS[type];
    if (!spec) { box.textContent = `No practice problem is called "${type}".`; return; }

    const code = Play.randomCode();
    let n = 0;
    let problem = makeProblem(type, code, n);
    let result = null; // the grade, once the student has checked an answer
    let streak = 0;

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const run = element("span", { class: "game-stat practice-run" });
    const fresh = element("button", { type: "button", text: "New numbers" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: spec.title }), run, fresh]);
    const ask = element("p", { class: "practice-ask" });
    const figure = element("div", { class: "practice-figure" });
    const input = element("input", { type: "text", inputmode: "decimal", class: "game-code-input practice-input", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false" });
    const unit = element("span", { class: "practice-unit" });
    const check = element("button", { type: "button", class: "lab-primary", text: "Check" });
    const row = element("div", { class: "practice-row" }, [input, unit, check]);
    const status = element("div", { class: "lab-status practice-status", "aria-live": "polite" });

    function submit() {
      if (result) return;
      const graded = grade(problem, input.value);
      if (graded.value === null) {
        status.replaceChildren(element("p", { class: "lab-warn", text: hintFor(problem) }));
        return;
      }
      result = graded;
      streak = streakAfter(streak, graded.ok);
      render();
      fresh.focus();
    }

    function next() {
      n += 1;
      problem = makeProblem(type, code, n);
      result = null;
      input.value = "";
      render();
      input.focus();
    }

    function render() {
      run.textContent = `In a row: ${Math.min(streak, GOAL)} of ${GOAL}${streak >= GOAL ? " ✓" : ""}`;
      run.className = "game-stat practice-run" + (streak >= GOAL ? " lab-ok" : "");
      ask.textContent = problem.text;
      const drawn = drawFigure(problem);
      figure.replaceChildren(...(drawn ? [drawn] : []));
      figure.hidden = !drawn;
      unit.textContent = problem.unit;
      input.setAttribute("aria-label", problem.label || `Your answer, in ${problem.unit}`);
      input.classList.toggle("practice-wide", !!problem.wide);
      input.setAttribute("inputmode", problem.form && !["whole", "money"].includes(problem.form) ? "text" : "decimal");
      input.disabled = !!result;
      check.disabled = !!result;
      if (!result) {
        status.replaceChildren(element("p", { class: "lab-muted", text: "Work it out on paper, then type your answer. The steps appear after you check." }));
        return;
      }
      const head = element("p", {}, [
        element("span", { class: result.ok ? "lab-ok" : "lab-bad", text: result.ok ? "✓ Right. " : "✗ Not quite. " }),
        element("span", { text: problem.result + (result.note ? " " + result.note : "") })]);
      const parts = [head, Play.stepsTable(problem.steps)];
      if (result.ok && streak === GOAL) {
        parts.push(element("p", { class: "lab-ok", text: `✓ ${GOAL} in a row: you have the method. Keep going if you like.` }));
      }
      status.replaceChildren(...parts);
    }

    check.addEventListener("click", submit);
    // preventDefault: submit() moves focus to a button, which this same Enter would then press.
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } });
    fresh.addEventListener("click", next);

    box.replaceChildren(bar, ask, figure, row, status);
    render();
  }

  if (inNode) {
    module.exports = { KIND, GOAL, TOLERANCE, PROBLEMS, FORMS, hintFor, fmt, makeProblem, readNumber, grade, streakAfter };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='practice']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
