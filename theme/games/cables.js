// Course game: The Cable Drawer (Lecture 5). In a lecture, write
//
//   ::: {.game kind="cables"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. Each puzzle shows a computer's ports, a device's ports, a job to do,
// and a drawer of cables. The student picks a port, a cable, and a port, then plugs it in.
// For a picture, the student also picks the highest refresh rate on the device's list
// that fits with room to spare. A connection that can't do the job fails the way the
// lecture says it would, and costs a life. Six puzzles, three lives.
//
// Every outcome is computed from Lecture 5's own tables and rules, and from nothing else:
//   - "USB speeds keep climbing": USB 2.0 is 480 Mbps, then 5, 10, 20, and 40 Gbps. A
//     port and a cable each have a top speed, and the slower one sets the pace.
//   - "USB-C is a shape, not a speed": a USB-C port sends video only if it has a
//     DisplayPort or Thunderbolt icon. Thunderbolt carries data, video, and power.
//   - "How to choose a display connection": shape, then signal, then speed. VGA is
//     analog and carries no sound; HDMI carries video and sound, and no power.
//   - "A picture is a lot of bits": pixels x 24 x frames per second, against the link
//     speeds in the slide's table. Over two-thirds of a link is a close call.
// Where the lecture is silent, the game doesn't ask: a Thunderbolt cable never appears
// where its speed as a plain USB cable would matter, and an adapter cable never appears
// where it could be plugged in backward.
//
// The rules each puzzle keeps (docs/games.md): exactly one connection in the drawer does
// the job; the look-alike cables are real mistakes (the charging cable that only runs at
// USB 2.0 speed, the fast cable in the slow port); and the shortcuts a student might try
// ("the newest connector", "the fastest label", "the Thunderbolt one") win only some of
// the time. tests/game-cables.test.js plays each shortcut through hundreds of games.
//
// The logic is plain functions, tested in tests/game-cables.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "cables";
  const LIVES = 3;
  const CLOSE_CALL = 2 / 3; // the lecture's rule: over two-thirds of a link is a close call
  const MARGIN = 0.05;      // no puzzle has a picture whose share of a link is within 5% of two-thirds
  const ORDER = ["sound", "copy", "picture", "onecable", "copy", "picture"];

  // "A picture is a lot of bits": each link's top speed, in Gbps.
  const LINK = { "HDMI 1.4": 10.2, "HDMI 2.0": 18, "HDMI 2.1": 48, "DisplayPort 1.4": 32.4, "Thunderbolt 4": 40 };
  // "USB speeds keep climbing": the name on the box and its top speed, in Gbps.
  const USB = { "USB 2.0": 0.48, "USB 5Gbps": 5, "USB 10Gbps": 10, "USB 20Gbps": 20, "USB 40Gbps": 40 };
  const USB_NAMES = Object.keys(USB);
  const PIXELS = { "1080p": [1920, 1080], "4K": [3840, 2160] };
  const BITS_PER_PIXEL = 24;

  // 23.887872 -> "23.9"; 1000 -> "1,000"
  const fmt = (n) => Number(n.toPrecision(3)).toLocaleString("en-US");
  const percent = (ratio) => `${Math.round(ratio * 100)}%`;
  // The bits per second a picture needs, at least, in Gbps.
  const needGbps = (picture, fps) => (PIXELS[picture][0] * PIXELS[picture][1] * BITS_PER_PIXEL * fps) / 1e9;
  const speedText = (gbps) => (gbps < 1 ? `${fmt(gbps * 1000)} Mbps` : `${fmt(gbps)} Gbps`);

  // ---- Ports and cables ----

  const hdmi = (version, which) => ({
    shape: "HDMI", name: `HDMI ${version}` + (which ? `, ${which}` : ""), link: `HDMI ${version}`, video: LINK[`HDMI ${version}`], sound: true });
  const displayPort = () => ({ shape: "DisplayPort", name: "DisplayPort 1.4", link: "DisplayPort 1.4", video: LINK["DisplayPort 1.4"] });
  const vga = () => ({ shape: "VGA", name: "VGA", analog: true });
  const thunderbolt = (charges) => ({
    shape: "USB-C", name: "USB-C, Thunderbolt 4 icon" + (charges ? ", charges a laptop" : ""),
    link: "Thunderbolt 4", video: LINK["Thunderbolt 4"], thunderbolt: true, power: true });
  // A USB-C port with no DisplayPort or Thunderbolt icon: data, and no video.
  const plainC = (usb) => ({ shape: "USB-C", name: `USB-C, ${usb}, no display icon`, usb, data: USB[usb], video: null });
  const usbPort = (shape, usb) => ({ shape, name: `${shape}, ${usb}`, usb, data: USB[usb] });

  const VIDEO_LABEL = "A video cable: as fast as the ports it joins";
  const VIDEO_CABLES = {
    hdmi: { name: "HDMI cable", ends: ["HDMI", "HDMI"], label: VIDEO_LABEL },
    dp: { name: "DisplayPort cable", ends: ["DisplayPort", "DisplayPort"], label: VIDEO_LABEL },
    vga: { name: "VGA cable", ends: ["VGA", "VGA"], label: VIDEO_LABEL },
    // Adapter cables: the USB-C end goes in the computer.
    cdp: { name: "USB-C to DisplayPort cable", ends: ["USB-C", "DisplayPort"], label: VIDEO_LABEL, adapter: true },
    chdmi: { name: "USB-C to HDMI cable", ends: ["USB-C", "HDMI"], label: VIDEO_LABEL, adapter: true },
    tb: { name: "USB-C to USB-C cable", ends: ["USB-C", "USB-C"], label: "Thunderbolt 4: data, video, and power", thunderbolt: true },
    // The look-alike: a charging cable. Its label says what it can't do.
    charge: { name: "USB-C to USB-C cable", ends: ["USB-C", "USB-C"], label: "USB 2.0, 240W: charging and data, no video", noVideo: true },
  };
  const usbCable = (usb, fromA) => ({
    name: fromA ? "USB-A to USB-C cable" : "USB-C to USB-C cable",
    ends: [fromA ? "USB-A" : "USB-C", "USB-C"], label: usb, usb, data: USB[usb] });

  // Does the cable's plugs match this computer port and this device port?
  function fits(cable, port, input) {
    const [a, b] = cable.ends;
    if (cable.adapter) return a === port.shape && b === input.shape;
    return (a === port.shape && b === input.shape) || (b === port.shape && a === input.shape);
  }

  // ---- What happens when a connection is made ----

  // The speed check for a picture: the slower port is the link.
  function speedCheck(port, input, need) {
    const slower = port.video <= input.video ? port : input;
    const ratio = need / slower.video;
    const same = port.link === input.link;
    const link = same ? `${slower.link}'s ${fmt(slower.video)} Gbps` : `the slower port's ${fmt(slower.video)} Gbps (${slower.link})`;
    return { ratio, link, linkName: slower.link, gbps: slower.video };
  }

  const fail = (kind, text) => ({ ok: false, kind, text });

  // The outcome of plugging cable `c` into computer port `p` and device port `d`:
  // { ok, kind, text, steps? }. kind names what went wrong, in the lecture's terms.
  // For a picture, s chooses a refresh rate from the device's list; a rate lower than the
  // setup could show with room to spare is a failure too.
  function connect(puzzle, p, c, d, s) {
    const result = attempt(puzzle, p, c, d, s);
    if (!result.ok || !puzzle.goal.rates || puzzle.goal.rates.length < 2) return result;
    const fps = puzzle.goal.rates[s];
    const better = outcomes(puzzle, attempt).some((o) => o.result.ok && puzzle.goal.rates[o.s] > fps);
    if (!better) return result;
    return { ok: false, kind: "lower", ratio: result.ratio,
      text: `A picture, but only at ${fps} Hz. This setup can show a higher refresh rate on the list with room to spare.` };
  }

  function attempt(puzzle, p, c, d, s) {
    const port = puzzle.ports[p];
    const cable = puzzle.cables[c];
    const input = puzzle.inputs[d];
    const goal = puzzle.goal;
    if (!port || !cable || !input) return fail("shape", "Choose a port, a cable, and a port.");
    const fps = goal.rates ? goal.rates[s] : 0;
    if (goal.rates && !fps) return fail("shape", "Choose a refresh rate.");
    const need = goal.rates ? needGbps(goal.picture, fps) : 0;

    // 1. Shape.
    if (!fits(cable, port, input)) {
      const plugs = cable.ends[0] === cable.ends[1] ? `two ${cable.ends[0]} plugs` : `a ${cable.ends[0]} plug and a ${cable.ends[1]} plug`;
      return fail("shape", `That doesn't fit. The ${cable.name} has ${plugs}; you chose a ${port.shape} port on the ${puzzle.computer} and a ${input.shape} port on the ${puzzle.device}.`);
    }
    const shapeStep = ["Shape", port.shape === input.shape
      ? `${port.shape} on both: the ${cable.name} fits`
      : `${port.shape} to ${input.shape}: the ${cable.name} fits`];

    // Copying a file: the slowest of the two ports and the cable sets the speed.
    if (goal.type === "copy") {
      const parts = [[port.usb, `the ${puzzle.computer}'s port`], [cable.usb, "the cable"], [input.usb, `the ${puzzle.device}'s port`]];
      const slowest = parts.reduce((a, b) => (USB[b[0]] < USB[a[0]] ? b : a));
      const speed = USB[slowest[0]];
      const gigabits = goal.gb * 8;
      const seconds = gigabits / speed;
      const steps = [
        shapeStep,
        ["Slowest part", `port ${port.usb}, cable ${cable.usb}, drive ${input.usb}: ${speedText(speed)}`],
        ["Size in bits", `${fmt(goal.gb)} GB × 8 = ${fmt(gigabits)} Gb`],
        ["Divide by the speed", `${fmt(gigabits)} Gb ÷ ${fmt(speed)} Gbps = ${fmt(seconds)} seconds, at best`],
      ];
      if (seconds <= goal.limit) {
        steps.push(["Compare", `${fmt(seconds)} seconds is under ${goal.limitText} (${fmt(goal.limit)} seconds)`]);
        return { ok: true, kind: "ok", text: `The copy takes about ${fmt(seconds)} seconds: under ${goal.limitText}.`, steps, seconds, speed };
      }
      const why = slowest[1] === "the cable"
        ? (cable.usb === "USB 2.0"
          ? "This cable charges well, but it carries data only at USB 2.0 speed."
          : `The cable is the slowest part: ${cable.usb}.`)
        : `The slowest part is ${slowest[1]}: ${slowest[0]}. A faster cable can't make a port faster.`;
      return {
        ok: false, kind: slowest[1] === "the cable" ? "slow-cable" : "slow-port", seconds, speed,
        text: `Too slow. ${why} ${fmt(gigabits)} Gb ÷ ${fmt(speed)} Gbps = ${fmt(seconds)} seconds, not under ${goal.limitText}.`,
      };
    }

    // Everything else needs a picture. 2. Signal.
    if (port.analog && input.analog) {
      if (goal.type === "sound") {
        return fail("no-sound", "The picture appears, but the clip plays silently: VGA carries no sound.");
      }
      return fail("signal", "VGA is analog, and this job needs a digital link.");
    }
    if (!port.video) {
      return fail("signal", `No picture. This USB-C port has no DisplayPort or Thunderbolt icon, so it doesn't send video: same shape, different standard.`);
    }
    if (cable.noVideo) {
      return fail("cable-no-video", "No picture. This cable has the right plugs, but its label says charging and data only: same shape, different standard.");
    }
    const signalStep = ["Signal", port.thunderbolt
      ? "the Thunderbolt icon means this USB-C port sends video"
      : `${port.shape} carries video` + (goal.type === "sound" ? " and sound" : "")];

    // 3. Speed.
    const check = speedCheck(port, input, need);
    const needs = `${goal.picture} at ${fps} Hz needs at least ${fmt(need)} Gbps`;
    if (check.ratio > 1) {
      return { ok: false, kind: "too-much", ratio: check.ratio,
        text: `No picture at that setting. ${needs}. That is ${percent(check.ratio)} of ${check.link}: too much for this link.` };
    }
    if (check.ratio > CLOSE_CALL) {
      return { ok: false, kind: "close", ratio: check.ratio,
        text: `A close call. ${needs}. That is ${percent(check.ratio)} of ${check.link}: over two-thirds, so you can't count on it. Find a link with room to spare.` };
    }
    const speedStep = ["Speed", `${needs}: ${percent(check.ratio)} of ${check.link}, under two-thirds`];

    // Why not the next rate up the list? Shown with the steps once the job is done.
    const higher = goal.rates.filter((rate) => rate > fps)[0];
    const nextUp = higher && ["Next rate up", `${goal.picture} at ${higher} Hz needs at least ${fmt(needGbps(goal.picture, higher))} Gbps: ` +
      `${percent(needGbps(goal.picture, higher) / check.gbps)} of the link, ${needGbps(goal.picture, higher) > check.gbps ? "too much" : "a close call"}`];

    // One cable for picture and charging: only Thunderbolt carries power as well.
    if (goal.type === "onecable") {
      if (!(port.power && cable.thunderbolt && input.power)) {
        return { ...fail("no-power", `The picture is up, but the laptop isn't charging: ${port.shape === "HDMI" || input.shape === "HDMI" ? "HDMI carries video and sound, not power" : "this connection carries no power"}.`), ratio: check.ratio };
      }
      return { ok: true, kind: "ok", ratio: check.ratio, text: `The picture is up at ${goal.picture}, ${fps} Hz, and the laptop is charging, through one cable.`,
        steps: [shapeStep, signalStep, speedStep, ["Power", "Thunderbolt carries data, video, and power through one cable"]].concat(nextUp ? [nextUp] : []) };
    }
    return { ok: true, kind: "ok", ratio: check.ratio,
      text: goal.type === "sound" ? "Picture and sound: HDMI carries both." : `The picture is up at ${goal.picture}, ${fps} Hz, with room to spare, and no higher rate on the list fits.`,
      steps: [shapeStep, signalStep, speedStep].concat(nextUp ? [nextUp] : []) };
  }

  // Every way to plug in (and, for a picture, every refresh rate), with its outcome.
  function outcomes(puzzle, how) {
    const all = [];
    const rates = puzzle.goal.rates || [0];
    puzzle.ports.forEach((_, p) => puzzle.cables.forEach((__, c) => puzzle.inputs.forEach((___, d) => rates.forEach((____, s) => {
      all.push({ p, c, d, s, result: (how || connect)(puzzle, p, c, d, s) });
    }))));
    return all;
  }

  // A puzzle is fair when exactly one connection works, no adapter can go in backward,
  // and no picture's share of a link is near a line that decides the answer.
  function fair(puzzle) {
    const all = outcomes(puzzle);
    if (all.filter((o) => o.result.ok).length !== 1) return false;
    const backward = puzzle.cables.some((cable) => cable.adapter &&
      puzzle.ports.some((port) => puzzle.inputs.some((input) => cable.ends[1] === port.shape && cable.ends[0] === input.shape)));
    if (backward) return false;
    const nearLine = all.some((o) => o.result.ratio !== undefined && Math.abs(o.result.ratio / CLOSE_CALL - 1) < MARGIN);
    return !nearLine;
  }

  // Shuffle the three lists, and record the answer and the kinds of failure on offer.
  function finish(r, puzzle) {
    puzzle.ports = r.shuffle(puzzle.ports);
    puzzle.inputs = r.shuffle(puzzle.inputs);
    puzzle.cables = r.shuffle(puzzle.cables);
    if (!fair(puzzle)) return null;
    const all = outcomes(puzzle);
    const win = all.find((o) => o.result.ok);
    puzzle.answer = { p: win.p, c: win.c, d: win.d, s: win.s };
    puzzle.kinds = [...new Set(all.filter((o) => !o.result.ok && o.result.kind !== "shape").map((o) => o.result.kind))].sort();
    return puzzle;
  }

  const pictureGoal = (type, picture, rates, text) => ({ type, picture, rates, text });
  // The refresh rates a device might list. Three are drawn for a puzzle.
  const RATES = { "1080p": [60, 120, 144, 165, 240, 360, 480], "4K": [30, 60, 75, 120, 144, 165, 240] };
  const drawRates = (r, picture) => r.shuffle(RATES[picture]).slice(0, 3).sort((a, b) => a - b);

  // ---- The four kinds of puzzle ----

  // A slideshow with sound, to a projector with HDMI and VGA. VGA carries no sound.
  function soundPuzzle(r) {
    for (;;) {
      const computer = r.pick(["laptop", "desktop PC"]);
      const puzzle = finish(r, {
        type: "sound", computer, device: "projector",
        goal: pictureGoal("sound", "1080p", [60], "Show a 1080p slideshow at 60 Hz on the projector, with the sound from its video clip, through one cable."),
        ports: [hdmi(r.pick(["1.4", "2.0"])), vga(), plainC(r.pick(["USB 5Gbps", "USB 10Gbps"]))],
        inputs: [hdmi(r.pick(["1.4", "2.0"])), vga()],
        cables: [VIDEO_CABLES.hdmi, VIDEO_CABLES.vga, VIDEO_CABLES.chdmi, VIDEO_CABLES.dp],
      });
      if (puzzle) return puzzle;
    }
  }

  // The best picture a setup can show: the student connects it, and picks the highest
  // refresh rate on the device's list that fits with room to spare.
  function picturePuzzle(r) {
    // Drawn once, so a retry can't tilt the odds: the kind of setup, whether the working
    // port is an HDMI port, and which of the three rates is the answer.
    const template = r.pick(["laptop", "laptop", "laptop", "desktop", "desktop", "console", "console"]);
    const wantHdmi = template === "console" || r.chance(1 / 3);
    const wantRate = r.int(0, 2);
    // Not every setup can give every answer, so after many tries the wishes are dropped.
    for (let tries = 0; ; tries++) {
      const rateOk = (s) => tries > 400 || s === wantRate;
      const hdmiOk = (shape) => tries > 800 || (shape === "HDMI") === wantHdmi;
      const picture = r.pick(["1080p", "4K"]);
      let computer, device, ports, inputs, pool;
      if (template === "laptop") {
        computer = "laptop"; device = "monitor";
        ports = [hdmi(r.pick(["1.4", "2.0", "2.1"])), thunderbolt(false)];
        if (r.chance(0.6)) ports.push(plainC(r.pick(["USB 5Gbps", "USB 10Gbps"])));
        inputs = [hdmi(r.pick(["2.0", "2.1"])), displayPort()];
        pool = ["hdmi", "cdp", "chdmi", "dp", "tb", "charge"];
      } else if (template === "desktop") {
        computer = "desktop PC"; device = "monitor";
        ports = [hdmi(r.pick(["1.4", "2.0", "2.1"])), displayPort()];
        inputs = [hdmi(r.pick(["1.4", "2.0", "2.1"])), displayPort()];
        pool = ["hdmi", "dp", "cdp", "tb", "vga"];
      } else {
        computer = "game console"; device = "TV";
        const [low, high] = r.pick([["1.4", "2.0"], ["2.0", "2.1"], ["1.4", "2.1"]]);
        ports = [hdmi(r.pick(["2.0", "2.1"]))];
        inputs = [hdmi(low, "input 1"), hdmi(high, "input 2")];
        pool = ["hdmi", "dp", "chdmi", "vga"];
      }
      const goal = pictureGoal("picture", picture, drawRates(r, picture),
        `Show ${picture} on the ${device} at the highest refresh rate on its list that fits with room to spare.`);
      // Which cables can do the job? Keep one, and fill the drawer with cables that can't.
      const trial = { computer, device, goal, ports, inputs, cables: pool.map((key) => VIDEO_CABLES[key]) };
      const wins = outcomes(trial).filter((o) => o.result.ok && hdmiOk(ports[o.p].shape) && rateOk(o.s));
      if (!wins.length) continue;
      const keep = trial.cables[r.pick(wins).c];
      const rest = r.shuffle(trial.cables.filter((cable) => cable !== keep));
      const puzzle = finish(r, { type: "picture", computer, device, goal, ports, inputs, cables: [keep, ...rest.slice(0, 3)] });
      if (!puzzle || !rateOk(puzzle.answer.s) || !hdmiOk(puzzle.ports[puzzle.answer.p].shape)) continue;
      return puzzle;
    }
  }

  // Copy a folder to a drive in under a stated time. USB-C cables look alike until their
  // labels are read; the slowest of port, cable, and port sets the speed.
  const LIMITS = [[10, "10 seconds"], [15, "15 seconds"], [20, "20 seconds"], [30, "30 seconds"], [45, "45 seconds"],
    [60, "1 minute"], [90, "90 seconds"], [120, "2 minutes"], [180, "3 minutes"], [300, "5 minutes"], [600, "10 minutes"]];
  function copyPuzzle(r) {
    // Drawn once: does the answer go through the USB-A port, and does it carry the fastest label?
    const viaA = r.chance(0.4);
    const topLabel = r.chance(0.5);
    for (;;) {
      const a = r.pick(["USB 2.0", "USB 5Gbps", "USB 10Gbps"]);
      const c = r.pick(["USB 5Gbps", "USB 10Gbps", "USB 20Gbps", "USB 40Gbps"]);
      const d = r.pick(["USB 5Gbps", "USB 10Gbps", "USB 20Gbps", "USB 40Gbps"]);
      const cCables = r.shuffle(USB_NAMES).slice(0, r.pick([2, 3])).map((usb) => usbCable(usb, false));
      const aCables = r.shuffle(["USB 2.0", "USB 5Gbps", "USB 10Gbps"]).slice(0, 4 - cCables.length).map((usb) => usbCable(usb, true));
      const cables = [...cCables, ...aCables];
      const ports = [usbPort("USB-A", a), usbPort("USB-C", c)];
      const inputs = [usbPort("USB-C", d)];
      // The speed of every connection that fits. One must be clearly the fastest.
      const speeds = [];
      ports.forEach((port, p) => cables.forEach((cable, ci) => {
        if (fits(cable, port, inputs[0])) speeds.push({ p, c: ci, speed: Math.min(port.data, cable.data, inputs[0].data) });
      }));
      speeds.sort((x, y) => y.speed - x.speed);
      if (speeds.length < 3 || speeds[0].speed < speeds[1].speed * 2) continue;
      const best = speeds[0];
      if ((ports[best.p].shape === "USB-A") !== viaA) continue;
      const fastestLabel = Math.max(...cables.map((cable) => cable.data));
      const bestHasTop = cables[best.c].data === fastestLabel && cables.filter((cable) => cable.data === fastestLabel).length === 1;
      if (bestHasTop !== topLabel) continue;
      // A time limit the best connection beats by 25%, and the next best misses by 25%.
      const gb = r.pick([20, 40, 50, 60, 80, 100, 120, 200]);
      const limits = LIMITS.filter(([s]) => (gb * 8 / best.speed) * 1.25 <= s && s <= (gb * 8 / speeds[1].speed) / 1.25);
      if (!limits.length) continue;
      const [limit, limitText] = r.pick(limits);
      const puzzle = finish(r, {
        type: "copy", computer: "laptop", device: "drive",
        goal: { type: "copy", gb, limit, limitText, text: `Copy a ${gb} GB folder from the laptop to the drive in under ${limitText}, at best.` },
        ports, inputs, cables,
      });
      if (puzzle) return puzzle;
    }
  }

  // One cable for the picture and for charging: only the Thunderbolt port, the
  // Thunderbolt cable, and the monitor's Thunderbolt port together do both.
  function oneCablePuzzle(r) {
    const wantRate = r.int(0, 2); // drawn once
    for (let tries = 0; ; tries++) {
      const picture = r.pick(["1080p", "4K"]);
      const puzzle = finish(r, {
        type: "onecable", computer: "laptop", device: "monitor",
        goal: pictureGoal("onecable", picture, drawRates(r, picture),
          `One cable only: show ${picture} on the monitor at the highest refresh rate on its list that fits with room to spare, and charge the laptop through the same cable.`),
        ports: [thunderbolt(false), plainC(r.pick(["USB 5Gbps", "USB 10Gbps", "USB 20Gbps"])), hdmi(r.pick(["2.0", "2.1"]))],
        inputs: [thunderbolt(true), hdmi(r.pick(["2.0", "2.1"]))],
        cables: [VIDEO_CABLES.tb, VIDEO_CABLES.charge, VIDEO_CABLES.hdmi, VIDEO_CABLES.dp],
      });
      if (puzzle && (tries > 400 || puzzle.answer.s === wantRate)) return puzzle;
    }
  }

  // The six puzzles for a game code. Each has its own stream of random numbers.
  function makePuzzles(code) {
    return ORDER.map((type, i) => {
      const r = Play.rng(KIND, code, `puzzle:${i}`);
      const puzzle = type === "sound" ? soundPuzzle(r)
        : type === "copy" ? copyPuzzle(r)
        : type === "onecable" ? oneCablePuzzle(r)
        : picturePuzzle(r);
      puzzle.number = i + 1;
      return puzzle;
    });
  }

  // ---- The game: a plain object, changed only by plug() and advance() ----

  function newGame(code) {
    return {
      code: Play.normalizeCode(code), puzzles: makePuzzles(code), index: 0, lives: LIVES,
      solved: 0, firstTry: 0, tried: [], last: null, cleared: false, over: false, won: false,
    };
  }

  // Plug cable c into computer port p and device port d. A connection that doesn't do
  // the job costs a life; trying the same one again costs nothing more.
  function plug(game, p, c, d, s) {
    if (game.over || game.cleared) return game;
    const puzzle = game.puzzles[game.index];
    if (!puzzle.ports[p] || !puzzle.cables[c] || !puzzle.inputs[d]) return game;
    if (puzzle.goal.rates && !puzzle.goal.rates[s || 0]) return game;
    const key = `${p}-${c}-${d}-${s}`;
    const result = connect(puzzle, p, c, d, s || 0);
    const next = { ...game, last: { p, c, d, s, result } };
    if (result.ok) {
      next.solved += 1;
      if (game.tried.length === 0) next.firstTry += 1;
      next.cleared = true;
      if (game.index === game.puzzles.length - 1) { next.over = true; next.won = true; }
      return next;
    }
    if (game.tried.includes(key)) return next;
    next.tried = game.tried.concat(key);
    next.lives -= 1;
    if (next.lives === 0) next.over = true;
    return next;
  }

  function advance(game) {
    if (game.over || !game.cleared) return game;
    return { ...game, index: game.index + 1, tried: [], last: null, cleared: false };
  }

  // The score in a completion code: puzzles solved, then how many on the first try.
  const packScore = (game) => game.solved * 10 + game.firstTry;
  const describeScore = (score) => {
    const solved = Math.floor(score / 10);
    return `${solved} of ${ORDER.length} puzzles solved, ${score % 10} on the first try` + (solved === ORDER.length ? ", game finished" : "");
  };

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    let game = newGame(Play.randomCode());
    let pick = { p: null, c: null, d: null, s: null };
    let read = []; // cables whose labels have been read, in this puzzle

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: start, describe: describeScore });
    const lives = element("span", { class: "game-stat" });
    const progress = element("span", { class: "game-stat" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "The Cable Drawer" }),
      controls.label, progress, lives, controls.fresh, controls.toggle]);
    const goal = element("p", { class: "cables-goal" });
    const columns = { p: element("div", { class: "cables-list" }), c: element("div", { class: "cables-list" }), d: element("div", { class: "cables-list" }) };
    const titles = { p: element("p", { class: "cables-title" }), c: element("p", { class: "cables-title", text: "The drawer" }), d: element("p", { class: "cables-title" }) };
    const stage = element("div", { class: "cables-stage" }, ["p", "c", "d"].map((k) =>
      element("div", { class: `cables-column cables-column-${k}` }, [titles[k], columns[k]])));
    const plugButton = element("button", { type: "button", class: "lab-primary", text: "Plug it in" });
    const rates = element("div", { class: "cables-rates", role: "group", "aria-label": "Refresh rate" });
    const go = element("div", { class: "cables-go" }, [rates, plugButton]);
    const status = element("div", { class: "lab-status cables-status", "aria-live": "polite" });
    const note = element("p", { class: "lab-muted game-note",
      text: "A connection is as fast as its slowest part. Over two-thirds of a link is a close call, and doesn't count. A wrong connection costs a life." });

    function start(code) {
      game = newGame(code);
      reset();
      render();
    }
    function reset() { pick = { p: null, c: null, d: null, s: null }; read = []; }

    function choice(kind, index, main, second) {
      const children = [element("span", { class: "cables-main", text: main })];
      if (second) children.push(element("span", { class: "cables-second", text: second }));
      const button = element("button", {
        type: "button", class: "cables-choice", "aria-pressed": String(pick[kind] === index), "data-key": `${kind}${index}`,
      }, children);
      button.disabled = game.over || game.cleared;
      button.addEventListener("click", () => { pick[kind] = pick[kind] === index ? null : index; render(`${kind}${index}`); });
      return button;
    }

    function cableRow(cable, index) {
      const known = read.includes(index) || game.over || game.cleared;
      const row = element("div", { class: "cables-cable" }, [
        choice("c", index, cable.name, known ? `Label: ${cable.label}` : "Label not read")]);
      if (!known) {
        const look = element("button", { type: "button", class: "cables-read", "data-key": `r${index}`, "aria-label": `Read the label on cable ${index + 1}, a ${cable.name}`, text: "Read label" });
        look.addEventListener("click", () => { read.push(index); render(`c${index}`); });
        row.append(look);
      }
      return row;
    }

    function render(focusKey) {
      const puzzle = game.puzzles[game.index];
      controls.show(game.code);
      progress.textContent = `Puzzle ${game.index + 1} of ${game.puzzles.length}`;
      lives.textContent = `Lives: ${"♥".repeat(game.lives)}${"♡".repeat(LIVES - game.lives)}`;
      lives.setAttribute("aria-label", `${game.lives} of ${LIVES} lives left`);
      goal.textContent = puzzle.goal.text;
      titles.p.textContent = `The ${puzzle.computer}'s ports`;
      titles.d.textContent = `The ${puzzle.device}'s ports`;
      columns.p.replaceChildren(...puzzle.ports.map((port, i) => choice("p", i, port.name)));
      columns.c.replaceChildren(...puzzle.cables.map(cableRow));
      columns.d.replaceChildren(...puzzle.inputs.map((input, i) => choice("d", i, input.name)));
      const list = puzzle.goal.rates && puzzle.goal.rates.length > 1 ? puzzle.goal.rates : [];
      rates.replaceChildren(...(list.length ? [element("span", { class: "cables-title", text: `The ${puzzle.device}'s list:` })] : []),
        ...list.map((rate, i) => choice("s", i, `${rate} Hz`)));
      const ready = pick.p !== null && pick.c !== null && pick.d !== null && (pick.s !== null || !list.length);
      plugButton.disabled = !ready || game.over || game.cleared;
      // Once a puzzle is settled, the worked steps take the place of the drawer.
      const settled = game.over || game.cleared;
      stage.hidden = settled;
      go.hidden = settled;
      note.hidden = settled;

      const parts = [];
      const last = game.last;
      if (!last) {
        parts.push(element("p", { class: "lab-muted", text: "Choose a port on each side and a cable from the drawer. Read the labels first: some cables look the same." }));
      } else {
        const ok = last.result.ok;
        parts.push(element("p", {}, [
          element("span", { class: ok ? "lab-ok" : "lab-bad", text: ok ? "✓ It works. " : "✗ " }),
          element("span", { text: last.result.text })]));
        if (ok) {
          const z = puzzle;
          parts.push(element("p", { class: "lab-muted", text: `You used the ${z.cables[last.c].name} (${z.cables[last.c].label}), from ${z.ports[last.p].name} to ${z.inputs[last.d].name}.` }));
          parts.push(Play.stepsTable(last.result.steps));
        }
      }
      if (game.over && !game.won) {
        const a = puzzle.answer;
        const works = connect(puzzle, a.p, a.c, a.d, a.s);
        const at = puzzle.goal.rates && puzzle.goal.rates.length > 1 ? `, at ${puzzle.goal.rates[a.s]} Hz` : "";
        parts.push(element("p", { text: `What works: the ${puzzle.cables[a.c].name} (${puzzle.cables[a.c].label}), from ${puzzle.ports[a.p].name} to ${puzzle.inputs[a.d].name}${at}.` }));
        parts.push(Play.stepsTable(works.steps));
      }
      if (game.over) parts.push(endPanel());
      else if (game.cleared) {
        const next = element("button", { type: "button", class: "lab-primary", "data-key": "next", text: "Next puzzle" });
        next.addEventListener("click", () => { game = advance(game); reset(); render("p0"); });
        parts.push(next);
      }
      status.replaceChildren(...parts);
      // The steps table uses "Check" for its first column here, as the lecture does.
      status.querySelectorAll(".game-steps th:first-child").forEach((th) => { th.textContent = "Check"; });

      if (focusKey) {
        const target = box.querySelector(`[data-key="${focusKey}"]:not(:disabled)`) ||
          status.querySelector("button") || box.querySelector(".cables-choice:not(:disabled)");
        if (target) target.focus();
      }
    }

    function endPanel() {
      const again = element("button", { type: "button", class: "lab-primary", "data-key": "next", text: "New game" });
      again.addEventListener("click", () => start(Play.randomCode()));
      const same = element("button", { type: "button", text: "Same game again" });
      same.addEventListener("click", () => start(game.code));
      const words = game.won
        ? `All ${game.puzzles.length} jobs done, ${game.firstTry} on the first try.`
        : `Out of lives on puzzle ${game.index + 1}, with ${game.solved} solved. A new game has a new drawer.`;
      return element("div", { class: "game-end" }, [
        element("p", {}, [element("span", { class: game.won ? "lab-ok" : "lab-warn", text: game.won ? "✓ Game complete. " : "Game over. " }),
          element("span", { text: words })]),
        element("p", {}, [element("span", { text: "Completion code: " }),
          element("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, packScore(game)) })]),
        element("p", { class: "game-end-buttons" }, [again, same]),
      ]);
    }

    plugButton.addEventListener("click", () => {
      game = plug(game, pick.p, pick.c, pick.d, pick.s || 0);
      render("next");
    });

    box.replaceChildren(bar, controls.form, goal, stage, go, status, note);
    render();
  }

  if (inNode) {
    module.exports = {
      KIND, LIVES, CLOSE_CALL, MARGIN, ORDER, LINK, USB, PIXELS, needGbps, fits, connect, outcomes, fair,
      makePuzzles, newGame, plug, advance, packScore, describeScore,
    };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='cables']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
