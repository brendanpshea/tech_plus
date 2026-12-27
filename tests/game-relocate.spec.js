// What the standard checks (tests/run-kit.js) need to know about Move the Office to the
// Cloud, or Not: the plans and answers that must not give a full score. Used by
// tests/game-relocate.test.js and by `node tools/measure_run.js relocate`.
const R = require("../theme/games/relocate.js");

const plan = (files, email, accounts, web, host, copy) => ({ files, email, accounts, web, host, copy });
const set = (part) => (scn, s) => ({ ...s, ...part });
const at = (word, id) => (p) => (p.options.some((o) => o.id === word) ? id : p.ideal);
const managedAccounts = (scn, s) => ({ ...s, accounts: "iaas" });
// Something kept on premises: the best plan's, or the shared files on the large NAS.
const somethingKept = (s) => (R.onPrem(s, "files") || R.onPrem(s, "email") || R.onPrem(s, "accounts") ? s : { ...s, files: "nasL" });
const isClient = (p) => p.options.some((o) => o.id === "here-here");

// The option a careless reader would call cheapest: the smallest number in its cost.
const firstNumber = (text) => Number((text.match(/\$([\d,]+)/) || [0, "0"])[1].replace(/,/g, ""));
const cheapest = (scn, key) => R.options(scn)[key].filter((x) => x.id !== "server" && x.id !== "guest")
  .reduce((a, b) => (firstNumber(b.cost) < firstNumber(a.cost) ? b : a)).id;

module.exports = {
  codes: 120,
  questions: [2, 3],
  firstStars: 1,
  plan,
  setups: (scn, best) => [plan("cloud", "saas", "iaas", "paas", "none", false), plan("server", "guest", "guest", "iaas", "large", true)],
  randomSetup: (scn, r) => plan(r.pick(["nasS", "nasL", "server", "cloud"]), r.pick(["guest", "iaas", "saas"]), r.pick(["guest", "iaas"]),
    r.pick(["iaas", "paas"]), r.pick(["none", "small", "medium", "large"]), r.chance(0.5)),
  never: {
    "every job that can be a guest, on the small host": (scn, s) => ({ ...s, files: "server", email: "guest", accounts: "guest", host: "small" }),
    "every job that can be a guest, on the middle host": (scn, s) => ({ ...s, files: "server", email: "guest", accounts: "guest", host: "medium" }),
    "a guest, but no host": (scn, s) => ({ ...s, files: "server", host: "none" }),
    // One copy is not a backup: data kept on premises with no second copy is work at risk
    // in every year, whether or not a drive fails.
    "never a second copy, with data on premises": (scn, s) => ({ ...somethingKept(s), copy: false }),
  },
  seldom: {
    // Right in the years with no day without the internet and no promise to keep records
    // in the building: about 7 codes in 100, now that hours on servers count.
    "everything in the cloud (SaaS and PaaS)": [() => plan("cloud", "saas", "iaas", "paas", "none", false), 0.1],
    "everything as a guest on the large host, with a second copy": [(scn, s) => ({ ...s, files: "server", email: "guest", accounts: "guest", host: "large", copy: true }), 0.1],
    "everything as a guest on the large host, no second copy": [(scn, s) => ({ ...s, files: "server", email: "guest", accounts: "guest", host: "large", copy: false }), 0.1],
    "the cheapest-looking option for each job": [(scn) => plan(scn.prices.nasS.price <= 12 * scn.prices.cloudPer100 * scn.files / 100 ? "nasS" : "cloud",
      cheapest(scn, "email"), cheapest(scn, "accounts"), cheapest(scn, "web"), "none", false), 0.1],
    "the slide 27 examples: email SaaS, website PaaS, accounts IaaS": [set({ email: "saas", web: "paas", accounts: "iaas" }), 0.1],
    "half and half by list order": [(scn) => plan("server", "guest", "saas", "paas", "large", true), 0.1],
    "always the small NAS": [set({ files: "nasS" }), 0.1],
    // A second copy is right whenever anything is kept on premises, which is most years;
    // it is money for nothing when everything is in the cloud.
    "always a second copy": [set({ copy: true }), 0.97],
  },
  answers: {
    "always leave the website the size it is": [at("week", "leave")],
    "always make the website larger to December": [at("week", "year")],
    "always say both are in the building": [(p) => (isClient(p) ? "here-here" : p.ideal), 0.1],
    "always say both are in the data center": [(p) => (isClient(p) ? "dc-dc" : p.ideal), 0.15],
    // Played on a plan that runs the program on IaaS, where the office manages it.
    "always move to the new version at once": [at("quiet", "now"), 0.1, managedAccounts],
    "always stay on the old version": [at("quiet", "stay"), 0.1, managedAccounts],
  },
};
