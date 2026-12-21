// Checks Build It for the Client (theme/games/build.js): every client can be served, the
// client never names a part, what a build must have comes from the need alone, a failed
// build names the rule it broke, and no simple shortcut wins.
// Run: node --test tests/game-build.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const B = require("../theme/games/build.js");

const codes = Array.from({ length: 500 }, (_, i) => Play.seedToCode(i * 977 + 3));
const games = codes.map((code) => B.makeClients(code));
const clients = games.flat();
const share = (list, f) => list.filter(f).length / list.length;

// Every build a student could hand over (spare copies: none, one short, enough, one over).
function allBuilds(client) {
  const need = B.requirements(client.need).copies;
  const counts = [...new Set([0, Math.max(0, need - 1), need, need + 1])];
  const out = [];
  Object.keys(B.FAMILIES).forEach((cpu) => B.RAM.forEach(({ gb: ram }) => B.STORAGE.forEach(({ id: storage }) =>
    [false, true].forEach((card) => counts.forEach((copies) => out.push({ cpu, ram, storage, card, copies }))))));
  return out;
}

// The rules again, written here from the lecture and not from the game's code.
function meets(client, build) {
  const n = client.need;
  const drive = B.STORAGE.find((s) => s.id === build.storage);
  return build.ram >= n.openGb &&                                  // more RAM, more open at once
    drive.gb >= n.filesGb &&                                       // storage keeps everything
    (!(n.moves || n.quiet || n.quick) || drive.kind === "ssd") &&  // SSD: tougher, quieter, faster
    (n.work === "office" || build.card) &&                         // frames and AI math: a GPU's job
    (!n.battery || build.cpu === "arm") && (!n.legacy || build.cpu === "x86") &&
    (!n.backup || build.copies * client.shelf.medium.gb >= n.filesGb) && // round up
    B.cost(client.shelf, build) <= client.budget;
}

test("a code always gives the same three clients, and codes differ", () => {
  assert.deepEqual(B.makeClients("K7QF"), B.makeClients("k7qf"));
  assert.ok(new Set(games.map((g) => g.map((c) => c.speech.join(" ")).join("|"))).size === games.length);
  games.forEach((g) => {
    assert.equal(g.length, B.CLIENTS);
    assert.equal(new Set(g.map((c) => c.cast)).size, B.CLIENTS, "three different people");
    g.forEach((c) => assert.ok(["owner", "office-worker", "student", "steward", "technician"].includes(c.cast)));
  });
});

test("every client can be served: the build each was made from passes with full stars", () => {
  clients.forEach((c) => {
    const j = B.judge(c, c.target);
    assert.ok(j.pass && !j.over, c.speech.join(" "));
    assert.equal(j.stars, B.STARS_EACH);
    assert.ok(meets(c, c.target));
    assert.ok(j.left >= 0 && j.left <= 80, `left ${j.left}`);
  });
});

test("the game's judgment agrees with the lecture's rules for every build on the shelf", () => {
  let several = 0;
  clients.slice(0, 150).forEach((c) => {
    const builds = allBuilds(c).map((b) => ({ b, j: B.judge(c, b) }));
    const passing = builds.filter((x) => x.j.pass);
    builds.forEach(({ b, j }) => assert.equal(j.pass, meets(c, b), JSON.stringify([c.need, b])));
    assert.ok(passing.length >= 1);
    if (passing.length > 1) several += 1;
    // Ranked by score: the cheapest passing build, and only a build that cheap, gets full stars.
    const least = Math.min(...passing.map((x) => x.j.cost));
    assert.equal(B.cost(c.shelf, c.target), least);
    passing.forEach(({ j }) => {
      assert.equal(j.stars, j.cost === least ? 3 : 2);
      assert.equal(j.lines.some((l) => l.verdict === "extra"), j.stars === 2, JSON.stringify(j.lines));
    });
    builds.filter((x) => !x.j.pass).forEach((x) => assert.equal(x.j.stars, 0));
  });
  assert.ok(several > 75, `only ${several} of 150 clients have more than one passing build`);
});

test("the client never names a part", () => {
  const parts = /\b(ram|memory|ssd|hdd|solid|hard drive|drive|disc|disk|storage|gpu|graphics|card|arm|x86|processor|cpu|core|blu-ray|flash|nvme|sata)\b/i;
  clients.forEach((c) => c.speech.forEach((line) => assert.ok(!parts.test(line), line)));
  // ...and no line of the client's words is an em dash or a wall of text.
  clients.forEach((c) => {
    const text = c.speech.join(" ");
    assert.ok(!text.includes("—") && text.length <= 560, `${text.length}: ${text}`);
    assert.ok(/^I have \$[\d,]+ to spend\.$/.test(c.speech.at(-1)));
  });
});

