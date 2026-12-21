// What the standard checks (tests/run-kit.js) need to know about Set Up Their Browser:
// the shortcuts that must not give a full score. Used by tests/game-setup.test.js and by
// `node tools/measure_run.js setup`.
const S = require("../theme/games/setup.js");

const all = (ids, f) => Object.fromEntries(ids.map((id) => [id, typeof f === "function" ? f(id) : f]));
const exts = (f) => (scn, s) => ({ ...s, ext: all(S.EXT_IDS, f) });
const devices = (laptop, desk) => (scn, s) => ({ ...s, laptop: { ...laptop }, desk: { ...desk } });
const allow = (f) => (scn, s) => ({ ...s, popups: { on: true, allow: all(S.SITE_IDS, (id) => f(id, scn)) } });
// The setup a calendar call is asked on: the best one, with the extension that breaks the
// calendar added and the booking system in Fernway when Fernway supports it.
const withBreaker = (scn, s) => ({ ...s, ext: { ...s.ext, [scn.breaker]: true },
  apps: { ...s.apps, booking: S.supports(scn, "booking", "fernway") ? "fernway" : s.apps.booking } });
const isLink = (p) => p.title.endsWith("A link in an email");
const isCert = (p) => p.title.endsWith("A certificate warning");
const isCall = (p) => p.title.endsWith("A phone call");
const linkOf = (p) => p.text.match(/The link is https:\/\/([^/ ]+)/)[1];

module.exports = {
  codes: 120,
  questions: [3, 4],
  firstStars: 0,
  all, withBreaker,
  setups: (scn, best) => [withBreaker(scn, best.setup), S.firstSetup(scn)],
  randomSetup: (scn, r) => ({
    laptop: { sync: r.chance(0.5), passwords: r.chance(0.5) },
    desk: { sync: r.chance(0.5), passwords: r.chance(0.5), private: r.chance(0.5) },
    popups: { on: r.chance(0.5), allow: all(S.SITE_IDS, () => r.chance(0.5)) },
    ext: all(S.EXT_IDS, () => r.chance(0.5)),
    apps: { accounts: r.pick(["fernway", "tallow"]), booking: r.pick(["fernway", "tallow"]) },
    access: all(Object.keys(S.ACCESS), () => r.chance(0.5)),
  }),
  never: {
    "every application in Fernway": (scn, s) => ({ ...s, apps: { accounts: "fernway", booking: "fernway" } }),
    "both devices with everything on": devices({ sync: true, passwords: true }, { sync: true, passwords: true, private: false }),
    "both devices with everything off": devices({ sync: false, passwords: false }, { sync: false, passwords: false, private: true }),
    "a private window, but signed in at the front desk": (scn, s) => ({ ...s, desk: { sync: true, passwords: false, private: true } }),
    "turn the pop-up blocker off": (scn, s) => ({ ...s, popups: { ...s.popups, on: false } }),
    "block every pop-up": allow(() => false),
    "allow pop-ups on every site": allow(() => true),
    "add every extension": exts(true),
    "add no extension": exts(false),
    "add every extension that hides ads": exts((id) => Boolean(S.EXTENSIONS[id].ads)),
    "no accessibility setting": (scn, s) => ({ ...s, access: all(Object.keys(S.ACCESS), false) }),
  },
  seldom: {
    "allow pop-ups on every site but the news site": [allow((id) => id !== "news"), 0.55],
    "every application in Tallow": [(scn, s) => ({ ...s, apps: { accounts: "tallow", booking: "tallow" } }), 0.4],
    "meet only the needs the person says": [(scn, s) => ({ ...s, access: all(Object.keys(S.ACCESS), (id) => scn.needs.some((n) => n.said && S.NEEDS[n.id].setting === id)), ext: { ...s.ext, reader: false } }), 0.1],
  },
  answers: {
    "a link always belongs to the name it says": [(p) => (isLink(p) ? p.options.find((o) => /^[a-z-]+\.example$/.test(o.id)).id : p.ideal), 0.3],
    "read the host from the left": [(p) => (isLink(p) ? p.options.find((o) => o.id === linkOf(p).split(".").slice(0, 2).join(".")).id : p.ideal), 0.1],
    "never trust a link": [(p) => (isLink(p) ? p.options.find((o) => !/^[a-z-]+\.example$/.test(o.id)).id : p.ideal), 0.3],
    "always go on past a warning": [(p) => (isCert(p) ? "proceed" : p.ideal), 0],
    "always leave at a warning": [(p) => (isCert(p) ? "leave" : p.ideal), 0.5],
    "always set the date at a warning": [(p) => (isCert(p) ? "date" : p.ideal), 0.65],
    "remove every extension": [(p) => (isCall(p) ? "remove" : p.ideal), 0.6, withBreaker],
    "clear the cache": [(p) => (isCall(p) ? "cache" : p.ideal), 0.6, withBreaker],
  },
};
