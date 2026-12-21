// Set Up Their Browser (Lecture 12). One person in the small office asks: "Can you set up
// my browser so it just works?" The student sets up the browser on the person's laptop and
// on the shared front-desk computer (sign-in and saved passwords, the pop-up blocker,
// extensions, which browser opens each application, accessibility), runs the person's
// day, reads the log, and sets it up again.
//
// Use: ::: {.game kind="setup"}      (the shell is theme/games/run.js)
//
// The rules (docs/games.md):
//   - Many routes, one judge. play() takes any setup and any answers and computes three
//     totals: exposures, needs unmet, minutes lost. Nothing is keyed by hand.
//   - Every reason in the log is a rule Lecture 12 states (see RULES, with slide numbers).
//   - A clean day exists for every game code: best() finds one by search, and the minutes
//     target ("par") is that day's minutes plus a little slack.
//   - The setup as the last helper left it treats the shared computer like a personal one
//     and adds every extension that sounds helpful. It never earns a star.
//   - Found only by running the day: which sites need a pop-up, which extension breaks the
//     booking calendar, a need the person does not mention, and what each slow route costs.
//   - People say what they noticed. The log gives causes only after the run.
//
// Time is in minutes after midnight. Pure logic is exported for Node tests
// (tests/game-setup.test.js).
(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;
  const Run = inNode ? require("./run.js") : window.CourseRun;

  const KIND = "setup";
  const MAX_STARS = 3;
  const TODAY = { d: 14, m: 10, y: 2026, day: "Wednesday" };
  const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  // ---- What things cost, in minutes. One place, so the tests and the log agree. ----
  const COST = {
    typePasswords: 2,  // typing sign-ins at the front desk when none are saved there
    typeAddress: 1,    // finding a site with no bookmarks
    wrongBrowser: 10,  // an application in a browser it does not support: a call, then the other browser
    blocked: 8,        // a needed pop-up blocked: the person waits, then phones you
    junk: 4,           // closing windows nobody asked for
    ads: 3,            // ads on the news site, with no ad blocker
    reset: 8,          // resetting a password nobody saved
    phoneNoSync: 6,    // the phone with no bookmarks and no sign-ins
    phoneNoPasswords: 3,
    checkLink: 6,      // not using a link, and phoning to check
    leaveSite: 4,      // leaving a site with a bad certificate, and phoning its owner
    fixDate: 2,        // setting the laptop's date
    wrongDate: 15,     // every secure site warns until the date is fixed
    bisect: 3,         // turning extensions off one at a time
    removeAll: 3,      // removing every extension
    clearCache: 2,
    blockerOff: 2,
    byPhone: 10,       // the bookings taken by phone because the calendar stayed blank
    slack: 3,          // the target is the best day plus this
  };

  const RULES = {
    sync: "Synchronization copies bookmarks, saved passwords, history, and settings to every device signed in to the browser. On a shared computer, never sign in to the browser itself. (Slide 22)",
    passwords: "A password manager saves each sign-in and fills it in for you. Do not save passwords in a browser that other people use. (Slide 21)",
    private: "When you close a private window, the browser discards that session's history, cookies, and cache. (Slide 20)",
    popups: "A pop-up blocker stops windows you did not ask for. Some sites need a pop-up for a real job. Allow pop-ups for that one site, not for every site. (Slide 25)",
    ext: "An extension allowed to \"read and change all your data on all websites\" sees everything you do there. (Slide 24)",
    disable: "Disable an extension to switch it off without removing it. Turning them off one at a time finds the one that breaks a page. (Slides 24 and 30)",
    cache: "Clearing the cache helps when a site has changed and the browser shows an old copy. (Slide 19)",
    compat: "Some web applications list the browsers and versions they support. Use a browser on the list. (Slide 26)",
    url: "Find the host name and read it from the right. The last two parts name the owner. Everything to the left is chosen by that owner. (Slide 9)",
    cert: "At a certificate warning, stop. Read which fault it names. Check the address and your device's date. If it is someone else's site, leave and tell its owner another way. (Slide 15)",
    date: "A wrong date on your own computer makes every certificate look expired. (Slide 15)",
    access: "Accessibility settings fit the browser to the person: a minimum text size, read aloud, high contrast. (Slide 27)",
    ads: "An ad blocker is an extension that hides ads. (Slide 24)",
  };

  const NAMES = ["Ana", "Ben", "Chen", "Dana", "Eli", "Fay", "Gus", "Hana", "Ivo", "Joy", "Kai", "Lia", "Moe", "Nia", "Omar", "Pia", "Sam", "Tess"];

  // The person's sites. Names end in .example or .test, which are kept for examples.
  const SITES = {
    accounts: { name: "the accounts application", short: "Accounts", host: "accounts.office.example" },
    booking: { name: "the booking system", short: "Booking", host: "bookings.office.example" },
    supplier: { name: "the supplier's site", short: "Supplier" },
    news: { name: "the news site", short: "News" },
    email: { name: "email", short: "Email", host: "mail.office.example" },
  };
  const SITE_IDS = ["accounts", "booking", "supplier", "news", "email"];
  // What each site's pop-up is for, when it needs one.
  const NEEDS_POPUP = {
    accounts: { act: "presses Pay on a bill", window: "the payment page" },
    booking: { act: "presses Sign in", window: "the sign-in window" },
    supplier: { act: "presses Print order", window: "the printable order form" },
  };
  const SITE_LABELS = {
    accounts: () => "The accounts application", booking: () => "The booking system", email: () => "Email",
    supplier: (scn) => `The supplier's site (${scn.hosts.supplier})`, news: (scn) => `The news site (${scn.hosts.news})`,
  };
  const APPS = ["accounts", "booking"];
  const BROWSERS = { fernway: "Fernway", tallow: "Tallow" };

  // The extension shelf. `wide` ones may read and change all data on all websites.
  const EXTENSIONS = {
    sweeper: { name: "Ad Sweeper", does: "Hides ads on web pages.", may: "Read and change all your data on all websites.", wide: true, ads: true },
    quiet: { name: "Quiet News", does: "Hides ads on one news site.", may: "Read and change your data on NEWS only.", wide: false, ads: true },
    deals: { name: "Deal Finder", does: "Looks for discount codes when you shop online.", may: "Read and change all your data on all websites.", wide: true },
    reader: { name: "Read to Me", does: "Reads a page aloud when you ask it to.", may: "Read only the page you ask it to read.", wide: false, reads: true },
    night: { name: "Night Pages", does: "Makes every page dark.", may: "Read and change all your data on all websites.", wide: true },
  };
  const EXT_IDS = Object.keys(EXTENSIONS);

  // Accessibility and appearance settings, and the needs they meet.
  const ACCESS = {
    text: "A larger minimum text size",
    read: "Read aloud",
    contrast: "High contrast",
    dark: "Dark theme",
  };
  const NEEDS = {
    small: { says: "Small print gives me a headache.", noticed: "says: \"I cannot read this small print. My head hurts.\" They stop reading.", met: "The small print shows at a size they can read.", setting: "text" },
    listen: { says: "I would rather listen to long reports than read them.", noticed: "says: \"I wish I could listen to this one.\" They stop after two pages.", met: "The browser reads the report aloud.", setting: "read" },
    faint: { says: "Pale gray writing is hard for me to see.", noticed: "says: \"The gray writing almost disappears.\" They stop reading.", met: "The pale writing shows in strong colors they can see.", setting: "contrast" },
  };

  const BANKS = ["riverbank", "oakline", "harborcredit", "stonebridge"];
  const SUPPLIERS = ["paperhouse", "deskworks", "brightsupply", "inkwell-trade"];
  const PARCELS = ["swiftparcel", "boxroute", "parcelpath"];
  const NEWS = ["dailyharbor", "townpost", "morningledger"];
  const EVIL = ["secure-pay", "account-check", "login-help", "verify-now", "safe-sign"];
  const SUBS = ["online", "login", "secure", "accounts", "www"];
  const AUTHORITIES = ["Northgate Trust CA", "Clearline Certificates", "Keystone Root CA"];

  const mins = (n) => `${n} ${n === 1 ? "minute" : "minutes"}`;
  const list = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
  const dateText = (d) => `${d.d} ${MONTHS[d.m - 1]} ${d.y}`;
  const ownerOf = (host) => host.split(".").slice(-2).join(".");

  // ---- Making a scenario ----

  // One link, real or a lookalike, and the answers that named mistakes give.
  function makeLink(r, brand, real, what) {
    const good = `${brand}.example`;
    let host, path;
    if (real) {
      host = `${r.pick(SUBS)}.${good}`;
      path = r.chance(0.5) ? `/${what}/${r.int(1000, 9999)}` : `/go/${r.pick(EVIL)}.test/${what}`;
    } else {
      const evil = `${r.pick(EVIL)}.test`;
      const form = r.int(0, 2);
      host = form === 0 ? `${good}.${evil}` : form === 1 ? `${r.pick(SUBS)}.${brand}-${r.pick(["login", "help", "secure"])}.test` : `${brand}.${evil}`;
      path = `/${brand}/${what}`;
    }
    const owner = ownerOf(host);
    const labels = host.split(".");
    const fromLeft = labels.slice(0, 2).join(".");
    const inPath = path.split("/").find((p) => p.endsWith(".test"));
    const candidates = [owner, fromLeft, good, inPath || null, host].filter(Boolean);
    const options = [...new Set(candidates)].slice(0, 4);
    return { url: `https://${host}${path}`, host, owner, good, real, options: r.shuffle(options), fromLeft };
  }

  // A version line: [browser, lowest version] pairs, and whether the installed one is on it.
  function supportLine(r, installed, wantFernway, wantTallow) {
    const line = [];
    const entry = (id, ok, have) => [id, ok ? have - r.int(2, 8) : have + r.int(2, 6)];
    // Each browser is listed as fine, listed with a version too new for the one installed,
    // or not listed at all.
    if (wantFernway || r.chance(0.6)) line.push(entry("fernway", wantFernway, installed.fernway));
    if (wantTallow || r.chance(0.6)) line.push(entry("tallow", wantTallow, installed.tallow));
    if (r.chance(0.4)) line.push(["corvo", r.int(30, 60)]);
    return line;
  }
  const supports = (scn, app, browser) => scn.apps[app].line.some(([b, v]) => b === browser && scn.installed[browser] >= v);

  function draft(code, attempt) {
    const r = Play.rng(KIND, code, `scenario${attempt}`);
    const names = r.shuffle(NAMES);
    const person = names[0], colleague = names[1];
    const bank = r.pick(BANKS), supplier = r.pick(SUPPLIERS), parcel = r.pick(PARCELS), news = r.pick(NEWS);
    const hosts = { supplier: `www.${supplier}.example`, news: `www.${news}.example`, parcel: `www.${parcel}.example` };

    // Pop-ups: one or two of the person's sites need one; the news site, and on some days
    // the supplier (when it needs none), open windows nobody asked for.
    const needy = r.shuffle(["accounts", "booking", "supplier"]).slice(0, r.chance(0.4) ? 2 : 1);
    const junk = ["news"];
    if (!needy.includes("supplier")) junk.push("supplier");

    // Browsers and the applications' supported lists. At least one application does not
    // support the usual browser, Fernway.
    const installed = { fernway: r.int(118, 128), tallow: r.int(72, 90) };
    const plans = r.shuffle([[false, true], r.pick([[true, false], [true, false], [true, false], [true, false], [true, true], [false, true]])]);
    const apps = {};
    APPS.forEach((id, i) => { apps[id] = { line: supportLine(r, installed, plans[i][0], plans[i][1]) }; });

    // The extension that blanks the booking calendar: one of the wide ones that changes pages.
    const breaker = r.pick(["sweeper", "deals"]);
    const shelf = r.shuffle(EXT_IDS);

    // Needs: two or three. The first is always said. Each other one is said on some days,
    // and on the others shows only in the evening, once the ones before it are met.
    const needs = r.shuffle(Object.keys(NEEDS)).slice(0, r.chance(0.8) ? 3 : 2).map((id, i) => ({ id, said: i === 0 || r.chance(0.2) }));

    // The two links, each real or a lookalike, and the certificate warning.
    const links = [
      { who: "bank", brand: bank, ...makeLink(r, bank, r.chance(0.5), "payments") },
      { who: "supplier", brand: supplier, ...makeLink(r, supplier, r.chance(0.5), "orders") },
    ];
    const fault = r.pick(["expired", "expired", "date", "date", "date", "date", "name", "issuer"]);
    const from = { d: r.int(1, 28), m: r.int(1, 12), y: 2025 + (fault === "expired" ? 0 : 1) };
    if (from.y === 2026 && from.m >= 10) from.m = r.int(1, 8);
    const to = fault === "expired" ? { d: r.int(1, 28), m: r.int(6, 9), y: 2026 } : { d: from.d, m: from.m, y: from.y + 1 };
    const cert = {
      fault, host: hosts.parcel,
      to: fault === "name" ? `www.${r.pick(PARCELS.filter((p) => p !== parcel))}.example` : hosts.parcel,
      by: fault === "issuer" ? `${r.pick(["Quickseal", "Free Cert Hub", "Trustwell"])} (not in this browser's list of trusted authorities)` : r.pick(AUTHORITIES),
      from, valid: to,
      laptop: fault === "date" ? { d: TODAY.d, m: TODAY.m, y: r.int(2029, 2033) } : TODAY,
    };

    return {
      code: Play.normalizeCode(code), person, colleague, bank, supplier, parcel, news, hosts,
      needy, junk, installed, apps, breaker, shelf, needs, links, cert,
    };
  }

  // How the last helper left it: the front desk set up like a personal computer, the
  // laptop not signed in, the blocker on with nothing allowed, every extension that sounds
  // helpful, both applications in Fernway, and no accessibility settings.
  function firstSetup(scn) {
    return {
      laptop: { sync: false, passwords: false },
      desk: { sync: true, passwords: true, private: false },
      popups: { on: true, allow: Object.fromEntries(SITE_IDS.map((id) => [id, false])) },
      ext: Object.fromEntries(EXT_IDS.map((id) => [id, ["sweeper", "deals", "night"].includes(id)])),
      apps: { accounts: "fernway", booking: "fernway" },
      access: Object.fromEntries(Object.keys(ACCESS).map((id) => [id, false])),
    };
  }

  // ---- One day ----

  function Stop(pending) { this.pending = pending; }

  // `chooser`, used by the search and the tests, answers any question the choices do not.
  function play(scn, setup, choices, chooser) {
    const queue = choices.slice();
    const log = [];
    const totals = { exposed: [], unmet: [], minutes: 0 };
    const say = (time, text, kind) => log.push({ time: Math.max(time, log.length ? log[log.length - 1].time : 0), text, kind: kind || "info" });
    const lose = (n) => { totals.minutes += n; };
    const ask = (pending) => {
      if (queue.length) return queue.shift();
      if (chooser) return chooser(pending);
      throw new Stop(pending);
    };
    const P = scn.person, C = scn.colleague;
    const on = { ...setup.ext }; // extensions switched on; a call can turn one off
    const extName = (id) => EXTENSIONS[id].name;
    const siteName = (id) => (id === "supplier" ? `the supplier's site (${scn.hosts.supplier})` : id === "news" ? `the news site (${scn.hosts.news})` : SITES[id].name);
    const events = [];
    const at = (time, run) => events.push({ time, run, order: events.length });

    // An application opens in the browser chosen for it. Returns that browser, or null when
    // the browser is not on the application's list and the work waits for another day.
    const openApp = (app, time) => {
      const chosen = setup.apps[app];
      const label = `${BROWSERS[chosen]} ${scn.installed[chosen]}`;
      if (supports(scn, app, chosen)) {
        say(time, `${P} opens ${SITES[app].name} in ${label}. That browser is on its supported list.`, "ok");
        return chosen;
      }
      lose(COST.wrongBrowser);
      say(time, `${P} opens ${SITES[app].name} in ${label}. Buttons do nothing and parts of the page are missing. ${P} tries for a while, then puts the work off until tomorrow: ${mins(COST.wrongBrowser)}. Its supported list: ${lineText(scn, app)}. ${RULES.compat}`, "bad");
      return null;
    };
    // The browser an application really runs in, once someone has read its list.
    const working = (app) => (supports(scn, app, setup.apps[app]) ? setup.apps[app] : setup.apps[app] === "fernway" ? "tallow" : "fernway");

    // A site opens a pop-up: one it needs, or one nobody asked for.
    const popup = (site, time) => {
      const allowed = !setup.popups.on || setup.popups.allow[site];
      if (scn.needy.includes(site)) {
        const n = NEEDS_POPUP[site];
        if (allowed) say(time, `${P} ${n.act}. ${n.window[0].toUpperCase() + n.window.slice(1)} opens in a pop-up window.`, "ok");
        else {
          lose(COST.blocked);
          say(time, `${P} ${n.act}. Nothing opens. A small mark in the address bar says a pop-up was blocked. ${P} waits, then phones you: ${mins(COST.blocked)}. ${RULES.popups}`, "bad");
        }
      } else if (scn.junk.includes(site)) {
        const what = site === "news" ? "three windows of ads" : "a window of special offers";
        if (allowed) {
          lose(COST.junk);
          say(time, `${siteName(site)[0].toUpperCase() + siteName(site).slice(1)} opened ${what}. ${P} did not ask for them and closed them: ${mins(COST.junk)}. ${RULES.popups}`, "cost");
        } else say(time, `The browser blocked a pop-up on ${siteName(site)}.`);
      }
    };

    // 8:00. The laptop, and what the extensions may see.
    at(8 * 60, (time) => {
      const added = EXT_IDS.filter((id) => on[id]);
      say(time, `${P} opens Fernway on the laptop. ${added.length ? `Extensions on: ${list(added.map(extName))}.` : "No extensions are added."}`);
      added.filter((id) => EXTENSIONS[id].wide).forEach((id) => {
        totals.exposed.push(`${extName(id)} could read everything in Fernway`);
        say(time, `${extName(id)} may read and change all ${P}'s data on all websites. It can read ${P}'s email, and everything else ${P} does in Fernway. ${RULES.ext}`, "bad");
      });
    });

    // 8:15. The accounts application.
    at(8 * 60 + 15, (time) => { if (openApp("accounts", time)) popup("accounts", time + 5); });

    // 9:00. The shared front-desk computer.
    at(9 * 60, (time) => {
      say(time, `${P} takes the front desk and signs in to email and the booking system on the shared computer.${setup.desk.private ? " The browser opens a private window." : ""}`);
      if (setup.desk.sync) say(time, `${P} is signed in to the browser there, so ${P}'s bookmarks are there.`, "ok");
      else { lose(COST.typeAddress); say(time, `There are no bookmarks of ${P}'s there. ${P} types the booking system's address: ${mins(COST.typeAddress)}.`, "cost"); }
      if (setup.desk.passwords) say(time, "The browser fills in the saved sign-ins.", "ok");
      else { lose(COST.typePasswords); say(time, `No sign-ins are saved there. ${P} types two passwords: ${mins(COST.typePasswords)}.`, "cost"); }
    });

    // A link in an email: whose site is it?
    const linkCall = (link, time) => {
      const who = link.who === "bank" ? "the office's bank" : "the supplier";
      const pick = ask({
        title: `${Run.clock(time)}. A link in an email`,
        text: `${P} forwards an email that says it is from ${who}, ${link.good}. It asks ${P} to sign in and check ${link.who === "bank" ? "a payment" : "this month's order"}. The link is ${link.url} . ${P} asks you: "Whose site is this?"`,
        table: null,
        options: link.options.map((o) => ({ id: o, label: `It belongs to ${o}` })),
        ideal: link.owner,
      });
      const said = pick === link.owner ? `You said ${pick}. That is right.` : `You said ${pick}. The host is ${link.host}, so the owner is ${link.owner}.`;
      if (pick === link.good) {
        if (link.real) say(time, `${said} ${P} opened the link and signed in. It was the ${link.who}'s own site.`, "ok");
        else {
          totals.exposed.push(`${P}'s password, typed into ${link.owner}`);
          say(time, `${said} ${P} opened the link and typed a password. The site belongs to ${link.owner}, not to the ${link.who}. ${RULES.url}`, "bad");
        }
        return;
      }
      lose(COST.checkLink);
      if (link.real) say(time, `${said} ${P} did not use the link and phoned ${who} to check: ${mins(COST.checkLink)}. It was the ${link.who}'s own site, ${link.good}. ${RULES.url}`, "bad");
      else say(time, `${said} ${P} did not use the link and phoned ${who} to check: ${mins(COST.checkLink)}. The ${link.who} had not sent it.`, "ok");
    };
    at(10 * 60 + 20, (time) => linkCall(scn.links[0], time));

    // 12:00. The next person at the front desk.
    at(12 * 60, (time) => {
      say(time, `${C} sits down at the front desk after ${P}.`);
      let safe = true;
      if (setup.desk.sync) {
        safe = false;
        totals.exposed.push(`${P}'s synced profile on the front desk`);
        say(time, `The browser there is still signed in as ${P}. ${C} can open ${P}'s bookmarks, history, and saved sign-ins. ${RULES.sync}`, "bad");
      }
      if (setup.desk.passwords) {
        safe = false;
        totals.exposed.push(`${P}'s saved sign-ins on the front desk`);
        say(time, `${C} opens the booking system, and the browser fills in ${P}'s saved sign-in. ${RULES.passwords}`, "bad");
      }
      if (!setup.desk.private) {
        safe = false;
        totals.exposed.push(`${P}'s open session on the front desk`);
        say(time, `${C} opens email and is still signed in as ${P}: the browser kept ${P}'s cookies. ${RULES.private}`, "bad");
      }
      if (safe) say(time, `${P}'s private window closed when ${P} left. ${C} finds nothing of ${P}'s.`, "ok");
    });

    // The news site, twice.
    const readNews = (time) => {
      say(time, `${P} reads the news site (${scn.hosts.news}) on the laptop.`);
      popup("news", time);
      if (on.sweeper || on.quiet) say(time, `${extName(on.quiet ? "quiet" : "sweeper")} hides the ads.`, "ok");
      else { lose(COST.ads); say(time, `Ads load and push the text down the page. ${P} loses their place twice: ${mins(COST.ads)}. ${RULES.ads}`, "cost"); }
    };
    at(12 * 60 + 30, readNews);

    // 13:30. The booking system, and the extension that blanks its calendar.
    at(13 * 60 + 30, (time) => {
      const browser = openApp("booking", time);
      if (!browser) return;
      popup("booking", time + 2);
      if (browser !== "fernway" || !on[scn.breaker]) return;
      const shown = EXT_IDS.filter((id) => on[id]);
      const pick = ask({
        title: `${Run.clock(time + 5)}. A phone call`,
        text: `${P} phones you: "The calendar on the booking page is blank. It was fine last week. ${C} can see it on the front-desk computer." You look at Fernway's extensions.`,
        table: { columns: ["Extension", "Status"], rows: shown.map((id) => [extName(id), "On"]) },
        options: [
          { id: "bisect", label: `Turn the extensions off one at a time, and reload after each (${mins(COST.bisect)})` },
          { id: "remove", label: `Remove every extension, and reload (${mins(COST.removeAll)})` },
          { id: "cache", label: `Clear the cache, and reload (${mins(COST.clearCache)})` },
          { id: "blocker", label: `Turn the pop-up blocker off, and reload (${mins(COST.blockerOff)})` },
        ],
        ideal: "bisect",
      });
      const t = time + 5;
      if (pick === "bisect") {
        lose(COST.bisect); on[scn.breaker] = false;
        say(t, `You turned the extensions off one at a time. When you turned off ${extName(scn.breaker)}, the calendar came back. It stays off today: ${mins(COST.bisect)}. ${RULES.disable}`, "cost");
      } else if (pick === "remove") {
        lose(COST.removeAll);
        say(t, `You removed every extension. The calendar came back, and ${list(shown.map(extName))} ${shown.length > 1 ? "are" : "is"} gone for the rest of the day: ${mins(COST.removeAll)}. ${RULES.disable}`, "cost");
        shown.forEach((id) => { on[id] = false; });
      } else {
        const what = pick === "cache" ? "cleared the cache" : "turned the pop-up blocker off, then on again";
        lose((pick === "cache" ? COST.clearCache : COST.blockerOff) + COST.byPhone);
        say(t, `You ${what}. The calendar was still blank. ${P} took the day's bookings by phone: ${mins((pick === "cache" ? COST.clearCache : COST.blockerOff) + COST.byPhone)}. Nothing on the site had changed. ${pick === "cache" ? RULES.cache : RULES.popups} ${RULES.disable}`, "bad");
      }
    });

    // 14:15. The supplier's link, then this month's order.
    at(14 * 60 + 15, (time) => linkCall(scn.links[1], time));
    at(14 * 60 + 30, (time) => {
      if (setup.laptop.passwords) say(time, `${P} opens the supplier's site. The browser fills in the saved sign-in.`, "ok");
      else {
        lose(COST.reset);
        say(time, `${P} opens the supplier's site and cannot remember the password. ${P} resets it by email: ${mins(COST.reset)}. ${RULES.passwords}`, "cost");
      }
      popup("supplier", time + 5);
    });

    // 15:00. A certificate warning.
    at(15 * 60, (time) => {
      const c = scn.cert;
      const warns = { expired: "The certificate has expired.", date: "The certificate has expired.", name: "The certificate is for a different name.", issuer: "The certificate's issuer is not known." };
      const pick = ask({
        title: `${Run.clock(time)}. A certificate warning`,
        text: `${P} opens the parcel company's site to book a pickup. ${P} phones you: "It says the connection is not private." You open the certificate.`,
        table: {
          columns: ["", ""],
          rows: [
            ["The warning says", warns[c.fault]],
            ["The address bar", c.host],
            ["Issued to", c.to],
            ["Issued by", c.by],
            ["Valid from", dateText(c.from)],
            ["Valid to", dateText(c.valid)],
            ["The laptop's date", dateText(c.laptop)],
          ],
        },
        options: [
          { id: "proceed", label: "Tell them to go on to the site anyway" },
          { id: "leave", label: `Leave the site, and phone the parcel company (${mins(COST.leaveSite)})` },
          { id: "date", label: `Set the laptop's date, then reload (${mins(COST.fixDate)})` },
        ],
        ideal: c.fault === "date" ? "date" : "leave",
      });
      const real = `Today is ${dateText(TODAY)}.`;
      if (pick === "proceed") {
        totals.exposed.push("going on past a certificate warning");
        say(time, `${P} went on past the warning and typed the office's address and card number. ${RULES.cert}`, "bad");
        if (c.fault === "date") {
          lose(COST.wrongDate);
          say(time, `Every secure site warned for the rest of the afternoon, until you noticed the laptop's date: ${mins(COST.wrongDate)}. ${real} ${RULES.date}`, "bad");
        }
      } else if (pick === "leave") {
        if (c.fault === "date") {
          lose(COST.wrongDate);
          say(time, `${P} left the site. Every secure site warned for the rest of the afternoon, until you noticed the laptop's date: ${mins(COST.wrongDate)}. ${real} ${RULES.date}`, "bad");
        } else {
          lose(COST.leaveSite);
          say(time, `${P} left the site and booked the pickup by phone, and told the parcel company about the warning: ${mins(COST.leaveSite)}.`, "ok");
        }
      } else if (c.fault === "date") {
        lose(COST.fixDate);
        say(time, `You set the laptop's date to ${dateText(TODAY)}. The site opened with no warning: ${mins(COST.fixDate)}. ${RULES.date}`, "ok");
      } else {
        lose(COST.fixDate + COST.leaveSite);
        say(time, `The laptop's date was already right, so the warning stayed. ${P} left the site and booked the pickup by phone: ${mins(COST.fixDate + COST.leaveSite)}. ${RULES.cert}`, "cost");
      }
    });

    at(15 * 60 + 45, readNews);

    // 17:30. The phone, on the way home.
    at(17 * 60 + 30, (time) => {
      if (!setup.laptop.sync) {
        lose(COST.phoneNoSync);
        say(time, `On the train, ${P} opens the browser on their phone to check tomorrow's bookings. No bookmarks and no saved sign-ins are there. ${P} searches for the booking system and types a password: ${mins(COST.phoneNoSync)}. ${RULES.sync}`, "cost");
      } else if (!setup.laptop.passwords) {
        lose(COST.phoneNoPasswords);
        say(time, `On the train, ${P} opens the browser on their phone. The bookmarks are there, but no saved sign-ins. ${P} types a password: ${mins(COST.phoneNoPasswords)}. ${RULES.passwords}`, "cost");
      } else say(time, `On the train, ${P} opens the browser on their phone. The bookmarks and saved sign-ins are there.`, "ok");
    });

    // 20:00. An evening of reading the month's reports in the accounts application.
    at(20 * 60, (time) => {
      const browser = working("accounts");
      say(time, `At home, ${P} reads the month's long reports in the accounts application, in ${BROWSERS[browser]} on the laptop.`);
      for (const need of scn.needs) {
        const n = NEEDS[need.id];
        const viaExtension = need.id === "listen" && on.reader && browser === "fernway";
        if (setup.access[n.setting] || viaExtension) { say(time, viaExtension && !setup.access[n.setting] ? "Read to Me reads the report aloud." : n.met, "ok"); continue; }
        totals.unmet.push(n.says);
        const why = need.id === "listen" && on.reader ? ` Read to Me is added to Fernway only, and the reports are open in ${BROWSERS[browser]}.` : "";
        say(time, `${P} ${n.noticed}${why} ${RULES.access}`, "bad");
        break;
      }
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

  function lineText(scn, app) {
    return scn.apps[app].line.map(([b, v]) => `${b === "corvo" ? "Corvo" : BROWSERS[b]} ${v} or later`).join("; ");
  }

  // ---- The judge ----

  const ideal = (pending) => pending.ideal;
  const finish = (scn, setup) => play(scn, setup, [], ideal).totals;
  // Compare two days: exposures first, then needs unmet, then minutes.
  const worse = (a, b) => a.exposed.length - b.exposed.length || a.unmet.length - b.unmet.length || a.minutes - b.minutes;
  const clean = (scn, totals) => totals.exposed.length === 0 && totals.unmet.length === 0 && totals.minutes <= scn.par;
  const stars = (scn, totals) => (totals.exposed.length === 0 ? 1 : 0) + (totals.unmet.length === 0 ? 1 : 0) + (totals.minutes <= scn.par ? 1 : 0);

  // The best day, by search. The devices, the pop-up list, and accessibility are fixed by
  // the rules (each choice there only helps or only harms); the extensions and the two
  // applications' browsers are tried in every way by playing the day.
  function best(scn) {
    const base = {
      laptop: { sync: true, passwords: true },
      desk: { sync: false, passwords: false, private: true },
      popups: { on: true, allow: Object.fromEntries(SITE_IDS.map((id) => [id, scn.needy.includes(id)])) },
      access: Object.fromEntries(Object.keys(ACCESS).map((id) => [id, scn.needs.some((n) => NEEDS[n.id].setting === id)])),
    };
    let setup = null, totals = null;
    for (let n = 0; n < 1 << EXT_IDS.length; n++) {
      const ext = Object.fromEntries(EXT_IDS.map((id, i) => [id, Boolean((n >> i) & 1)]));
      if (EXT_IDS.some((id) => ext[id] && EXTENSIONS[id].wide) && totals && totals.exposed.length === 0) continue;
      ["fernway", "tallow"].forEach((a) => ["fernway", "tallow"].forEach((b) => {
        const candidate = { ...base, ext, apps: { accounts: a, booking: b } };
        const result = finish(scn, candidate);
        if (!totals || worse(result, totals) < 0) { setup = candidate; totals = result; }
      }));
    }
    return { setup, totals };
  }

  function newScenario(code) {
    for (let attempt = 0; ; attempt++) {
      const scn = draft(code, attempt);
      scn.par = Infinity;
      const top = best(scn);
      if (top.totals.exposed.length || top.totals.unmet.length) continue;
      scn.bestMinutes = top.totals.minutes;
      scn.par = top.totals.minutes + COST.slack;
      return scn;
    }
  }

  function summary(scn, totals) {
    return [
      { label: "Exposures", value: totals.exposed.length ? `${totals.exposed.length}: ${totals.exposed.join("; ")}` : "none", ok: totals.exposed.length === 0 },
      { label: "Needs unmet", value: totals.unmet.length ? totals.unmet.map((n) => `"${n}"`).join("; ") : "none", ok: totals.unmet.length === 0 },
      { label: "Minutes lost", value: String(totals.minutes), ok: totals.minutes <= scn.par, note: `(a well-set-up day here: ${scn.par} or fewer)` },
    ];
  }

  const describeScore = (n) => (n === MAX_STARS ? "3 of 3 stars, a browser that just works" : `${n} of ${MAX_STARS} stars`);

  // ---- What the panels say, shared by brief() and renderSetup() ----

  const said = (scn) => scn.needs.filter((n) => n.said).map((n) => NEEDS[n.id].says);
  const setting = (scn) => [
    `Today is ${TODAY.day} ${dateText(TODAY)}. In the small office, you look after the computers. ${scn.person} asks: "Can you set up my browser so it just works?"`,
    `${scn.person} works on their own laptop, which only they use and which locks with their password. On some mornings ${scn.person} covers the shared front-desk computer, and ${scn.colleague} takes it over after them. On the way home ${scn.person} uses their phone.`,
    `${scn.person} uses the accounts application, the booking system, email, the supplier's site (${scn.hosts.supplier}), and the news site (${scn.hosts.news}). ${scn.person} says: "I never remember the supplier password. ${said(scn).join(" ")}"`,
    `A good day exposes nothing to anyone, meets ${scn.person}'s needs, and loses ${scn.par} minutes or fewer.`,
  ];
  const extCard = (scn, id) => `${EXTENSIONS[id].does} It may: ${EXTENSIONS[id].may.replace("NEWS", scn.hosts.news)}`;

  function brief(scn) {
    return [
      ...setting(scn),
      "", "SIGN-IN AND SAVED PASSWORDS (setup.laptop: sync, passwords; setup.desk: sync, passwords, private; each true or false).",
      "  sync: sign in to the browser on this device, so bookmarks, saved passwords, history, and settings copy between devices.",
      "  passwords: save sign-ins in this browser.",
      "  private: the front desk's browser opens a private window.",
      "", `POP-UP BLOCKER (setup.popups.on: true or false; setup.popups.allow: true for each site allowed to open pop-ups, by id: ${SITE_IDS.join(", ")}).`,
      "", "EXTENSIONS FOR FERNWAY ON THE LAPTOP (setup.ext: true to add, for each id). What each card says:",
      ...scn.shelf.map((id) => `  ${id}: ${EXTENSIONS[id].name}. ${extCard(scn, id)}`),
      "", `WHICH BROWSER OPENS EACH APPLICATION (setup.apps.accounts and setup.apps.booking: "fernway" or "tallow"). Installed on the laptop: Fernway ${scn.installed.fernway} (the usual browser) and Tallow ${scn.installed.tallow}. Extensions are added to Fernway only; the other settings apply to both.`,
      ...APPS.map((id) => `  ${id}: ${SITES[id].name}. Supported browsers: ${lineText(scn, id)}.`),
      "", `ACCESSIBILITY AND APPEARANCE (setup.access: true or false for each id): ${Object.entries(ACCESS).map(([id, t]) => `${id} (${t})`).join(", ")}.`,
    ].join("\n");
  }

  // ---- DOM: the setting and the setup panels ----

  function renderIntro(scn, box) {
    const el = Play.element;
    const [first, ...rest] = setting(scn);
    box.append(
      el("p", { text: `${first} Set it up, then run ${scn.person}'s day. You will be phoned when something goes wrong.` }),
      ...rest.map((t) => el("p", { class: "run-facts", text: t })),
      el("p", { class: "run-facts", text: "The settings below are as the last helper left them." }),
    );
  }

  function renderSetup(scn, setup, box, changed) {
    const w = Run.widgets(changed);
    const el = w.el;
    const P = scn.person;

    // Which pop-up list is in force: shown only while the blocker is on.
    const allowBox = el("div");
    const drawAllow = () => {
      allowBox.hidden = !setup.popups.on;
    };
    allowBox.append(
      w.note("Sites allowed to open pop-ups:"),
      w.ticks(SITE_IDS.map((id) => ({ id, label: SITE_LABELS[id](scn) })), setup.popups.allow),
    );
    drawAllow();

    box.append(
      w.panel("Sign-in and saved passwords", "synchronization, passwords, private browsing", [
        w.note(`Synchronization: sign in to the browser on a device, and bookmarks, saved passwords, history, and settings copy to ${P}'s other devices, the phone included.`),
        el("p", { class: "setup-device", text: `${P}'s laptop (only ${P} uses it)` }),
        w.ticks([{ id: "sync", label: "Sign in to the browser (synchronize)" }, { id: "passwords", label: "Save sign-ins in this browser" }], setup.laptop),
        el("p", { class: "setup-device", text: `The shared front-desk computer (${scn.colleague} uses it after ${P})` }),
        w.ticks([{ id: "sync", label: "Sign in to the browser (synchronize)" }, { id: "passwords", label: "Save sign-ins in this browser" }, { id: "private", label: "Open a private window" }], setup.desk)]),
      w.panel("Pop-up blocker", "pop-up blockers", [
        w.choice([[true, "On"], [false, "Off"]], () => setup.popups.on, (v) => { setup.popups.on = v; drawAllow(); }, "Pop-up blocker"),
        allowBox]),
      w.panel("Extensions for Fernway on the laptop", "add-ons and extensions", [
        w.note("Read each card: what the extension does, and what it may access."),
        w.rows(scn.shelf.map((id) => ({
          text: [EXTENSIONS[id].name, extCard(scn, id)],
          control: w.choice([[false, "Not added"], [true, "Added"]], () => setup.ext[id], (v) => { setup.ext[id] = v; }, EXTENSIONS[id].name),
        })))]),
      w.panel("Which browser opens each application", "compatible browser", [
        w.note(`Installed on the laptop: Fernway ${scn.installed.fernway} (the usual browser) and Tallow ${scn.installed.tallow}. Extensions are added to Fernway only. The other settings apply to both.`),
        w.rows(APPS.map((id) => ({
          text: [SITES[id].short === "Accounts" ? "The accounts application." : "The booking system.", `Supported browsers: ${lineText(scn, id)}.`],
          control: w.choice([["fernway", `Fernway ${scn.installed.fernway}`], ["tallow", `Tallow ${scn.installed.tallow}`]], () => setup.apps[id], (v) => { setup.apps[id] = v; }, `Browser for ${SITES[id].name}`),
        })))]),
      w.panel("Accessibility and appearance", "accessibility, appearance", [
        w.note("These apply in both browsers on the laptop."),
        w.ticks(Object.entries(ACCESS).map(([id, label]) => ({ id, label })), setup.access)]),
    );
  }

  const game = {
    KIND, title: "Set Up Their Browser", MAX_STARS, runLabel: "Run the day",
    endNote: "One star each for: nothing exposed, every need met, and minutes lost kept within the target. The person and their day stay the same until you start a new game, so read the log and change the setup.",
    newScenario, firstSetup, play, stars, summary, describeScore, brief, renderIntro, renderSetup,
  };

  const api = { ...game, COST, RULES, EXTENSIONS, EXT_IDS, NEEDS, ACCESS, SITE_IDS, TODAY, draft, supports, best, clean, ideal, worse, finish, ownerOf };
  if (inNode) { module.exports = api; return; }

  const boot = () => document.querySelectorAll("div.game[data-kind='setup']").forEach((box) => Run.mount(box, game));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