test("what a build must have is worked out from the need, with room on both sides", () => {
  clients.forEach((c) => {
    const req = B.requirements(c.need);
    const n = c.need;
    assert.equal(req.ramGb, n.openGb);
    assert.equal(req.storageGb, n.filesGb);
    assert.equal(Boolean(req.ssd), n.moves || n.quiet || n.quick);
    assert.equal(Boolean(req.card), n.work !== "office");
    assert.equal(req.family, n.battery ? "arm" : n.legacy ? "x86" : null);
    assert.equal(req.copies, n.backup ? Math.ceil(n.filesGb / c.shelf.medium.gb) : 0);
    // The right size has at least 20% to spare, and the next size down is at least 20% short.
    const ram = c.target.ram;
    const below = B.RAM.map((x) => x.gb).filter((gb) => gb < ram).pop() || 0;
    assert.ok(n.openGb <= ram * 0.8 + 1e-9 && n.openGb >= below * 1.2, `${n.openGb} GB open, ${ram} GB`);
    const drive = B.STORAGE.find((s) => s.id === c.target.storage);
    assert.ok(n.filesGb <= drive.gb * 0.8 + 1e-9, `${n.filesGb} on ${drive.label}`);
    B.STORAGE.filter((s) => s.gb < n.filesGb).forEach((s) => assert.ok(s.gb * 1.2 <= n.filesGb, `${n.filesGb} against ${s.label}`));
    if (n.backup) {
      const q = n.filesGb / c.shelf.medium.gb;
      const part = q - Math.floor(q);
      assert.ok(req.copies >= 2 && req.copies <= 40 && (part === 0 || (part >= 0.1 && part <= 0.8)), `${q}`);
    }
  });
});

test("the shelf follows the lecture: a hard drive is cheaper per gigabyte, more costs more", () => {
  clients.forEach(({ shelf }) => {
    const per = (kind) => B.STORAGE.filter((s) => s.kind === kind).map((s) => shelf.storage[s.id] / s.gb);
    assert.ok(Math.max(...per("hdd")) < Math.min(...per("ssd")));
    const rams = B.RAM.map((x) => shelf.ram[x.gb]);
    assert.deepEqual([...rams].sort((a, b) => a - b), rams);
    [...Object.values(shelf.cpu), ...rams, ...Object.values(shelf.storage), shelf.card].forEach((p) => assert.equal(p % 5, 0));
    assert.ok(Number.isInteger(shelf.medium.price));
  });
});

test("a build that fails names the stated rule it broke", () => {
  const seen = new Set();
  clients.forEach((c) => {
    const req = B.requirements(c.need);
    const breakIt = (change, rule) => {
      const j = B.judge(c, { ...c.target, ...change });
      assert.equal(j.pass, false);
      assert.ok(j.broken.includes(rule), `${rule}: ${JSON.stringify(j.lines)}`);
      const line = j.lines.find((l) => l.rule === rule);
      assert.ok(B.RULES[rule] && line.text.length > 20);
      seen.add(rule);
    };
    if (c.target.ram > 8) breakIt({ ram: 8 }, "ram");
    if (req.storageGb > 500) breakIt({ storage: "ssd05" }, "storage");
    if (req.ssd) breakIt({ storage: "hdd4" }, req.ssd);
    if (req.card) breakIt({ card: false }, req.card);
    if (req.family) breakIt({ cpu: req.family === "arm" ? "x86" : "arm" }, req.family === "arm" ? "battery" : "legacy");
    if (req.copies) { breakIt({ copies: req.copies - 1 }, "copies"); breakIt({ copies: 0 }, "copies"); }
    // Every broken line is a stated rule, or the money.
    const worst = B.judge(c, { cpu: req.family === "arm" ? "x86" : "arm", ram: 8, storage: "ssd05", card: true, copies: 99 });
    worst.lines.filter((l) => l.verdict === "broken").forEach((l) => assert.ok(l.part === "Budget" || B.RULES[l.rule], l.part));
    const over = B.judge(c, { ...c.target, copies: 99 });
    assert.ok(over.over && over.broken.includes("budget") && over.stars === 0);
  });
  assert.deepEqual([...seen].sort(), Object.keys(B.RULES).sort());
});

