// Clean Up the Shared Drive (Lecture 8). A small office keeps its work in one shared
// folder that nobody has tidied for two years. The office manager has left four jobs. The
// student plans the clean-up (old files, a renamed photo, free space, who may change the
// invoices), runs it, reads the log, and plans again.
//
// Use: ::: {.game kind="tidy"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. play() takes any setup and any answers and computes three
//     totals: goals missed, damage, minutes. Nothing is keyed by hand.
//   - Every reason in the log is a rule Lecture 8 states (see RULES, in the lecture's words).
//   - A clean run exists for every game code: best() finds one by search, and the minutes
//     target ("par") is that run's minutes plus a little slack.
//   - The first setup (tidy everything, as the office manager first planned) never earns a
//     star. One-idea shortcuts (go by the name, archive everything, compress everything,
//     deny to Staff, ...) never give a clean run, or give one on few codes.
//   - People say what they noticed. The log gives causes only after the run.
//
// Sizes are in megabytes (1 GB is 1,000 MB), time in minutes after midnight.
// Pure logic is exported for Node tests (tests/game-tidy.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "tidy";
  const MAX_STARS = 3;
  const YEAR = 2026;

  // ---- What things cost, in minutes. One place, so the tests and the log agree. ----
  const COST = {
    move: 1,          // moving one file into Archive
    rename: 1,        // changing one file's extension
    perm: 1,          // changing one entry in a permissions list
    compressMb: 50,   // compressing takes one minute for each 50 MB (at least one)
    extract: 8,       // extracting a compressed file when someone opens it
    ask: 3,           // asking a person to save and close, and waiting for them
    wait: 5,
    end: 1,           // ending a task
  };
  const SAVES = { shrinks: 0.6, hardly: 0.03 }; // the share of a file's size that compressing frees
  // Plain text shrinks. A .docx or .xlsx is already a compressed (ZIP) file, so it does not.
  const SHRINKS = ["txt", "csv", "log"];
  const KINDS = { txt: "Text", csv: "Data in plain text", log: "Log in plain text", docx: "Document", xlsx: "Spreadsheet", jpg: "Picture", mp3: "Sound", mp4: "Video", zip: "Compressed folder" };
  const APP = { txt: "Text editor", log: "Text editor", csv: "Spreadsheets", docx: "Word processor", xlsx: "Spreadsheets" };
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const RULES = {
    date: "Properties and a dir listing show the date a file was last changed. A name can say any year. The date is what counts.",
    hidden: "A hidden file is left out of a normal listing. The switch \"show hidden items\" (or dir /a) lists it.",
    ext: "The extension says what kind of file it is, and the OS opens the file with the app for that extension. Renaming the extension does not change the contents.",
    compress: "Plain text (.txt, .csv, .log) shrinks a lot when compressed. A file that is already compressed (.jpg, .mp4, .zip, and also .docx and .xlsx) hardly shrinks.",
    extract: "A compressed file must be extracted before it is used.",
    perms: "To find what a person may do: find their own entry, add every group they belong to, and read what the entries allow. On Windows a deny entry wins.",
    inuse: "While a process has a file open, Windows may refuse to move, rename, or delete it, and says the file is in use.",
    task: "End a task only when it has stopped responding. Let people save first. Never end a system process.",
    service: "A service runs in the background with no window and waits to be needed. The print spooler holds the print jobs.",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dee", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Lia", "Moe", "Nia", "Omar", "Pia", "Sam"];

  const mb = (n) => `${n.toLocaleString("en-US")} MB`;
  const mins = (n) => `${n.toLocaleString("en-US", { maximumFractionDigits: 1 })} ${n === 1 ? "minute" : "minutes"}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const when = (d) => `${d.d} ${MONTHS[d.m - 1]} ${d.y}`;
  const extOf = (name) => name.slice(name.lastIndexOf(".") + 1);
  const compressMinutes = (f) => Math.max(1, Math.round(f.mb / COST.compressMb));
  const saves = (f) => Math.floor(f.mb * (SHRINKS.includes(f.ext) ? SAVES.shrinks : SAVES.hardly));

  // ---- Making a scenario ----

  const TRAPS = ["plan-2025.docx", "budget-2025.xlsx", "rota-2024.xlsx", "menu-2025.docx", "orders-2024.xlsx"]; // old name, new date
  const OLD = ["final-version.docx", "latest-prices.xlsx", "client-list.xlsx", "meeting-notes.txt", "new-layout.docx", "stock-check.xlsx"];
  const HIDDEN = ["supplier-terms.docx", "price-list.xlsx", "staff-contacts.xlsx"];
  const FRESH = ["this-week.txt", "orders-open.xlsx", "staff-rota.xlsx", "daily-sales.xlsx", "news.txt"];
  const DOCS = ["client-letters.txt", "accounts-2024.csv", "mail-export.txt", "orders-log.csv", "web-server.log", "stock-history.csv"];
  const VIDEOS = ["open-day.mp4", "training-films.mp4", "shop-tour.mp4"];
  const ZIPS = ["photos-backup.zip", "old-site.zip"];
  const NOTES = ["meeting-notes.txt", "supplier-list.txt", "camera-guide.txt", "shop-rules.txt"];

  const file = (name, size, more) => ({ id: name, name, ext: extOf(name), mb: size, ...more });
  const small = (name, kb, more) => ({ id: name, name, ext: extOf(name), kb, ...more }); // sizes in KB
  const kbs = (n) => `${n.toLocaleString("en-US")} KB`;

  // Four things in a table of processes, one of which holds the file open.
  function conflict(r, people, f, kind, who, other, third) {
    const app = APP[f.ext];
    const rows = r.shuffle([
      { id: "h", name: app, user: kind === "person" ? people[who].name : "(none)", status: kind === "person" ? "Running" : "Not responding", file: f.name },
      { id: "d1", name: "Email", user: people[other].name, status: "Running", file: "-", unsaved: true },
      { id: "d2", name: "Print spooler", user: "(system)", status: "Running", file: "-", service: true },
      { id: "d3", name: "Web browser", user: people[third].name, status: "Running", file: "-" },
    ]);
    return { file: f.id, kind, who, other, rows, ideal: kind === "person" ? "ask" : "end:h" };
  }

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    const people = names.slice(0, 5).map((name, i) => ({ name, groups: i < 2 ? ["accounts", "staff"] : i < 4 ? ["sales", "staff"] : ["staff"] }));
    const kim = names[5];

    // The reports folder: dates and names that disagree, and a hidden file.
    const date = (old) => (old
      ? (() => { const y = r.pick([2024, 2025]); return { y, m: r.int(1, y === 2025 ? 10 : 12), d: r.int(1, 28) }; })()
      : { y: YEAR, m: r.int(2, 11), d: r.int(1, 28) });
    const oldVisible = r.shuffle(OLD).slice(0, 2);
    const files = [
      ...oldVisible.map((n) => ({ n, old: true, hidden: false })),
      { n: r.pick(HIDDEN), old: true, hidden: true },
      ...r.shuffle(TRAPS).slice(0, 2).map((n) => ({ n, old: false, hidden: false })),
      ...r.shuffle(FRESH).slice(0, 2).map((n) => ({ n, old: false, hidden: false })),
    ];
    const reports = r.shuffle(files).map((x) => small(x.n, r.int(30, 900), {
      old: x.old, hidden: x.hidden, date: date(x.old), by: x.old ? null : people[r.int(0, 4)].name,
    }));

    // The projects folder: what can be compressed, and the space the manager wants back.
    const docNames = r.shuffle(DOCS).slice(0, 4);
    const size = (lo, hi) => 10 * r.int(lo / 10, hi / 10);
    const room = r.shuffle([
      ...docNames.map((n) => file(n, size(150, 700))),
      ...r.shuffle(VIDEOS).slice(0, 2).map((n) => file(n, size(1200, 2400))),
      file(r.pick(ZIPS), size(600, 1200)),
    ]);
    const docs = room.filter((f) => SHRINKS.includes(f.ext));
    const stuck = r.pick(docs);
    const asked = docs.filter((f) => f !== stuck).sort((a, b) => b.mb - a.mb)[0]; // the biggest other document
    const rest = docs.filter((f) => f !== stuck).reduce((s, f) => s + saves(f), 0);
    const total = docs.reduce((s, f) => s + saves(f), 0);
    const spare = Play.rng(KIND, code, "spare").chance(0.6); // (drawn once for the code, not for each draft)
    // on most days the file someone opens can be left out
    const lo = rest * 1.2, hi = spare ? Math.min(total / 1.2, (total - saves(asked)) / 1.1) : total / 1.2;
    if (lo >= hi) return null;
    const target = 10 * Math.round((lo + hi) / 20);
    if (target < lo || target > hi) return null;
    // No set of documents frees an amount within 6% of the target, so a rounding never decides.
    for (let n = 0; n < 1 << docs.length; n++) {
      const sum = docs.reduce((s, f, i) => s + ((n >> i) & 1 ? saves(f) : 0), 0);
      if (Math.abs(sum - target) < target * 0.06) return null;
    }
    room.forEach((f) => { f.asked = f === asked; f.stuck = f === stuck; });

    // Two files are in use: one by a person with unsaved work, one by a process that has stopped.
    const oldInUse = r.pick(oldVisible);
    const holders = r.shuffle(["person", "stopped"]);
    const who = r.shuffle([0, 1, 2, 3, 4]);
    const archiveFile = reports.find((f) => f.name === oldInUse);
    const conflicts = {
      archive: conflict(r, people, archiveFile, holders[0], who[0], who[1], who[2]),
      room: conflict(r, people, stuck, holders[1], who[3], who[4], who[0]),
    };

    // The photos folder: three pictures from the camera, one renamed, and some real text files.
    const num = r.int(100, 880);
    const real = r.shuffle(NOTES).slice(0, 3);
    const photo = {
      target: `IMG_${String(num + 3).padStart(4, "0")}.txt`, who: kim,
      files: r.shuffle([
        ...[0, 1, 2].map((i) => small(`IMG_${String(num + i).padStart(4, "0")}.jpg`, size(2400, 4200))),
        small(`IMG_${String(num + 3).padStart(4, "0")}.txt`, size(2400, 4200)),
        ...real.map((n) => small(n, r.int(2, 40))),
      ]),
    };

    // Invoices: groups and entries as found.
    const entryPerson = r.pick([2, 3, 4]);
    const perms = {
      entries: [
        { id: "accounts", label: "Accounts group" },
        { id: "sales", label: "Sales group" },
        { id: "staff", label: "Staff group (everyone)" },
        { id: "user", label: `${people[entryPerson].name} (one person)`, person: entryPerson },
      ],
      found: { accounts: r.pick(["read", "write"]), sales: r.pick(["none", "read"]), staff: "write", user: "write" },
    };

    return { code: Play.normalizeCode(code), people, reports, room, target, conflicts, photo, perms, asker: people[r.int(0, 4)].name };
  }

  // The setup the student first sees: the office manager's first plan, which tidies
  // everything: all the visible files into Archive, every document compressed, nothing else.
  function firstSetup(scn) {
    return {
      showHidden: false,
      archive: Object.fromEntries(scn.reports.map((f) => [f.id, !f.hidden])),
      photo: { file: "none", ext: "txt" },
      compress: Object.fromEntries(scn.room.map((f) => [f.id, SHRINKS.includes(f.ext)])),
      perms: { ...scn.perms.found },
    };
  }

  // ---- Permissions: slide 18's method ----

  function access(scn, perms) {
    return scn.people.map((p, i) => {
      const applies = scn.perms.entries.filter((e) => (e.id === "user" ? e.person === i : p.groups.includes(e.id)));
      const has = (v) => applies.filter((e) => perms[e.id] === v);
      const read = has("read").length + has("write").length > 0;
      const write = has("write").length > 0 && has("deny").length === 0;
      return { read, write, applies, writers: has("write"), deniers: has("deny") };
    });
  }
  const permsOk = (scn, perms) => access(scn, perms).every((a, i) => a.read && a.write === scn.people[i].groups.includes("accounts"));
  const permChanges = (scn, perms) => scn.perms.entries.filter((e) => perms[e.id] !== scn.perms.found[e.id]).length;

  function whyNot(scn, perms, i) {
    const a = access(scn, perms)[i], name = scn.people[i].name, accounts = scn.people[i].groups.includes("accounts");
    const labels = (items) => list(items.map((e) => e.label));
    if (a.write && !accounts) return `${name} is not in Accounts, but can write: ${labels(a.writers)} allow${a.writers.length > 1 ? "" : "s"} it.`;
    if (!a.read) return `No entry that applies to ${name} allows read.`;
    if (accounts && !a.write) {
      return a.deniers.length
        ? `${name} is in Accounts, but ${labels(a.deniers)} denies changes, and a deny entry wins.`
        : `No entry that applies to ${name} allows write.`;
    }
    return "";
  }

  // ---- One run ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const totals = { missed: [], lost: [], minutes: 0 };
    const say = (time, text, kind) => log.push({ time: Math.max(time, log.length ? log[log.length - 1].time : 0), text, kind: kind || "info" });
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    let clock = 8 * 60;
    const work = (n) => { totals.minutes += n; clock += n; };
    const byId = (list2, id) => list2.find((f) => f.id === id);
    const moved = new Set();
    const compressed = new Set();
    const blocked = new Set(); // files that stayed in use
    const events = [];
    const at = (time, run) => events.push({ time, run, order: events.length });

    // A file is in use. The student reads the task list and picks what to do. Returns true
    // when the file is free.
    function stuckFile(c, verb) {
      const f = c.file;
      const person = scn.people[c.who].name;
      const text = c.kind === "person"
        ? `You try to ${verb} ${f}. Windows says the file is in use. ${person} is at the computer that has it open and says: "I am still working in it. I have not saved my last changes."`
        : `You try to ${verb} ${f}. Windows says the file is in use. No one is at the computer that has it open. The window has not moved for an hour.`;
      const pick = ask({
        title: `${Run.clock(clock)}. The task list`,
        text,
        table: { columns: ["Process", "User", "Status", "File open"], rows: c.rows.map((x) => [x.name, x.user, x.status, x.file]) },
        options: [
          { id: "ask", label: `Ask the person to save and close it (${COST.ask} minutes)` },
          { id: "wait", label: `Wait ${COST.wait} minutes` },
          { id: "leave", label: "Leave the file for now" },
          ...c.rows.map((x) => ({ id: `end:${x.id}`, label: `End task: ${x.name}` })),
        ],
        ideal: c.ideal,
      });
      const app = APP[extOf(f)];
      if (pick === "leave") { say(clock, `You left ${f} for now.`, "cost"); return false; }
      if (pick === "wait") { work(COST.wait); say(clock, `You waited ${COST.wait} minutes. ${f} was still in use. ${RULES.inuse}`, "cost"); return false; }
      if (pick === "ask") {
        work(COST.ask);
        if (c.kind === "person") { say(clock, `${person} saved the work and closed ${app}. ${f} is free.`, "ok"); return true; }
        say(clock, `No one was there to ask. ${f} was still in use. ${RULES.inuse}`, "cost");
        return false;
      }
      const row = c.rows.find((x) => `end:${x.id}` === pick);
      work(COST.end);
      if (row.id === "h") {
        if (c.kind === "person") {
          totals.lost.push(`${person}'s unsaved work in ${f}`);
          say(clock, `You ended ${row.name}. ${person}'s unsaved changes are gone. ${RULES.task}`, "bad");
        } else say(clock, `You ended ${row.name}. It had stopped responding, and no one's work was in it. ${f} is free. ${RULES.task}`, "ok");
        return true;
      }
      if (row.unsaved) {
        totals.lost.push(`${row.user}'s unsaved email`);
        say(clock, `You ended ${row.name}. ${row.user}'s half-written message is gone, and ${f} is still in use. ${RULES.task}`, "bad");
      } else if (row.service) {
        totals.lost.push("printing, which stopped for the whole office");
        say(clock, `You ended the ${row.name}. Printing stopped for the whole office until it was started again. ${RULES.service} ${RULES.task}`, "bad");
      } else say(clock, `You ended ${row.name}. ${f} is still in use. ${RULES.inuse}`, "cost");
      return false;
    }

    // 8:00. The clean-up, in the order the jobs are listed.
    at(8 * 60, () => {
      say(clock, "You start the clean-up.");
      // Archive.
      const chosen = scn.reports.filter((f) => setup.archive[f.id]);
      const plain = chosen.filter((f) => f.id !== scn.conflicts.archive.file);
      if (plain.length) {
        work(plain.length * COST.move);
        plain.forEach((f) => moved.add(f.id));
        say(clock, `You moved ${plain.length} ${plain.length === 1 ? "file" : "files"} into Archive: ${list(plain.map((f) => f.name))} (${mins(plain.length * COST.move)}).`, "cost");
      }
      if (chosen.length > plain.length) {
        if (stuckFile(scn.conflicts.archive, "move")) {
          work(COST.move); moved.add(scn.conflicts.archive.file);
          say(clock, `You moved ${scn.conflicts.archive.file} into Archive (${mins(COST.move)}).`, "cost");
        } else blocked.add(scn.conflicts.archive.file);
      }
      // The photo.
      if (setup.photo.file !== "none" && setup.photo.ext !== extOf(setup.photo.file)) {
        work(COST.rename);
        say(clock, `You changed ${setup.photo.file} to ${setup.photo.file.replace(/\.[^.]+$/, `.${setup.photo.ext}`)} (${mins(COST.rename)}).`, "cost");
      }
      // The permissions.
      const changes = permChanges(scn, setup.perms);
      if (changes) { work(changes * COST.perm); say(clock, `You changed ${changes} ${changes === 1 ? "entry" : "entries"} in the Invoices list (${mins(changes * COST.perm)}).`, "cost"); }
      // Compression.
      const picked = scn.room.filter((f) => setup.compress[f.id]);
      const free = picked.filter((f) => !f.stuck);
      if (free.length) {
        const m = free.reduce((s, f) => s + compressMinutes(f), 0);
        work(m);
        free.forEach((f) => compressed.add(f.id));
        say(clock, `You compressed ${list(free.map((f) => f.name))} (${mins(m)}).`, "cost");
      }
      const c = scn.conflicts.room;
      const stuck = byId(scn.room, c.file);
      if (setup.compress[stuck.id]) {
        if (stuckFile(c, "compress")) {
          work(compressMinutes(stuck)); compressed.add(stuck.id);
          say(clock, `You compressed ${stuck.name} (${mins(compressMinutes(stuck))}).`, "cost");
        } else blocked.add(stuck.id);
      }
    });

    // 10:30. Kim and the photo.
    const target = scn.photo.target;
    const fixed = setup.photo.file === target && setup.photo.ext === "jpg";
    at(10 * 60 + 30, (time) => {
      if (fixed) { say(time, `${scn.photo.who} opens the team photo. It opens as a picture.`, "ok"); return; }
      totals.missed.push("Photo");
      say(time, `${scn.photo.who} opens the team photo and says: "It still opens as scrambled text."`, "bad");
      const now = setup.photo.file === target ? setup.photo.ext : "txt";
      say(time, `The photo is ${target}. Its contents are a picture, but its extension${now === "txt" ? " says text" : ` now says ${KINDS[now].toLowerCase()}`}, so the OS does not open it as a picture. ${RULES.ext}`, "bad");
    });
    if (setup.photo.file !== "none" && setup.photo.file !== target && setup.photo.ext !== extOf(setup.photo.file)) {
      at(11 * 60 + 15, (time) => {
        totals.lost.push(`${setup.photo.file}, which no longer opens`);
        say(time, `${scn.asker} opens ${setup.photo.file} and says: "It will not open the way it used to."`, "bad");
        say(time, `${setup.photo.file} holds text, and its extension now says something else, so the OS picks the wrong app for it. ${RULES.ext}`, "bad");
      });
    }

    // 11:00 and 14:00. The invoices.
    const acc = access(scn, setup.perms);
    const firstAccount = scn.people.findIndex((p) => p.groups.includes("accounts"));
    at(11 * 60, (time) => {
      const name = scn.people[firstAccount].name;
      if (acc[firstAccount].write) say(time, `${name} adds an invoice to the Invoices folder and saves it.`, "ok");
      else say(time, `${name} tries to add an invoice and sees "Access is denied".`, "bad");
    });
    at(11 * 60 + 30, (time) => {
      scn.people.forEach((p, i) => {
        if (!acc[i].read) say(time, `${p.name} cannot open the Invoices folder and asks why.`, "bad");
      });
    });
    at(14 * 60, (time) => {
      scn.people.forEach((p, i) => {
        if (acc[i].write && !p.groups.includes("accounts")) {
          totals.lost.push(`an invoice changed by ${p.name}, who is not in Accounts`);
          say(time, `${p.name} opens an invoice to check a figure, types over a number by mistake, and saves it. The old number is gone.`, "bad");
        }
      });
      if (!permsOk(scn, setup.perms)) {
        totals.missed.push("Invoices");
        scn.people.forEach((p, i) => {
          const why = whyNot(scn, setup.perms, i);
          if (why) say(time, why, "bad");
        });
        say(time, RULES.perms, "bad");
      } else say(time, "The Invoices list gives write to Accounts only, and read to everyone.", "ok");
    });

    // 12:00. Someone opens a compressed file.
    const needed = scn.room.find((f) => f.asked);
    at(12 * 60, (time) => {
      const who = scn.asker;
      if (compressed.has(needed.id)) {
        work(COST.extract);
        say(time, `${who} opens ${needed.name}. It was compressed, so you extract it first (${mins(COST.extract)}). ${RULES.extract}`, "cost");
      } else say(time, `${who} opens ${needed.name} at once.`, "ok");
    });

    // 16:30 and 17:00. The office manager looks.
    at(16 * 60 + 30, (time) => {
      const wrong = scn.reports.filter((f) => moved.has(f.id) && !f.old);
      const left = scn.reports.filter((f) => !moved.has(f.id) && f.old);
      if (!wrong.length && !left.length) {
        say(time, "The office manager opens Archive. It holds every file last changed before this year, and nothing newer.", "ok");
        return;
      }
      
      [...wrong, ...left].forEach((f) => totals.missed.push(`Archive: ${f.name}`));
      wrong.forEach((f) => say(time, `The office manager opens Archive and says: "${f.name} is in here, but ${f.by} changed it on ${when(f.date)}."`, "bad"));
      left.filter((f) => blocked.has(f.id)).forEach((f) => say(time, `The office manager says: "${f.name} is still outside Archive. It has not changed since ${when(f.date)}."`, "bad"));
      left.filter((f) => !blocked.has(f.id)).forEach((f) => say(time, f.hidden
        ? `The office manager switches on "show hidden items" and says: "${f.name} is still outside Archive. It has not changed since ${when(f.date)}."`
        : `The office manager says: "${f.name} is still outside Archive. It has not changed since ${when(f.date)}."`, "bad"));
      wrong.filter((f) => /20(2[0-5])/.test(f.name)).forEach((f) => say(time, `${f.name} has an old year in its name, but it was last changed on ${when(f.date)}.`, "bad"));
      if (wrong.length || left.some((f) => !f.hidden && !blocked.has(f.id))) say(time, RULES.date, "bad");
      left.filter((f) => blocked.has(f.id)).forEach((f) => say(time, `${f.name} stayed where it was because it was still in use when you tried to move it. ${RULES.inuse}`, "bad"));
      if (left.some((f) => f.hidden)) say(time, RULES.hidden, "bad");
    });
    at(17 * 60, (time) => {
      const freed = scn.room.filter((f) => compressed.has(f.id)).reduce((s, f) => s + saves(f), 0);
      const wasted = scn.room.filter((f) => compressed.has(f.id) && !SHRINKS.includes(f.ext));
      if (freed >= scn.target) say(time, `The office manager checks the drive and says: "There is enough room now." The drive gained ${mb(freed)}. The target was ${mb(scn.target)}.`, "ok");
      else {
        totals.missed.push("Room");
        say(time, `The office manager checks the drive and says: "There is not enough room yet." The drive gained ${mb(freed)}. The target was ${mb(scn.target)}.`, "bad");
        if (wasted.length || !scn.room.some((f) => blocked.has(f.id))) say(time, RULES.compress, "bad");
        scn.room.filter((f) => blocked.has(f.id)).forEach((f) => say(time, `${f.name} was not compressed because it was still in use when you tried. ${RULES.inuse}`, "bad"));
      }
      if (wasted.length) say(time, `Compressing ${list(wasted.map((f) => f.name))} took ${mins(wasted.reduce((s, f) => s + compressMinutes(f), 0))} and freed only ${mb(wasted.reduce((s, f) => s + saves(f), 0))}.`, "cost");
    });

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
  // Compare two runs: damage first, then goals missed, then minutes.
  const worse = (a, b) => a.lost.length - b.lost.length || a.missed.length - b.missed.length || a.minutes - b.minutes;
  const clean = (scn, totals) => totals.missed.length === 0 && totals.lost.length === 0 && totals.minutes <= scn.par;
  // Being quick counts only when the jobs are done: doing less is always quicker.
  const onTime = (scn, totals) => totals.missed.length === 0 && totals.minutes <= scn.par;
  const stars = (scn, totals) => (totals.missed.length === 0 ? 1 : 0) + (totals.lost.length === 0 ? 1 : 0) + (onTime(scn, totals) ? 1 : 0);

  // What the answer to a question costs when it is the best one.
  const idealMinutes = (c) => (c.kind === "person" ? COST.ask : COST.end);

  // The best run, by search. Each job is independent, so each is searched on its own: the
  // old files and the photo are fixed by the rules; the permissions are tried in every
  // way; the files to compress are tried in every subset.
  function best(scn) {
    const base = firstSetup(scn);
    const archive = Object.fromEntries(scn.reports.map((f) => [f.id, f.old]));
    const photo = { file: scn.photo.target, ext: "jpg" };
    let perms = null, permMinutes = Infinity;
    const values = ["none", "read", "write", "deny"];
    for (let n = 0; n < 256; n++) {
      const p = Object.fromEntries(scn.perms.entries.map((e, i) => [e.id, values[(n >> (2 * i)) & 3]]));
      const m = permChanges(scn, p) * COST.perm;
      const lost = access(scn, p).filter((a, i) => a.write && !scn.people[i].groups.includes("accounts")).length;
      if (permsOk(scn, p) && !lost && m < permMinutes) { perms = p; permMinutes = m; }
    }
    let pick = null, pickMinutes = Infinity;
    for (let n = 0; n < 1 << scn.room.length; n++) {
      const set = scn.room.filter((_, i) => (n >> i) & 1);
      if (set.reduce((s, f) => s + saves(f), 0) < scn.target) continue;
      const m = set.reduce((s, f) => s + compressMinutes(f) + (f.asked ? COST.extract : 0) + (f.stuck ? idealMinutes(scn.conflicts.room) : 0), 0);
      if (m < pickMinutes) { pick = set; pickMinutes = m; }
    }
    const setup = { ...base, showHidden: true, archive, photo, perms, compress: Object.fromEntries(scn.room.map((f) => [f.id, pick.includes(f)])) };
    return { setup, totals: finish(scn, setup) };
  }

  // The scenario for a game code: the first draft whose best run is clean.
  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      if (!scn) continue;
      scn.par = 0;
      const top = best(scn);
      if (top.totals.missed.length || top.totals.lost.length) continue;
      scn.bestMinutes = top.totals.minutes;
      scn.par = Math.ceil(top.totals.minutes + Math.max(3, top.totals.minutes * 0.1));
      return scn;
    }
  }

  function summary(scn, totals) {
    const undone = [...new Set(totals.missed.map((m) => m.split(":")[0]))];
    return [
      { label: "Jobs done", value: `${4 - undone.length} of 4`, ok: undone.length === 0, note: undone.length ? `(not done: ${list(undone)})` : "" },
      { label: "Damage", value: totals.lost.length ? `${totals.lost.length}: ${totals.lost.join("; ")}` : "none", ok: totals.lost.length === 0 },
      { label: "Minutes of work", value: mins(totals.minutes).replace(/ minutes?$/, ""), ok: onTime(scn, totals), note: totals.minutes <= scn.par && !onTime(scn, totals) ? `(within the target of ${scn.par}, but the star needs every job done)` : `(a careful clean-up here: ${scn.par} or fewer)` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, a clean drive" : `${n} of ${MAX_STARS} stars`);

  // ---- The setting and the setup as plain text, for tools/play_run.js ----

  const goals = (scn) => [
    `Archive: every file in Reports last changed before 1 January ${YEAR} goes into a folder called Archive. Nothing newer goes in.`,
    `Photo: ${scn.photo.who} renamed the team photo from the camera, and now it opens as scrambled text.`,
    `Room: free at least ${mb(scn.target)} in Projects, and lose nothing anyone needs.`,
    "Invoices: only the Accounts group may change the Invoices folder. Everyone may still read it.",
  ];

  function brief(scn) {
    const row = (f) => `  ${f.id}: ${f.name}, ${KINDS[f.ext]}, ${mb(f.mb)}`;
    return [
      `A small office keeps its work in one shared folder that nobody has tidied for two years. You look after the computers. The office manager wants four jobs done by the end of the day. A clean run does all four, with no damage, in ${scn.par} minutes or fewer.`,
      "", ...goals(scn).map((g, i) => `  ${i + 1}. ${g}`),
      "", `REPORTS (setup.archive: true to move a file into Archive, for each id; setup.showHidden: true lists the hidden files too). A move takes ${COST.move} minute. This is what a listing shows:`,
      ...scn.reports.map((f) => `  ${f.id}: ${f.name}, ${kbs(f.kb)}, last changed ${when(f.date)}${f.hidden ? " (hidden: not in a normal listing)" : ""}`),
      "", `PHOTOS (setup.photo: { file: a file name or "none", ext: "txt", "jpg", "docx", "mp3", or "zip" }). Changing an extension takes ${COST.rename} minute. ${scn.photo.who} says: "I renamed the team photo from the camera. Now it opens as scrambled text."`,
      ...scn.photo.files.map((f) => `  ${f.name}, ${KINDS[f.ext]}, ${kbs(f.kb)}`),
      "", `PROJECTS (setup.compress: true to compress a file, for each id). Compressing a plain text file (.txt, .csv, .log) frees about ${Math.round(SAVES.shrinks * 100)}% of its size. Compressing a file that is already compressed frees about ${Math.round(SAVES.hardly * 100)}%. It takes ${COST.compressMb} MB per minute. A compressed file must be extracted when someone opens it (${COST.extract} minutes). ${scn.asker} will open ${scn.room.find((f) => f.asked).name} today.`,
      ...scn.room.map(row),
      "", `INVOICES (setup.perms: "none", "read", "write", or "deny" for each entry; deny blocks changes). Changing an entry takes ${COST.perm} minute. Who is in which group:`,
      `  Accounts: ${list(scn.people.filter((p) => p.groups.includes("accounts")).map((p) => p.name))}. Sales: ${list(scn.people.filter((p) => p.groups.includes("sales")).map((p) => p.name))}. Staff: everyone (${list(scn.people.map((p) => p.name))}).`,
      ...scn.perms.entries.map((e) => `  ${e.id}: ${e.label}, now ${scn.perms.found[e.id]}`),
    ].join("\n");
  }

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    box.append(
      el("p", { text: `A small office keeps its work in one shared folder, and nobody has tidied it for two years. You look after the computers. The office manager has left four jobs for today. Plan the clean-up, then run it. You will be called over when something goes wrong. A clean run does all four jobs, with no damage, in ${scn.par} minutes or fewer.` }),
      el("ol", { class: "tidy-goals" }, goals(scn).map((g) => el("li", { text: g }))),
      el("p", { class: "run-facts", text: "The plan below is the office manager's first idea: tidy everything, and compress every text file." }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;

    // Reports: hidden files appear only when "show hidden items" is on.
    const reportTable = el("div");
    const drawReports = () => {
      const shown = scn.reports.filter((f) => !f.hidden || setup.showHidden);
      reportTable.replaceChildren(w.table(["Name", "Size", "Last changed", "Do"], shown.map((f) => [
        f.name, kbs(f.kb), when(f.date),
        w.select([[false, "Leave it"], [true, "Move to Archive"]], () => setup.archive[f.id], (v) => { setup.archive[f.id] = v; }, `What to do with ${f.name}`)])));
    };
    drawReports();

    const minutesLine = el("p", { class: "tidy-minutes" });
    const showMinutes = () => {
      const m = scn.room.filter((f) => setup.compress[f.id]).reduce((s, f) => s + compressMinutes(f), 0);
      minutesLine.textContent = m ? `Compressing what you picked takes ${mins(m)}.` : "Nothing picked to compress.";
    };
    showMinutes();
    const accounts = scn.people.filter((p) => p.groups.includes("accounts")).map((p) => p.name);
    const sales = scn.people.filter((p) => p.groups.includes("sales")).map((p) => p.name);
    const extChoices = Object.keys(KINDS).filter((k) => k !== "mp4").map((k) => [k, `.${k} (${KINDS[k]})`]);
    const texts = scn.photo.files.filter((f) => f.ext === "txt");

    box.append(
      w.panel("Reports: the old files", "dates and hidden files", [
        w.note(`Move every file last changed before 1 January ${YEAR} into Archive. This is what a dir listing shows: each file's size and the date it was last changed. A move takes ${COST.move} minute.`),
        w.choice([[false, "Normal listing"], [true, "Show hidden items"]], () => setup.showHidden, (v) => { setup.showHidden = v; drawReports(); }, "Listing"),
        reportTable]),
      w.panel("Photos: the renamed file", "file types", [
        w.note(`${scn.photo.who} says: "I renamed the team photo from the camera. Now it opens as scrambled text." Changing an extension takes ${COST.rename} minute.`),
        w.table(["Name", "Kind", "Size"], scn.photo.files.map((f) => [f.name, KINDS[f.ext], kbs(f.kb)])),
        el("label", { class: "tidy-field" }, [el("span", { text: "Change the extension of: " }), w.select(
          [["none", "No file"], ...texts.map((f) => [f.name, f.name])], () => setup.photo.file, (v) => { setup.photo.file = v; }, "File to rename")]),
        el("label", { class: "tidy-field" }, [el("span", { text: "to: " }), w.select(extChoices, () => setup.photo.ext, (v) => { setup.photo.ext = v; }, "New extension")])]),
      w.panel("Projects: free some room", "compression", [
        w.note(`Free at least ${mb(scn.target)}. Compressing a plain text file (.txt, .csv, .log) frees about ${Math.round(SAVES.shrinks * 100)}% of its size. Compressing a file that is already compressed frees about ${Math.round(SAVES.hardly * 100)}%. It takes one minute for each ${COST.compressMb} MB. A compressed file must be extracted when someone opens it (${COST.extract} minutes). ${scn.asker} will open ${scn.room.find((f) => f.asked).name} today.`),
        w.table(["Name", "Kind", "Size", "Do"], scn.room.map((f) => [f.name, KINDS[f.ext], mb(f.mb),
          w.select([[false, "Leave it"], [true, "Compress it"]], () => setup.compress[f.id], (v) => { setup.compress[f.id] = v; showMinutes(); }, `What to do with ${f.name}`)])),
        minutesLine]),
      w.panel("Invoices: who may change it", "permissions", [
        w.note(`Accounts: ${list(accounts)}. Sales: ${list(sales)}. Staff: everyone. To find what a person may do: find their own entry, add every group they belong to, and read what the entries allow. A deny entry wins. Changing an entry takes ${COST.perm} minute.`),
        w.rows(scn.perms.entries.map((e) => ({
          text: [e.label, ""],
          control: w.select([["none", "No access"], ["read", "Read"], ["write", "Read and write"], ["deny", "Deny changes"]], () => setup.perms[e.id], (v) => { setup.perms[e.id] = v; }, `Access for ${e.label}`),
        })))]),
    );
  }

  const game = {
    KIND, title: "Clean Up the Shared Drive", MAX_STARS, runLabel: "Start the clean-up",
    endNote: "One star each for: all four jobs done, no damage, and the work kept within the target. The files and people stay the same until you start a new game, so read the log and change the plan.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, SAVES, RULES, YEAR, draft, access, permsOk, permChanges, saves, compressMinutes, best, clean, ideal, worse, finish, goals };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='tidy']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
