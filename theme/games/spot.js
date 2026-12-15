// Course game: Spot the Computers (Lecture 1). In a lecture, write
//
//   ::: {.game kind="spot"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. Twelve everyday objects; seven are computers. The student marks the
// ones that are. A right mark opens the object to show its four jobs (input, processing,
// output, storage); a wrong one costs a life and says which jobs the object lacks. To
// win, mark all seven and say so. Saying so too early costs a life too.
//
// How it keeps the rules in docs/games.md:
//   - One clear answer. An object is here only if the lecture settles it: the tour of
//     devices in Part 2 names each computer, and each decoy is one of the lecture's two
//     non-computers or its plain twin: it "only connects a circuit" (the light switch) or
//     "reacts mechanically and follows no instructions" (the dial thermostat).
//   - No giveaway. Every card has the same form: a plain name and a line about what the
//     object does, never "smart" or "computer". A computer and its plain twin share a name
//     (two thermostats, two door locks). Three of the five decoys run on electricity, so
//     "it plugs in" is not a safe guess. Pictures appear only after a right mark.
//   - Guessing costs. Marking everything, or marking nothing and claiming to be done,
//     runs out of lives.
//
// The scene (which objects, in what order) comes from the game code (theme/games/play.js).
// The logic is plain functions, tested in tests/game-spot.test.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  const KIND = "spot";
  const LIVES = 3;
  const COMPUTERS = 7;      // in every scene
  const POWERED_DECOYS = 3; // decoys that run on electricity
  const PLAIN_DECOYS = 2;   // decoys with no electricity at all
  const OBVIOUS_MOST = 2;   // at most this many computers everyone expects

  const JOBS = [
    ["input", "Input"], ["processing", "Processing"], ["output", "Output"], ["storage", "Storage"],
  ];

  // Each computer: name and what it does (the card), and what does each of the four jobs.
  // "from" is the lecture slide that calls it a computer. obvious: no one doubts it.
  const COMPUTER_POOL = [
    { id: "thermostat", name: "Thermostat", does: "Follows the heating schedule you saved", sprite: "thermostat",
      from: "A smart home is a network of small computers",
      jobs: ["A temperature sensor measures the room.", "A processor chip runs the program that decides when to heat.",
        "A signal switches the heat on, and a display shows the temperature.", "Your saved schedule."] },
    { id: "lock", name: "Door lock", does: "Opens when you tap your code on its keypad", sprite: "smart-lock",
      from: "A smart home is a network of small computers",
      jobs: ["The keypad takes in your code.", "A processor checks the code against the saved ones.",
        "A motor slides the bolt open.", "The codes you saved."] },
    { id: "doorbell", name: "Doorbell", does: "Shows your phone who is at the door", sprite: "video-doorbell",
      from: "A smart home is a network of small computers",
      jobs: ["A button, a camera, and a motion sensor.", "A processor decides when to alert you.",
        "Video sent over the network to your phone.", "Saved clips of earlier visitors."] },
    { id: "speaker", name: "Speaker", does: "Answers the questions you ask out loud", sprite: "smart-speaker",
      from: "A smart home is a network of small computers",
      jobs: ["A microphone takes in your voice.", "A processor works on what you asked.",
        "The speaker says the answer.", "Your settings and reminders."] },
    { id: "camera", name: "Security camera", does: "Sends its video over the home network", sprite: "ip-camera",
      from: "Cameras, streaming sticks, and treadmills are computers too",
      jobs: ["The camera turns light into data.", "A processor readies the video to send.",
        "Video sent over the network.", "Recorded video."] },
    { id: "console", name: "Game console", does: "Plays games on the TV", sprite: "game-console", obvious: true,
      from: "Game consoles are computers built for one job",
      jobs: ["The controller's buttons and sticks.", "The processor and the graphics chip.",
        "The picture on the TV, and the sound.", "Installed games and saved games."] },
    { id: "ereader", name: "Book", does: "Hundreds of titles behind one paper-like screen", sprite: "e-reader",
      from: "Mobile devices trade power for portability",
      jobs: ["Your taps to turn the page.", "A processor lays out each page.",
        "The screen that looks like paper.", "The books themselves."] },
    { id: "wristband", name: "Wristband", does: "Counts your steps and shows the distance", sprite: "smartwatch",
      from: "Wearables and medical devices carry computers on, and in, the body",
      jobs: ["A motion sensor counts your steps.", "A processor works out the distance you walked.",
        "The screen shows the distance.", "A week of history."] },
    { id: "car", name: "Car", does: "A recent model with a backup camera", sprite: null,
      from: "Cars are computers on wheels",
      jobs: ["Pedal and wheel sensors, and the backup camera.", "Dozens of small computers run the engine, brakes, and airbags.",
        "The dashboard display, and the warning chime.", "Stored trouble codes, and saved seat and radio settings."] },
    { id: "treadmill", name: "Treadmill", does: "Tracks your workout and can stream a class", sprite: null,
      from: "Cameras, streaming sticks, and treadmills are computers too",
      jobs: ["Its buttons, and a sensor on the belt.", "A processor works out your speed and distance.",
        "The screen, and the motor that moves the belt.", "Your past workouts."] },
    { id: "fridge", name: "Refrigerator", does: "Tracks what is inside and alerts your phone", sprite: null,
      from: "The Internet of Things puts computers inside everyday objects",
      jobs: ["Sensors for the temperature and the door.", "A processor decides when to cool and when to alert you.",
        "The cooling switched on, and an alert sent to your phone.", "The list of what is inside."] },
    { id: "washer", name: "Washing machine", does: "Lets you check the wash from your phone", sprite: null,
      from: "The Internet of Things puts computers inside everyday objects",
      jobs: ["Its buttons, and a water-level sensor.", "A processor follows the steps of the wash you chose.",
        "The motor and the water valves, and a message to your phone.", "The saved wash settings."] },
    { id: "stick", name: "TV stick", does: "Plays video from the internet on a TV", sprite: null,
      from: "Cameras, streaming sticks, and treadmills are computers too",
      jobs: ["The buttons on its remote.", "A processor turns the stream into a picture.",
        "The picture and sound on the TV.", "Your settings, and where you stopped watching."] },
    { id: "glucose", name: "Glucose sensor", does: "Measures blood sugar and warns your phone", sprite: null,
      from: "Wearables and medical devices carry computers on, and in, the body",
      jobs: ["A sensor measures blood sugar.", "A processor decides whether the reading needs a warning.",
        "A warning sent to your phone.", "Earlier readings."] },
    { id: "laptop", name: "Laptop", does: "Screen, keyboard, and battery in one case", sprite: "laptop", obvious: true,
      from: "Personal computers: laptops for portability, workstations for heavy work",
      jobs: ["The keyboard, touchpad, microphone, and camera.", "The processor follows each program's instructions.",
        "The screen and the speakers.", "The drive that keeps your files and programs."] },
    { id: "phone", name: "Phone", does: "Calls, photos, and maps in your pocket", sprite: "smartphone", obvious: true,
      from: "Mobile devices trade power for portability",
      jobs: ["The touchscreen, camera, microphone, and GPS receiver.", "A processor chip runs every app.",
        "The picture on the screen, the speaker, and vibration.", "Flash storage with apps, photos, and contacts."] },
  ];

  // Each decoy: its card, whether it runs on electricity, the jobs it lacks, and why, in
  // the words of the lecture's answer to "Predict: which of these is a computer?".
  const CIRCUIT = "only connects a circuit: no processing, no storage.";
  const DECOY_POOL = [
    { id: "switch", name: "Light switch", does: "Flip it, and the ceiling light comes on", powered: true,
      lacks: ["processing", "storage"], why: `A light switch ${CIRCUIT}` },
    { id: "bell", name: "Doorbell", does: "Press the button, and a chime rings", powered: true,
      lacks: ["processing", "storage"], why: `The button ${CIRCUIT} The chime just rings.` },
    { id: "lamp", name: "Desk lamp", does: "Lights up when you click its switch", powered: true,
      lacks: ["processing", "storage"], why: `Its switch ${CIRCUIT}` },
    { id: "fan", name: "Fan", does: "Three speeds, chosen with a knob", powered: true,
      lacks: ["processing", "storage"], why: `The knob ${CIRCUIT} Each position is just a different circuit.` },
    { id: "flashlight", name: "Flashlight", does: "Slide the switch, and the bulb lights", powered: true,
      lacks: ["processing", "storage"], why: `Its switch ${CIRCUIT}` },
    { id: "strip", name: "Power strip", does: "Six outlets and one on-off switch", powered: true,
      lacks: ["processing", "storage"], why: `Its switch ${CIRCUIT}` },
    { id: "dial", name: "Thermostat", does: "Turn the dial to choose how warm", powered: false,
      lacks: ["processing"], why: "An old dial thermostat reacts mechanically and follows no instructions." },
    { id: "keylock", name: "Door lock", does: "Opens when you turn a metal key", powered: false,
      lacks: ["processing"], why: "A key lock reacts mechanically and follows no instructions: the right key just moves the pins." },
    { id: "timer", name: "Kitchen timer", does: "Wind it up, and it rings when it runs down", powered: false,
      lacks: ["processing"], why: "A wind-up timer reacts mechanically and follows no instructions: a spring unwinds." },
    { id: "paperback", name: "Book", does: "Three hundred printed pages between two covers", powered: false,
      lacks: ["input", "processing"], why: "A printed book keeps words, but it takes in no data and follows no instructions." },
    { id: "scale", name: "Bathroom scale", does: "A spring turns the dial under your feet", powered: false,
      lacks: ["processing"], why: "A spring scale reacts mechanically and follows no instructions." },
    { id: "bicycle", name: "Bicycle", does: "A classic model with pedals, a chain, and a bell", powered: false,
      lacks: ["processing"], why: "A bicycle reacts mechanically and follows no instructions: your legs turn the chain." },
  ];

  // The twelve objects for a game code: seven computers and five decoys, shuffled.
  function makeScene(code) {
    const r = Play.rng(KIND, code, "scene");
    const obvious = r.shuffle(COMPUTER_POOL.filter((c) => c.obvious)).slice(0, r.int(1, OBVIOUS_MOST));
    const surprising = r.shuffle(COMPUTER_POOL.filter((c) => !c.obvious)).slice(0, COMPUTERS - obvious.length);
    const decoys = [
      ...r.shuffle(DECOY_POOL.filter((d) => d.powered)).slice(0, POWERED_DECOYS),
      ...r.shuffle(DECOY_POOL.filter((d) => !d.powered)).slice(0, PLAIN_DECOYS),
    ];
    return r.shuffle([
      ...obvious.concat(surprising).map((c) => ({ ...c, computer: true })),
      ...decoys.map((d) => ({ ...d, computer: false })),
    ]);
  }

  // ---- The game: a plain object, changed only by mark() and declare() ----

  function newGame(code) {
    return {
      code: Play.normalizeCode(code), scene: makeScene(code), marked: [], lives: LIVES, found: 0,
      over: false, won: false, last: null, // last: { type: "mark", id, ok } or { type: "declare", ok }
    };
  }

  const objectOf = (game, id) => game.scene.find((o) => o.id === id);

  // Mark an object as a computer. A decoy costs a life.
  function mark(game, id) {
    const object = objectOf(game, id);
    if (game.over || !object || game.marked.includes(id)) return game;
    const next = { ...game, marked: game.marked.concat(id), last: { type: "mark", id, ok: object.computer } };
    if (object.computer) next.found += 1;
    else next.lives -= 1;
    if (next.lives === 0) next.over = true;
    return next;
  }

  // "I've found them all." Right: the game is won. Wrong: it costs a life, and the game
  // doesn't say how many are left.
  function declare(game) {
    if (game.over) return game;
    if (game.found === COMPUTERS) return { ...game, over: true, won: true, last: { type: "declare", ok: true } };
    const next = { ...game, lives: game.lives - 1, last: { type: "declare", ok: false } };
    if (next.lives === 0) next.over = true;
    return next;
  }

  // The score for the completion code: computers found, then lives left.
  const packScore = (game) => game.found * 10 + (game.won ? game.lives : 0);
  function describeScore(score) {
    const found = Math.floor(score / 10);
    const lives = score % 10;
    return lives > 0 ? `all ${found} computers found, with ${lives} of ${LIVES} lives left` : `${found} of ${COMPUTERS} computers found`;
  }

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    const root = box.dataset.root || "";
    let game = newGame(Play.randomCode());
    let shown = null; // the object in the side panel

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: start, describe: describeScore });
    const foundStat = element("span", { class: "game-stat" });
    const lives = element("span", { class: "game-stat" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "Spot the Computers" }),
      controls.label, foundStat, lives, controls.fresh, controls.toggle]);
    const grid = element("div", { class: "spot-grid" });
    const panel = element("div", { class: "spot-panel", "aria-live": "polite" });
    const main = element("div", { class: "spot-main" }, [grid, panel]);
    const done = element("button", { type: "button", class: "lab-primary", text: "I've found them all" });
    const status = element("div", { class: "lab-status spot-status", "aria-live": "polite" });
    const foot = element("div", { class: "spot-foot" }, [done, status]);

    function start(code) {
      game = newGame(code);
      shown = null;
      render();
    }

    function card(object) {
      const marked = game.marked.includes(object.id);
      const top = [element("span", { class: "spot-name", text: object.name })];
      let cls = "spot-card";
      if (marked) {
        cls += object.computer ? " spot-right" : " spot-wrong";
        top.push(element("span", { class: "spot-tag", text: object.computer ? "✓ Yes" : "✗ No" }));
      } else if (game.over) {
        cls += object.computer ? " spot-missed" : " spot-plain";
        top.push(element("span", { class: "spot-tag", text: object.computer ? "Missed" : "No" }));
      }
      const children = [element("span", { class: "spot-top" }, top), element("span", { class: "spot-does", text: object.does })];
      const button = element("button", {
        type: "button", class: cls, "data-id": object.id, "aria-pressed": String(shown === object.id),
      }, children);
      button.addEventListener("click", () => {
        // Once marked, or once the game is over, a click only shows the object again.
        if (!marked && !game.over) game = mark(game, object.id);
        shown = object.id;
        render(object.id);
      });
      return button;
    }

    function panelFor(object) {
      if (!object) {
        return [element("p", { class: "lab-muted", text: "Some of these twelve things are computers. Click each one you think is a computer. A thing that isn't costs a life." })];
      }
      if (!object.computer) {
        return [
          element("p", { class: "spot-panel-title", text: `${object.name}: not a computer` }),
          element("p", { class: "lab-bad", text: `Missing: ${object.lacks.join(" and ")}.` }),
          element("p", { text: object.why }),
        ];
      }
      const head = [element("p", { class: "spot-panel-title", text: `${object.name}: a computer` })];
      if (object.sprite) head.unshift(element("img", { src: `${root}images/props/${object.sprite}.webp`, alt: "", width: "48", height: "48" }));
      return [
        element("div", { class: "spot-panel-head" }, head),
        element("ul", { class: "spot-jobs" }, JOBS.map(([, label], i) => element("li", {}, [
          element("strong", { text: `${label}: ` }), element("span", { text: object.jobs[i] })]))),
      ];
    }

    function endPanel() {
      const again = element("button", { type: "button", class: "lab-primary", text: "New game" });
      again.addEventListener("click", () => start(Play.randomCode()));
      const same = element("button", { type: "button", text: "Same game again" });
      same.addEventListener("click", () => start(game.code));
      const words = game.won
        ? `All ${COMPUTERS} found, with ${game.lives} of ${LIVES} lives left. Click any card to see it again.`
        : `Out of lives with ${game.found} of ${COMPUTERS} found. Click any card to see what it is.`;
      return element("div", { class: "spot-end" }, [
        element("p", {}, [element("span", { class: game.won ? "lab-ok" : "lab-warn", text: game.won ? "✓ Game complete. " : "Game over. " }),
          element("span", { text: words })]),
        element("p", { class: "spot-end-row" }, [element("span", { text: "Completion code: " }),
          element("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, packScore(game)) }), again, same]),
      ]);
    }

    function render(focusId) {
      controls.show(game.code);
      foundStat.textContent = `Found: ${game.found}`;
      lives.textContent = `Lives: ${"♥".repeat(game.lives)}${"♡".repeat(LIVES - game.lives)}`;
      lives.setAttribute("aria-label", `${game.lives} of ${LIVES} lives left`);
      grid.replaceChildren(...game.scene.map(card));
      panel.replaceChildren(...panelFor(shown ? objectOf(game, shown) : null));
      done.hidden = game.over;
      if (game.over) {
        status.replaceChildren(endPanel());
      } else if (game.last && game.last.type === "declare") {
        status.replaceChildren(element("p", {}, [
          element("span", { class: "lab-bad", text: "✗ Not yet. " }),
          element("span", { text: "At least one more of these is a computer. That cost a life." })]));
      } else {
        status.replaceChildren(element("p", { class: "lab-muted", text: "When you think you have every computer, say so. Saying so too early costs a life." }));
      }
      if (focusId) {
        const again = grid.querySelector(`button[data-id="${focusId}"]`);
        if (again) again.focus();
      }
    }

    done.addEventListener("click", () => {
      game = declare(game);
      render();
      if (game.over) status.querySelector("button").focus();
    });

    box.replaceChildren(bar, controls.form, main, foot);
    render();
  }

  if (inNode) {
    module.exports = {
      KIND, LIVES, COMPUTERS, POWERED_DECOYS, PLAIN_DECOYS, OBVIOUS_MOST, JOBS, COMPUTER_POOL, DECOY_POOL,
      makeScene, newGame, mark, declare, packScore, describeScore,
    };
  } else {
    const startAll = () => document.querySelectorAll("div.game[data-kind='spot']").forEach(build);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
    else startAll();
  }
})();
