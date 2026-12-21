// Be the OS for a Day (Lecture 7). A small office has one shared computer at the front
// desk. The student sets it up before the office opens (accounts, hand-over, what starts at
// sign-in, the drive, the update), runs the day, reads the log, and sets it up again.
//
// Use: ::: {.game kind="osday"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. play() takes any setup and any choices and computes three
//     totals: work lost, unwanted software, minutes waited. Nothing is keyed by hand.
//   - Every reason in the log is a rule Lecture 7 states (see RULES, in the lecture's words).
//   - A clean day exists for every game code: best() finds one by search, and the minutes
//     target ("par") is that day's minutes plus a little slack.
//   - The setup "as the last person left it" always loses work and lets unwanted software
//     in. One-idea shortcuts (everyone an administrator, remove every old file, put the
//     update off, always restart, ...) never give a clean day, or give one on few codes.
//     tests/game-osday.test.js plays them over many codes.
//   - People say what they noticed. The log gives causes only after the run.
//
// Memory is held in tenths of a gigabyte and time in minutes after midnight, so sums are exact.
// Pure logic is exported for Node tests (tests/game-osday.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "osday";
  const MAX_STARS = 3;

  // ---- What things cost, in minutes. One place, so the tests and the log agree. ----
  const COST = {
    signInPerApp: 0.5,   // each app that starts at sign-in makes every sign-in a little longer
    firstOpen: 3,        // opening an app that was not started at sign-in, once per person
    signOut: 3,          // closing everything, signing out, and the next person signing in
    overRam: 12,         // a spell with more in memory than the RAM holds
    prompt: 12,          // the OS asks for an administrator and you walk over
    refusedNeeded: 15,   // a needed app was refused, so the job was done by hand
    move: 3,             // moving one item to the external drive, before opening
    fetch: 4,            // fetching a moved item back when someone asks for it
    beforeOpening: 15,   // the minutes you have before the first customer
    update: 30,          // the update and its restart, at a busy hour
    wait: 5, askSave: 2, reopen: 1, restart: 6,
  };
  const WEIGHT = { busy: 1, steady: 0.5, quiet: 0.1 }; // how much of an interruption is felt
  const SHIFTS = [[540, 720], [720, 900], [900, 1020]];
  const OPEN = 540, CLOSE = 1020;
  const HOURS = [9, 10, 11, 12, 13, 14, 15, 16];

  const RULES = {
    ram: "RAM holds what is open right now. When open apps need more than the RAM, the OS moves data to the drive, which is far slower.",
    signin: "Every app that starts at sign-in takes its memory from the first minute, used or not.",
    switch: "Switching users keeps the last person's apps open in memory. Signing out closes them.",
    admin: "An administrator's account can change the computer for everyone. A standard account makes the OS ask first.",
    source: "Get software from its maker or an app store, never from a download site you do not know.",
    disk: "A file can be saved only if the drive has that much free space. A removed file is gone.",
    update: "An update fixes faults, and it needs a restart. You can choose the time, or the OS will.",
    task: "End a task only when it has stopped responding, or is the one filling the memory or the CPU. Let people save first. Never end a system process.",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Kai", "Lia", "Moe", "Nia", "Omar", "Pia"];

  // Apps: memory in tenths of a GB (low, high). `spare` apps are ones nobody uses today.
  const APPS = {
    booking: { name: "Booking", gb: [8, 12] },
    mail: { name: "Email", gb: [5, 8] },
    browser: { name: "Web browser", gb: [14, 20] },
    sheets: { name: "Spreadsheets", gb: [6, 9] },
    photo: { name: "Photo editor", gb: [18, 26] },
    video: { name: "Video calls", gb: [10, 14] },
    labels: { name: "Label maker", gb: [4, 6] },
    music: { name: "Music player", gb: [5, 8], spare: true },
    chat: { name: "Team chat", gb: [7, 10], spare: true },
    games: { name: "Game store", gb: [10, 14], spare: true },
  };

  const gb = (tenths) => (tenths / 10).toLocaleString("en-US", { maximumFractionDigits: 1 });
  const mins = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${n === 1 ? "minute" : "minutes"}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

  // ---- Making a scenario ----

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const ram = r.pick([80, 80, 160]);
    const os = ram === 80 ? 28 : 40;
    const names = r.shuffle(NAMES);
    const people = names.slice(0, 3).map((name, i) => ({ name, shift: SHIFTS[i] }));
    const gone = names[3]; // someone who left the office; some old files are theirs

    // Apps: Booking for everyone, four more that someone uses, two that nobody uses today.
    const usedIds = r.shuffle(Object.keys(APPS).filter((id) => !APPS[id].spare && id !== "booking")).slice(0, 4);
    const spareIds = r.shuffle(Object.keys(APPS).filter((id) => APPS[id].spare)).slice(0, 2);
    const users = { booking: [0, 1, 2] };
    usedIds.forEach((id, i) => {
      // The first three go one to each person, so everyone has work; the fourth goes to two.
      users[id] = i < 3 ? [i] : r.shuffle([0, 1, 2]).slice(0, 2);
    });
    if (r.chance(0.5)) users[usedIds[r.int(0, 2)]].push(r.int(0, 2));
    const apps = r.shuffle(["booking", ...usedIds, ...spareIds]).map((id) => ({
      id, name: APPS[id].name, gb: r.int(APPS[id].gb[0], APPS[id].gb[1]),
      users: [...new Set(users[id] || [])].sort(),
    }));

    // Who does what with installers: one person sets up equipment, one tries free tools.
    const roles = r.shuffle([0, 1, 2]);
    const setter = roles[0], trier = roles[1];
    const inShift = (p, lo, hi) => r.int(SHIFTS[p][0] + lo, SHIFTS[p][1] - hi);
    const printer = r.pick(["Brightprint", "Inkwell", "Papermill"]);
    const installs = [
      { who: setter, time: inShift(setter, 20, 60), needed: true,
        what: `the scanning app for the new ${printer} printer`, from: `${printer.toLowerCase()}.example, the printer maker's own site`,
        lead: `A new ${printer} printer is plugged in. Plug and play: the OS loads a driver and it prints.` },
      { who: trier, time: inShift(trier, 30, 40), needed: false,
        what: r.pick(["a free PDF converter", "a free video downloader", "a free screen recorder"]),
        from: r.pick(["free-tools-now.example", "getitfast-downloads.example", "top10freeware.example"]) + ", a download site" },
    ];
    if (r.chance(0.5)) {
      installs.push({ who: setter, time: inShift(setter, 90, 10), needed: true,
        what: "a pack of label templates", from: "the operating system's app store" });
    }

    // The diary: how busy each hour is. The update's fault shows in the afternoon.
    const faultTime = r.int(13 * 60 + 10, 15 * 60 + 40);
    const diary = {};
    HOURS.forEach((h) => { diary[h] = r.pick(["busy", "busy", "steady", "steady"]); });
    diary[9] = "busy";
    const early = HOURS.filter((h) => h * 60 + 30 < faultTime && h > 9);
    const late = HOURS.filter((h) => h * 60 >= faultTime);
    const quietEarly = r.chance(0.6);
    diary[r.pick(quietEarly ? early : late)] = "quiet";
    if (quietEarly && late.length && r.chance(0.5)) diary[r.pick(late)] = "quiet";
    // The fault is in an app that the person at the desk at that time uses.
    const atDesk = SHIFTS.findIndex(([start, end]) => faultTime >= start && faultTime < end);
    const faultApp = r.pick(apps.filter((a) => a.users.includes(atDesk)));
    const update = { faultTime, faultApp: faultApp.id };

    // The drive. Three kinds of item: ones someone asks for today, ones that belong to the
    // person who left, and one that looks current but is not asked for.
    const owner2 = r.int(0, 2), owner1 = (owner2 + r.int(1, 2)) % 3, owner3 = r.int(0, 2);
    const yearly = r.pick([
      { name: "Accounts 2025", clue: "is finishing last year's accounts today" },
      { name: "Insurance claim 2024", clue: "has to answer a letter about the 2024 insurance claim today" },
      { name: "Lease papers 2023", clue: "meets the landlord today about the 2023 lease" },
    ]);
    const items = [
      { name: r.pick(["Price list 2026", "This month's rota", "Supplier orders"]), gb: r.int(1, 3), owner: owner1, last: "yesterday", asked: inShift(owner1, 40, 30) },
      { name: yearly.name, gb: r.int(5, 9), owner: owner2, last: r.pick(["11 months ago", "14 months ago", "2 years ago"]), asked: inShift(owner2, 60, 20), clue: yearly.clue },
      { name: r.pick(["Holiday video", "Team day photos", "Podcast downloads"]), gb: r.int(8, 14), owner: owner3, last: r.pick(["2 weeks ago", "last week"]), asked: null },
      { name: `${gone}'s training videos`, gb: r.int(9, 16), owner: null, last: "2 years ago", asked: null },
      { name: "Copy of booking backup (old)", gb: r.int(6, 12), owner: null, last: "18 months ago", asked: null },
      { name: `${gone}'s desktop files`, gb: r.int(3, 8), owner: null, last: "10 months ago", asked: null },
    ];
    const goneGb = items.filter((i) => i.owner === null).reduce((a, i) => a + i.gb, 0);
    const tight = r.chance(0.4);
    const free = r.int(1, 4);
    // Easy: clearing the old owner's items is plenty. Tight: it is not quite enough.
    const saveGb = tight ? Math.round((free + goneGb) * 1.25) : Math.round((free + goneGb) / r.pick([1.3, 1.5, 1.8]));
    const saver = r.int(0, 2);
    const drive = {
      free, gone, items: r.shuffle(items),
      save: { gb: saveGb, who: saver, time: inShift(saver, 70, 15), what: r.pick(["a customer's scanned plans", "the video of the open day", "this month's full backup"]) },
    };

    // Two calls to the task manager.
    const pickApps = (p) => apps.filter((a) => a.users.includes(p));
    const t1who = r.int(0, 1);
    const t1apps = r.shuffle(pickApps(t1who));
    const table1 = { who: t1who, time: inShift(t1who, 75, 35), kind: r.pick(["hung", "busy"]), a: t1apps[0].id, b: t1apps[1].id };
    const t2who = 2;
    const t2apps = r.shuffle(pickApps(t2who));
    const table2 = { who: t2who, time: inShift(t2who, 35, 30), kind: r.pick(["memory", "cpu"]), a: t2apps[0].id, b: t2apps[1].id, unsaved: r.chance(0.5) };

    people.forEach((p, i) => {
      const mine = apps.filter((a) => a.users.includes(i)).map((a) => a.name);
      const lines = [`Uses ${list(mine)}.`];
      if (i === setter) lines.push("Sets up new equipment for the office.");
      if (i === trier) lines.push("Likes to try free tools found online.");
      if (i !== setter && i !== trier) lines.push("Started here this week.");
      if (i === owner2) lines.push(`${p.name} ${yearly.clue}.`);
      p.about = lines.join(" ");
    });

    return { code: Play.normalizeCode(code), ram, os, people, apps, installs, diary, update, drive, table1, table2 };
  }

  // How the last person left it: everyone an administrator, everything at sign-in,
  // switching users, nothing cleared from the drive, the update put off.
  function firstSetup(scn) {
    return {
      admin: [true, true, true],
      handover: "switch",
      startup: Object.fromEntries(scn.apps.map((a) => [a.id, true])),
      drive: scn.drive.items.map(() => "keep"),
      update: "off", // "off", "before", or an hour (9 to 16)
    };
  }

  // ---- Memory: what each person's time at the desk holds ----

  function sessions(scn, setup) {
    let carried = 0;
    return scn.people.map((_, p) => {
      const started = scn.apps.filter((a) => setup.startup[a.id]);
      const opened = scn.apps.filter((a) => !setup.startup[a.id] && a.users.includes(p));
      const own = [...started, ...opened].reduce((sum, a) => sum + a.gb, 0);
      const total = scn.os + own + carried;
      if (setup.handover === "switch") carried += own;
      return { started, opened, total, over: total > scn.ram };
    });
  }

  // ---- One day ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const totals = { lost: [], unwanted: [], minutes: 0 };
    // A line never carries an earlier time than the line before it.
    const say = (time, text, kind) => log.push({ time: Math.max(time, log.length ? log[log.length - 1].time : 0), text, kind: kind || "info" });
    const wait = (n) => { totals.minutes += n; };
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const person = (p) => scn.people[p].name;
    const app = (id) => scn.apps.find((a) => a.id === id);
    const plan = sessions(scn, setup);
    let background = 0;   // people whose apps, and unsaved work, are still open behind the desk
    let updated = setup.update === "before";
    let now = 0;          // who is at the desk

    // A restart nobody planned: everything unsaved is lost.
    const hardRestart = (time, unsavedHere) => {
      if (unsavedHere) totals.lost.push(unsavedHere);
      for (let i = 0; i < background; i++) totals.lost.push("unsaved work left open behind a switched user");
      if (background) say(time, `${background === 1 ? "One person had" : `${background} people had`} switched users and left work open. The restart closed it unsaved. ${RULES.switch}`, "bad");
      background = 0;
    };

    // The task manager, and what to do about it. Up to four actions, then the person gives up.
    const taskTable = (t, first) => {
      const who = person(t.who);
      const a = app(t.a), b = app(t.b);
      const kind = t.kind;
      const r = Play.rng(KIND, scn.code, first ? "table1" : "table2");
      const mine = scn.apps.filter((x) => x.users.includes(t.who));
      const rows = mine.map((x) => ({ id: x.id, name: x.name, status: "Running", cpu: r.int(1, 6), gb: x.gb }));
      rows.push({ id: "system", name: "System (the OS itself)", status: "Running", cpu: r.int(1, 4), gb: 12, system: true });
      rows.push({ id: "security", name: "Security service (part of the OS)", status: "Running", cpu: r.int(1, 3), gb: 6, system: true });
      const rowA = rows.find((x) => x.id === a.id);
      let text, unsaved, target;
      if (kind === "hung") {
        rowA.status = "Not responding"; rowA.cpu = 0; target = a.id; unsaved = b.id;
        text = `${who} calls you over: "I clicked in ${a.name} and nothing happens. I have not saved what I typed in ${b.name}."`;
      } else if (kind === "busy") {
        rowA.cpu = r.int(84, 95); target = null; unsaved = a.id;
        text = `${who} calls you over: "I pressed Save on a big file in ${a.name} and it has been spinning for a while."`;
      } else if (kind === "memory") {
        const others = rows.reduce((sum, x) => sum + (x.id === a.id ? 0 : x.gb), 0);
        rowA.gb = Math.max(Math.round(scn.ram * 0.95) - others, Math.round(Math.max(...rows.map((x) => x.gb)) * 1.6));
        target = a.id; unsaved = t.unsaved ? a.id : b.id;
        text = `${who} calls you over: "It was fine an hour ago. Now every click takes a long time. I have ${t.unsaved ? `a half-written piece of work in ${a.name}` : `unsaved work in ${b.name}`}."`;
      } else {
        rowA.cpu = r.int(90, 97); target = a.id; unsaved = b.id;
        text = `${who} calls you over: "It was fine an hour ago. Now every click takes a long time, and the fan is loud. I have unsaved work in ${b.name}."`;
      }
      let inUse = rows.reduce((sum, x) => sum + x.gb, 0);
      if (kind !== "memory" && inUse > scn.ram * 0.75) inUse = Math.round(scn.ram * 0.7);
      const ideal = kind === "busy" ? ["wait"] : unsaved === target ? ["save", `end:${target}`] : [`end:${target}`];

      let time = t.time;
      let saved = false;
      for (let step = 0; step < 4; step++) {
        const pick = ask({
          title: `${Run.clock(time)}. Task manager`,
          text: step === 0 ? text : "The task manager is still open. What now?",
          table: {
            columns: ["Process", "Status", "CPU", "Memory"],
            rows: rows.filter((x) => !x.ended).map((x) => [x.name, x.status, `${x.cpu}%`, `${gb(x.gb)} GB`])
              .concat([["All processes", "", `${Math.min(100, rows.filter((x) => !x.ended).reduce((s, x) => s + x.cpu, 0))}%`, `${gb(inUse)} of ${gb(scn.ram)} GB`]]),
          },
          options: [
            { id: "wait", label: `Wait ${COST.wait} minutes` },
            { id: "save", label: `Ask ${who} to save their work (${COST.askSave} minutes)` },
            ...rows.filter((x) => !x.ended).map((x) => ({ id: `end:${x.id}`, label: `End task: ${x.name}` })),
            { id: "restart", label: `Restart the computer (${COST.restart} minutes)` },
          ],
          ideal: ideal[Math.min(step, ideal.length - 1)],
        });
        const lostHere = () => (saved ? null : `${who}'s unsaved work in ${app(unsaved).name}`);
        if (pick === "wait") {
          wait(COST.wait);
          if (kind === "busy") { say(time, `You waited ${COST.wait} minutes. ${a.name} finished saving the big file. It was busy, not stuck: its status said "Running".`, "cost"); return; }
          say(time, `You waited ${COST.wait} minutes. Nothing changed.`, "cost");
        } else if (pick === "save") {
          wait(COST.askSave);
          if (kind === "busy") {
            wait(COST.wait - COST.askSave);
            say(time, `${a.name} was already saving, so ${who} waited for it. It finished: ${mins(COST.wait)}. It was busy, not stuck: its status said "Running".`, "cost");
            return;
          }
          if (kind === "hung" && unsaved === target) say(time, `${a.name} does not respond, so it cannot save.`, "cost");
          else { saved = true; say(time, `${who} saved the work in ${app(unsaved).name}.`, "ok"); }
        } else if (pick === "restart") {
          wait(COST.restart);
          say(time, `You restarted the computer. ${lostHere() ? `${who}'s unsaved work is gone.` : "Nothing was unsaved at the desk."} ${RULES.task}`, lostHere() ? "bad" : "cost");
          hardRestart(time, lostHere());
          return;
        } else {
          const row = rows.find((x) => `end:${x.id}` === pick);
          if (row.system) {
            wait(COST.restart);
            say(time, `You ended ${row.name}. The OS cannot run without it, so the computer restarted. ${RULES.task}`, "bad");
            hardRestart(time, lostHere());
            return;
          }
          row.ended = true; inUse -= row.gb;
          const hadWork = row.id === unsaved && !saved;
          if (hadWork) { totals.lost.push(lostHere()); saved = true; }
          if (row.id === target || (kind === "busy" && row.id === a.id)) {
            say(time, `You ended ${row.name}. ${hadWork ? `${who}'s unsaved work in it is gone. ${RULES.task}` : kind === "hung" ? "It had stopped responding, and nothing else was touched." : "The computer is quick again."}`, hadWork ? "bad" : "ok");
            return;
          }
          wait(COST.reopen);
          say(time, `You ended ${row.name}. ${hadWork ? `${who}'s unsaved work in it is gone. ` : ""}The problem is still there.`, hadWork ? "bad" : "cost");
        }
      }
      wait(COST.restart);
      say(time, `${who} gave up and held the power button. The computer restarted.`, "bad");
      hardRestart(time, saved ? null : `${who}'s unsaved work in ${app(unsaved).name}`);
    };

    const events = [];
    const at = (time, run) => events.push({ time, run, order: events.length });

    // Before opening: moving files, and the update if it was set for now.
    at(OPEN - 15, (time) => {
      const moves = setup.drive.filter((d) => d === "move").length;
      const need = moves * COST.move + (setup.update === "before" ? COST.update : 0);
      const removed = scn.drive.items.filter((_, i) => setup.drive[i] === "remove").length;
      if (removed) say(time, `You removed ${removed} ${removed === 1 ? "item" : "items"} from the drive.`);
      if (moves) say(time, `You moved ${moves} ${moves === 1 ? "item" : "items"} to the external drive: ${mins(moves * COST.move)}.`);
      if (setup.update === "before") say(time, `You installed the update and restarted: ${mins(COST.update)}.`);
      const late = Math.max(0, need - COST.beforeOpening);
      if (late) { wait(late); say(OPEN, `You had ${COST.beforeOpening} minutes before opening and needed ${need}. The first customer waited ${mins(late)}.`, "cost"); }
    });

    scn.people.forEach((p, i) => {
      const [start, end] = p.shift;
      const s = plan[i];
      at(start, (time) => {
        now = i;
        const slow = s.started.length * COST.signInPerApp;
        wait(slow);
        say(time, `${p.name} signs in. ${s.started.length} ${s.started.length === 1 ? "app starts" : "apps start"} with the sign-in: ${mins(slow)}.`, slow ? "cost" : "info");
        if (s.opened.length) {
          const cost = s.opened.length * COST.firstOpen;
          wait(cost);
          say(time + 10, `${p.name} opens ${list(s.opened.map((a) => a.name))}, which did not start at sign-in: ${mins(cost)}.`, "cost");
        }
      });
      at(start + 40, (time) => {
        if (s.over) {
          wait(COST.overRam);
          say(time, `The open apps and the OS need ${gb(s.total)} GB. The RAM is ${gb(scn.ram)} GB. The OS moved data to the drive, and everything slowed: ${mins(COST.overRam)} lost. ${i > 0 && setup.handover === "switch" ? RULES.switch : RULES.signin}`, "bad");
        } else {
          say(time, `Memory in use: ${gb(s.total)} of ${gb(scn.ram)} GB. Everything fits in RAM.`, "ok");
        }
      });
      if (i < 2) {
        at(end - 1, (time) => {
          if (setup.handover === "switch") {
            background += 1;
            say(time, `${p.name} leaves the desk and the computer switches users. ${p.name}'s apps stay open in memory, with some work unsaved.`);
          } else {
            wait(COST.signOut);
            say(time, `${p.name} saves, closes everything, and signs out: ${mins(COST.signOut)}.`, "cost");
          }
        });
      }
    });

    scn.installs.forEach((inst) => at(inst.time, (time) => {
      const who = person(inst.who);
      if (inst.lead) say(time, inst.lead, "ok");
      if (setup.admin[inst.who]) {
        if (inst.needed) say(time, `${who} installs ${inst.what}. ${who}'s account is an administrator, so there is no wait.`, "ok");
        else {
          totals.unwanted.push(inst.what);
          say(time, `${who} ran an installer for ${inst.what} from ${inst.from}. ${who}'s account is an administrator, so the OS let it change the computer for everyone. ${RULES.source}`, "bad");
        }
        return;
      }
      wait(COST.prompt);
      const pick = ask({
        title: `${Run.clock(time)}. The OS asks for an administrator`,
        text: `${who} wants to install ${inst.what}. The installer came from ${inst.from}. ${who} has a standard account, so the OS stopped and asked. You walked over: ${mins(COST.prompt)}.`,
        table: null,
        options: [{ id: "approve", label: "Approve: type the administrator password" }, { id: "refuse", label: "Refuse" }],
        ideal: inst.needed ? "approve" : "refuse",
      });
      if (pick === "approve" && inst.needed) say(time + COST.prompt, `You approved ${inst.what}. It installed.`, "ok");
      else if (pick === "approve") {
        totals.unwanted.push(inst.what);
        say(time + COST.prompt, `You approved ${inst.what}. It installed, and it now runs for everyone. ${RULES.source}`, "bad");
      } else if (inst.needed) {
        wait(COST.refusedNeeded);
        say(time + COST.prompt, `You refused ${inst.what}. ${who} did the job by hand: ${mins(COST.refusedNeeded)}. ${RULES.source}`, "cost");
      } else say(time + COST.prompt, `You refused ${inst.what}. Nothing was installed.`, "ok");
    }));

    // The drive: one big save, and people asking for files.
    const freeNow = scn.drive.free + scn.drive.items.reduce((sum, item, i) => sum + (setup.drive[i] === "keep" ? 0 : item.gb), 0);
    at(scn.drive.save.time, (time) => {
      const sv = scn.drive.save;
      if (freeNow >= sv.gb) say(time, `${person(sv.who)} saves ${sv.what}, ${sv.gb} GB. The drive had ${freeNow} GB free.`, "ok");
      else {
        totals.lost.push(`${sv.what} (${sv.gb} GB), which could not be saved`);
        say(time, `${person(sv.who)} tries to save ${sv.what}, ${sv.gb} GB. The drive had ${freeNow} GB free, so the save failed. ${RULES.disk}`, "bad");
      }
    });
    scn.drive.items.forEach((item, i) => {
      if (item.asked === null) return;
      at(item.asked, (time) => {
        const who = person(item.owner);
        if (setup.drive[i] === "keep") say(time, `${who} opens "${item.name}" from the drive.`, "ok");
        else if (setup.drive[i] === "move") {
          wait(COST.fetch);
          say(time, `${who} asks for "${item.name}". You fetch it from the external drive: ${mins(COST.fetch)}.`, "cost");
        } else {
          totals.lost.push(`"${item.name}", removed from the drive`);
          say(time, `${who} asks for "${item.name}". It was removed this morning. ${RULES.disk}`, "bad");
        }
      });
    });

    at(scn.table1.time, () => taskTable(scn.table1, true));
    at(scn.table2.time, () => taskTable(scn.table2, false));

    // The update: at the hour you chose, or else the fault shows and the OS picks a time.
    const hourOf = (time) => Math.min(16, Math.floor(time / 60));
    if (typeof setup.update === "number") {
      at(setup.update * 60, (time) => {
        const cost = Math.round(COST.update * WEIGHT[scn.diary[setup.update]]);
        wait(cost); updated = true;
        say(time, `The update installs at the time you chose, a ${scn.diary[setup.update]} hour. Everyone had saved first. People waited ${mins(cost)}.`, "cost");
      });
    }
    at(scn.update.faultTime, (time) => {
      if (updated) return;
      const who = person(now), name = app(scn.update.faultApp).name;
      totals.lost.push(`what ${who} was typing in ${name} when it stopped`);
      say(time, `${name} stopped without warning, and what ${who} was typing is gone. The waiting update fixes this fault. ${RULES.update}`, "bad");
    });
    if (setup.update === "off") {
      at(scn.update.faultTime + 30, (time) => {
        const cost = Math.round(COST.update * WEIGHT[scn.diary[hourOf(time)]]);
        wait(cost);
        say(time, `The update had waited too long, so the OS installed it and restarted at a time of its own, a ${scn.diary[hourOf(time)]} hour: ${mins(cost)}.`, "bad");
        hardRestart(time, null);
      });
    }

    at(CLOSE, (time) => say(time, "The office closes. Everyone signs out."));

    events.sort((x, y) => x.time - y.time || x.order - y.order);
    try {
      events.forEach((e) => e.run(e.time));
    } catch (stop) {
      if (!(stop instanceof Stop)) throw stop;
      return { log, pending: stop.pending, done: false, totals: null };
    }
    return { log, pending: null, done: true, totals };
  }

  // ---- The judge ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Compare two days: work lost first, then unwanted software, then minutes.
  const worse = (a, b) => a.lost.length - b.lost.length || a.unwanted.length - b.unwanted.length || a.minutes - b.minutes;

  // The minutes that sign-ins, first opens, hand-overs, and a full RAM cost: the part of
  // the day that "start at sign-in" and the hand-over decide.
  function deskMinutes(scn, setup) {
    return sessions(scn, setup).reduce((sum, s) => sum + s.started.length * COST.signInPerApp +
      s.opened.length * COST.firstOpen + (s.over ? COST.overRam : 0), 0) + (setup.handover === "out" ? 2 * COST.signOut : 0);
  }

  // What a way of treating the drive costs: [work lost, minutes]. `busy` is the minutes
  // before opening that the update already takes.
  function driveCost(scn, drive, busy) {
    let free = scn.drive.free, lost = 0, minutes = 0, moves = 0;
    scn.drive.items.forEach((item, i) => {
      if (drive[i] !== "keep") free += item.gb;
      if (drive[i] === "move") moves += 1;
      if (item.asked !== null && drive[i] === "remove") lost += 1;
      if (item.asked !== null && drive[i] === "move") minutes += COST.fetch;
    });
    if (free < scn.drive.save.gb) lost += 1;
    return [lost, minutes + Math.max(0, busy + moves * COST.move - COST.beforeOpening) - Math.max(0, busy - COST.beforeOpening)];
  }

  // The best day for a scenario, by search. The desk (sign-in apps and hand-over) and the
  // drive are each tried in every way with their own sums; accounts and the update are
  // tried in every way by playing the day. The tests check the result against thousands of
  // setups chosen at random.
  function best(scn) {
    const base = firstSetup(scn);
    const count = scn.apps.length;
    let desk = null;
    ["out", "switch"].forEach((handover) => {
      for (let n = 0; n < (1 << count); n++) {
        const startup = Object.fromEntries(scn.apps.map((a, i) => [a.id, Boolean((n >> i) & 1)]));
        const minutes = deskMinutes(scn, { handover, startup });
        if (!desk || minutes < desk.minutes) desk = { handover, startup, minutes };
      }
    });
    const driveFor = (busy) => {
      const items = scn.drive.items;
      let topN = 0, topLost = Infinity, topMinutes = Infinity;
      for (let n = 0; n < Math.pow(3, items.length); n++) {
        let free = scn.drive.free, lost = 0, minutes = 0, moves = 0, rest = n;
        for (let i = 0; i < items.length; i++) {
          const choice = rest % 3; rest = (rest - choice) / 3; // 0 keep, 1 remove, 2 move
          if (choice) free += items[i].gb;
          if (choice === 2) moves += 1;
          if (items[i].asked !== null && choice === 1) lost += 1;
          if (items[i].asked !== null && choice === 2) minutes += COST.fetch;
        }
        if (free < scn.drive.save.gb) lost += 1;
        minutes += Math.max(0, busy + moves * COST.move - COST.beforeOpening);
        if (lost < topLost || (lost === topLost && minutes < topMinutes)) { topN = n; topLost = lost; topMinutes = minutes; }
      }
      return items.map((_, i) => ["keep", "remove", "move"][Math.floor(topN / Math.pow(3, i)) % 3]);
    };
    const drives = { before: driveFor(COST.update), other: driveFor(0) };
    let setup = null, totals = null;
    ["off", "before", ...HOURS].forEach((update) => {
      for (let n = 0; n < 8; n++) {
        const candidate = { ...base, handover: desk.handover, startup: desk.startup, update,
          drive: update === "before" ? drives.before : drives.other, admin: [0, 1, 2].map((i) => Boolean((n >> i) & 1)) };
        const result = finish(scn, candidate);
        if (!totals || worse(result, totals) < 0) { setup = candidate; totals = result; }
      }
    });
    return { setup, totals };
  }

  const clean = (scn, totals) => totals.lost.length === 0 && totals.unwanted.length === 0 && totals.minutes <= scn.par;

  // The scenario for a game code: the first draft whose best day loses nothing, whose
  // memory sums are never within a hair of the RAM, and which the old setup does not pass.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      const top = best(scn);
      if (top.totals.lost.length || top.totals.unwanted.length) continue;
      // The sums a student is most likely to work out (the old setup, everything ticked
      // with signing out, and the best setup) are never within 4% of the RAM.
      const all = firstSetup(scn).startup;
      const close = [{ handover: "switch", startup: all }, { handover: "out", startup: all }, top.setup]
        .some((s) => sessions(scn, s).some((x) => Math.abs(x.total - scn.ram) < scn.ram * 0.04));
      if (close && attempt < 40) continue;
      scn.bestMinutes = top.totals.minutes;
      scn.par = Math.ceil(top.totals.minutes + Math.max(5, top.totals.minutes * 0.2));
      return scn;
    }
  }

  function stars(scn, totals) {
    return (totals.lost.length === 0 ? 1 : 0) + (totals.unwanted.length === 0 ? 1 : 0) + (totals.minutes <= scn.par ? 1 : 0);
  }

  function summary(scn, totals) {
    return [
      { label: "Work lost", value: totals.lost.length ? `${totals.lost.length}: ${totals.lost.join("; ")}` : "none", ok: totals.lost.length === 0 },
      { label: "Unwanted software", value: totals.unwanted.length ? totals.unwanted.join("; ") : "none", ok: totals.unwanted.length === 0 },
      { label: "Minutes people waited", value: mins(totals.minutes).replace(/ minutes?$/, ""), ok: totals.minutes <= scn.par,
        note: `(a well-run day here: ${scn.par} or fewer)` },
    ];
  }

  // The setting and the setup choices as plain text, for tools/play_run.js (playtests
  // without a browser). It says what the setup panels say, and nothing more.
  function brief(scn) {
    return [
      `A small office has one shared computer at the front desk. You look after it. A clean day loses no work, lets in no unwanted software, and keeps people waiting ${scn.par} minutes or fewer.`,
      `The computer: ${gb(scn.ram)} GB of RAM, of which the OS itself uses ${gb(scn.os)} GB. The drive has ${scn.drive.free} GB free.`,
      "", "PEOPLE (setup.admin: true for an administrator, false for a standard account, in this order). You hold the administrator password; if someone with a standard account needs it, the OS asks and you walk over.",
      ...scn.people.map((p, i) => `  ${i}. ${p.name}, ${Run.clock(p.shift[0])} to ${Run.clock(p.shift[1])}. ${p.about}`),
      "", `HAND-OVER (setup.handover: "out" or "switch"). Signing out closes everything and takes ${COST.signOut} minutes. Switching users is instant and leaves the last person's apps open.`,
      "", `START AT SIGN-IN (setup.startup: true or false for each id). A ticked app starts for every person at sign-in (${COST.signInPerApp} minute each). An app that is not ticked takes ${COST.firstOpen} minutes the first time a person opens it.`,
      ...scn.apps.map((a) => `  ${a.id}: ${a.name}, ${gb(a.gb)} GB`),
      "", `THE DRIVE (setup.drive: "keep", "remove", or "move" for each item, in this order). Moving an item to the external drive takes ${COST.move} minutes before opening, and fetching one back when someone asks for it takes ${COST.fetch}.`,
      ...scn.drive.items.map((item, i) => `  ${i}. ${item.name}, ${item.gb} GB, owner ${item.owner === null ? `${scn.drive.gone} (left the office)` : scn.people[item.owner].name}, last opened ${item.last}`),
      "", `THE WAITING UPDATE (setup.update: "off", "before", or an hour from 9 to 16). It needs a restart. Before opening it takes ${COST.update} minutes, and you have ${COST.beforeOpening}.`,
      `  Today's diary: ${HOURS.map((h) => `${h}:00 ${scn.diary[h]}`).join(", ")}`,
    ].join("\n");
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, a clean day" : `${n} of ${MAX_STARS} stars`);

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: `A small office has one shared computer at the front desk, and three people use it through the day. You look after it. Set it up before the office opens, then run the day: you will be called over when something goes wrong. A clean day loses no work, lets in no unwanted software, and keeps people waiting ${scn.par} minutes or fewer.` }),
      el("p", { class: "run-facts", text: `The computer: ${gb(scn.ram)} GB of RAM, of which the OS itself uses ${gb(scn.os)} GB. The drive has ${scn.drive.free} GB free. It is set up as the last person left it.` }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const el = Play.element;
    const panel = (title, job, children) => el("section", { class: "os-panel" }, [
      el("h4", { class: "os-panel-title" }, [el("span", { text: title }), el("span", { class: "os-job", text: job })]), ...children]);
    const choice = (options, get, set, label) => {
      const group = el("div", { class: "os-choice", role: "group", "aria-label": label });
      const draw = () => group.replaceChildren(...options.map(([value, text]) => {
        const b = el("button", { type: "button", "aria-pressed": String(get() === value), text });
        b.addEventListener("click", () => { set(value); draw(); changed(); });
        return b;
      }));
      draw();
      return group;
    };

    // People and their accounts.
    const people = scn.people.map((p, i) => el("li", { class: "os-person" }, [
      el("p", {}, [el("strong", { text: `${p.name}, ${Run.clock(p.shift[0])} to ${Run.clock(p.shift[1])}. ` }), el("span", { text: p.about })]),
      choice([[false, "Standard account"], [true, "Administrator"]], () => setup.admin[i], (v) => { setup.admin[i] = v; }, `${p.name}'s account`),
    ]));

    // What starts at sign-in.
    const apps = scn.apps.map((a) => {
      const box2 = el("input", { type: "checkbox", id: `os-${scn.code}-${a.id}` });
      box2.checked = setup.startup[a.id];
      box2.addEventListener("change", () => { setup.startup[a.id] = box2.checked; changed(); });
      return el("li", { class: "os-app" }, [box2, el("label", { for: box2.id, text: `${a.name}, ${gb(a.gb)} GB` })]);
    });

    // The drive.
    const freeLine = el("p", { class: "os-free" });
    const showFree = () => {
      const free = scn.drive.free + scn.drive.items.reduce((s, item, i) => s + (setup.drive[i] === "keep" ? 0 : item.gb), 0);
      const moves = setup.drive.filter((d) => d === "move").length;
      freeLine.textContent = `Free space after your changes: ${free} GB.${moves ? ` Moving ${moves} ${moves === 1 ? "item" : "items"} takes ${moves * COST.move} minutes before opening. Fetching one back later takes ${COST.fetch}.` : ""}`;
    };
    const rows = scn.drive.items.map((item, i) => {
      const select = el("select", { "aria-label": `What to do with ${item.name}` }, [["keep", "Keep"], ["remove", "Remove"], ["move", "Move to the external drive"]]
        .map(([value, text]) => el("option", { value, text })));
      select.value = setup.drive[i];
      select.addEventListener("change", () => { setup.drive[i] = select.value; showFree(); changed(); });
      return el("tr", {}, [
        el("td", { text: item.name }), el("td", { text: `${item.gb} GB` }),
        el("td", { text: item.owner === null ? `${scn.drive.gone} (left the office)` : scn.people[item.owner].name }),
        el("td", { text: item.last }), el("td", {}, [select]),
      ]);
    });
    showFree();

    // The update and the diary.
    const diary = el("ol", { class: "os-diary" }, HOURS.map((h) => el("li", { class: `os-hour os-${scn.diary[h]}` }, [
      el("span", { class: "os-hour-time", text: `${h}:00` }), el("span", { text: scn.diary[h] })])));
    const when = el("select", { "aria-label": "When to install the update" }, [
      el("option", { value: "off", text: "Put it off" }),
      el("option", { value: "before", text: `Before opening (${COST.update} minutes; you have ${COST.beforeOpening})` }),
      ...HOURS.map((h) => el("option", { value: String(h), text: `At ${h}:00` })),
    ]);
    when.value = String(setup.update);
    when.addEventListener("change", () => { setup.update = /^\d+$/.test(when.value) ? Number(when.value) : when.value; changed(); });

    box.append(
      panel("People and accounts", "access control", [
        el("p", { class: "lab-muted", text: "You hold the administrator password. If someone with a standard account needs it, the OS asks and you walk over." }),
        el("ul", { class: "os-people" }, people)]),
      panel("When the next person takes the desk", "access control and RAM", [
        choice([["out", "Sign out"], ["switch", "Switch users"]], () => setup.handover, (v) => { setup.handover = v; }, "Hand-over"),
        el("p", { class: "lab-muted", text: `Signing out closes everything and takes ${COST.signOut} minutes. Switching users is instant and leaves the last person's apps open.` })]),
      panel("Start at sign-in", "application management", [
        el("p", { class: "lab-muted", text: `A ticked app starts for every person at sign-in (${COST.signInPerApp} minute each). An app that is not ticked takes ${COST.firstOpen} minutes the first time a person opens it.` }),
        el("ul", { class: "os-apps" }, apps)]),
      panel("The drive", "disk management", [
        el("div", { class: "os-scroll" }, [el("table", { class: "run-table os-drive" }, [
          el("thead", {}, [el("tr", {}, ["Item", "Size", "Owner", "Last opened", "Do"].map((c) => el("th", { scope: "col", text: c })))]),
          el("tbody", {}, rows)])]),
        freeLine]),
      panel("The waiting update", "application management", [
        el("p", { class: "lab-muted", text: "One update is waiting. It needs a restart. Today's diary:" }),
        diary, el("label", { class: "os-when" }, [el("span", { text: "Install it: " }), when])]),
    );
  }

  const game = {
    KIND, title: "Be the OS for a Day", MAX_STARS, runLabel: "Open the office: run the day",
    endNote: "One star each for: no work lost, no unwanted software, and waiting kept within the target. The people and what they need stay the same until you start a new game, so read the log and change the setup.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, WEIGHT, HOURS, RULES, APPS, draft, sessions, deskMinutes, driveCost, best, clean, ideal, worse, finish };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='osday']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