test("no simple shortcut wins", () => {
  const pick = (prices, f) => Object.keys(prices).reduce((a, b) => (f(prices[b], prices[a]) ? b : a));
  const dear = (c) => ({ cpu: pick(c.shelf.cpu, (x, y) => x > y), ram: 64, storage: pick(c.shelf.storage, (x, y) => x > y), card: true, copies: c.target.copies });
  const cheap = (c) => ({ cpu: pick(c.shelf.cpu, (x, y) => x < y), ram: 8, storage: pick(c.shelf.storage, (x, y) => x < y), card: false, copies: 0 });
  // The most expensive and the cheapest of everything never pass, not once.
  clients.forEach((c) => {
    assert.equal(B.judge(c, dear(c)).pass, false);
    assert.equal(B.judge(c, cheap(c)).pass, false);
  });
  // One habit at a time, with every other row chosen perfectly.
  const ssdFor = (c) => (B.STORAGE.find((s) => s.kind === "ssd" && s.gb >= c.need.filesGb) || { id: "ssd2" }).id;
  const habits = {
    "always the most RAM": (c) => ({ ...c.target, ram: 64 }),
    "always the least RAM": (c) => ({ ...c.target, ram: 8 }),
    "always an SSD": (c) => ({ ...c.target, storage: ssdFor(c) }),
    "always the biggest hard drive": (c) => ({ ...c.target, storage: "hdd4" }),
    "always its own card": (c) => ({ ...c.target, card: true }),
    "never a card": (c) => ({ ...c.target, card: false }),
    "always ARM": (c) => ({ ...c.target, cpu: "arm" }),
    "always x86": (c) => ({ ...c.target, cpu: "x86" }),
    "never a spare copy": (c) => ({ ...c.target, copies: 0 }),
  };
  Object.entries(habits).forEach(([name, habit]) => {
    const stars = games.map((g) => g.reduce((sum, c) => sum + B.judge(c, habit(c)).stars, 0));
    const perfect = share(stars, (s) => s === B.MAX_STARS);
    const mean = stars.reduce((a, b) => a + b, 0) / stars.length;
    assert.ok(perfect < 0.35, `${name}: a perfect game ${Math.round(perfect * 100)}% of the time`);
    assert.ok(mean < 7.5, `${name}: ${mean.toFixed(2)} stars a game`);
  });
});

test("the needs are balanced, so no answer is the usual one", () => {
  const near = (f, lo, hi, what) => { const s = share(clients, f); assert.ok(s >= lo && s <= hi, `${what}: ${s.toFixed(2)}`); };
  near((c) => B.requirements(c.need).ssd, 0.35, 0.65, "needs an SSD");
  near((c) => B.requirements(c.need).card, 0.35, 0.75, "needs its own card");
  B.RAM.forEach(({ gb }) => near((c) => c.target.ram === gb, 0.1, 0.45, `${gb} GB of RAM`));
  B.STORAGE.forEach((s) => near((c) => c.target.storage === s.id, 0.05, 0.4, s.label));
  ["frames", "ai", "office"].forEach((w) => assert.ok(clients.some((c) => c.need.work === w)));
  ["moves", "quiet", "quick", "battery", "legacy", "backup"].forEach((k) => near((c) => c.need[k], 0.08, 0.6, k));
  // The first client is the gentle one; the later ones add the processor family and the copy.
  games.forEach(([first]) => assert.ok(!first.need.battery && !first.need.legacy && !first.need.backup));
  B.MEDIA.forEach((m) => assert.ok(clients.some((c) => c.need.backup && c.shelf.medium.label === m.label), m.label));
});

test("a game is three hand-overs, one each, and ends with a real completion code", () => {
  let game = B.newGame("K7QF");
  assert.equal(B.handOver(game, { cpu: "arm" }), game, "an unfinished build is not judged");
  assert.equal(B.advance(game), game, "no moving on before handing over");
  for (let i = 0; i < B.CLIENTS; i += 1) {
    game = B.handOver(game, game.clients[game.index].target);
    assert.equal(game.judged.stars, 3);
    assert.equal(B.handOver(game, { ...game.clients[game.index].target, ram: 8 }), game, "one try only");
    game = B.advance(game);
  }
  assert.ok(game.over);
  assert.equal(B.score(game), B.MAX_STARS);
  const done = Play.completionCode(B.KIND, game.code, B.score(game));
  assert.deepEqual(Play.readCompletion(B.KIND, done), { code: "K7QF", score: 9 });
  assert.equal(B.describeScore(9), "9 of 9 stars");

  let poor = B.newGame("K7QF");
  poor = B.handOver(poor, { cpu: "arm", ram: 8, storage: "hdd1", card: false, copies: 0 });
  assert.equal(poor.judged.stars, 0);
  assert.equal(B.score(B.advance(poor)), 0);
});

test("a client's lines never contradict the judge: battery isn't travel, and old programs can't be translated", () => {
  B.LINES.battery.forEach((line) => assert.doesNotMatch(line, /train|cafe|travel|away|bag/i));
  B.LINES.legacy.forEach((line) => assert.match(line(2008), /translator/));
});
