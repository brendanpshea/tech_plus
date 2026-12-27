// Lecture 8's practice problems (theme/games/practice.js, "path" and "perms"). The answer is
// worked out again here from what the student sees: the drawn tree, the path, the list.
const test = require("node:test");
const assert = require("node:assert/strict");
const Play = require("../theme/games/play.js");
const P = require("../theme/games/practice.js");

const make = (type) => Array.from({ length: 800 }, (_, i) => P.makeProblem(type, Play.seedToCode(i * 977 + 3), i % 3));
const paths = make("path");
const perms = make("perms");

const ok = (p, text) => assert.equal(P.grade(p, text).ok, true, `${p.text} ${p.path || ""}: ${text}`);
// Wrong, recognised, and the note matches; returns the note.
const noted = (p, text, pattern) => {
  const graded = P.grade(p, text);
  assert.equal(graded.ok, false, `${p.text} ${p.path || ""}: ${text}`);
  assert.match(graded.note, pattern, `${p.text} ${p.path || ""}: ${text}`);
  return graded.note;
};
const cap = (s) => s.toUpperCase();

function checkValues(p) {
  const values = p.mistakes.map(([v]) => v);
  assert.equal(new Set(values).size, values.length, `${p.text}: repeated mistake`);
  assert.ok(!values.includes(p.answer), p.text);
}

// Walks the tree to the file the question names.
function route(node, name, above = []) {
  const here = [...above, node.name];
  if (!node.folder) return node.name === name ? [here] : [];
  return node.children.flatMap((child) => route(child, name, here));
}

test("path: both forms and both systems are drawn", () => {
  const kinds = new Set(paths.map((p) => `${p.os} ${p.tree ? "tree" : "folder"}`));
  assert.equal(kinds.size, 4);
  assert.ok(new Set(paths.map((p) => p.text + p.path + JSON.stringify(p.tree))).size > 500);
});

test("path from a tree: the answer, harmless typing, and each named mistake", () => {
  paths.filter((p) => p.tree).forEach((p) => {
    const file = p.text.match(/the file (\S+)\.$/)[1];
    const found = route(p.tree, file);
    assert.equal(found.length, 1, p.text);
    const parts = found[0].slice(1, -1);
    assert.ok(found[0].length - 1 >= 3 && found[0].length - 1 <= 5, p.text);
    const win = p.os === "Windows";
    const sep = win ? "\\" : "/";
    const other = win ? "/" : "\\";
    const start = win ? "C:" : "";
    const join = (list) => [start, ...list].join(sep);
    const full = join([...parts, file]);
    assert.equal(p.answer, win ? full.toLowerCase() : full);
    checkValues(p);

    [full, `  ${full} `, `"${full}"`, full.split(sep).join(` ${sep} `)].forEach((t) => ok(p, t));
    if (win) { ok(p, cap(full)); ok(p, full.toLowerCase()); } else noted(p, cap(full), /capital/);
    assert.equal(P.grade(p, full + sep).ok, false);
    assert.equal(P.grade(p, full.replace(sep + file, file)).ok, false);
    assert.equal(P.grade(p, "").value, null);

    const folder = parts[parts.length - 1];
    const sibling = found[0].length && (function find(node) {
      const names = node.children.map((c) => c.name);
      if (names.includes(folder)) return names.find((n) => n !== folder && n.startsWith(folder.slice(0, 4)));
      return node.children.map(find).find(Boolean);
    })(p.tree);
    assert.ok(sibling, p.text);

    noted(p, [...parts, file].join(sep), /start is missing/);
    if (win) noted(p, sep + [...parts, file].join(sep), /start is missing/);
    noted(p, full.split(sep).join(other), /slashes/);
    noted(p, full.replace(sep, other), /slashes/); // one wrong separator is still wrong
    noted(p, join(parts), /stops at the folder/);
    noted(p, join(parts) + sep, /stops at the folder/);
    noted(p, join([...parts, file.split(".")[0]]), /extension is missing/);
    noted(p, join([...parts.slice(0, -1), sibling, file]), /similar name/);
  });
});

test("path to folder: the folder's name or its path, and each named mistake", () => {
  paths.filter((p) => !p.tree).forEach((p) => {
    const win = p.os === "Windows";
    const sep = win ? "\\" : "/";
    const parts = p.path.split(sep);
    const file = parts[parts.length - 1];
    const folder = parts[parts.length - 2];
    assert.equal(parts[0], win ? "C:" : "");
    assert.equal(p.answer, win ? folder.toLowerCase() : folder);
    checkValues(p);

    const folderPath = parts.slice(0, -1).join(sep);
    [folder, ` ${folder} `, folder + sep, folderPath, folderPath + sep].forEach((t) => ok(p, t));
    if (win) ok(p, cap(folder)); else noted(p, cap(folder), /capital/);

    noted(p, file, /file's name/);
    noted(p, p.path, /whole path/);
    noted(p, file.split(".")[0], /part of the file's name/);
    noted(p, parts[parts.length - 3], /one step too high/);
    noted(p, parts.slice(0, -2).join(sep), /one step too high/);
    noted(p, parts[1], /first folder/);
    noted(p, folderPath.split(sep).join(win ? "/" : "\\"), /slashes/);
  });
});

// The lecture's method, from the drawn list and groups.
function solve(p) {
  const entries = (person) => p.table.filter((e) => (e.group
    ? p.groupList.find((g) => g.name === e.who).members.includes(person) : e.who === person));
  const denied = p.people.filter((x) => entries(x).some((e) => e.write === "deny"));
  return {
    change: p.people.filter((x) => entries(x).some((e) => e.write === "yes") && !denied.includes(x)),
    direct: p.people.filter((x) => p.table.some((e) => !e.group && e.who === x && e.write === "yes")),
    read: p.people.filter((x) => entries(x).some((e) => e.read)),
    noDeny: p.people.filter((x) => entries(x).some((e) => e.write === "yes")),
    denied,
  };
}
const key = (names) => names.map((n) => n.toLowerCase()).sort().join();

test("perms: the answer, any order and spacing, and each named mistake", () => {
  let hard = 0;
  perms.forEach((p) => {
    const s = solve(p);
    assert.ok(p.table.length >= 3 && p.table.length <= 4, p.text);
    assert.ok(s.change.length >= 2 && s.change.length <= 3, p.text);
    assert.equal(p.answer, key(s.change));
    assert.match(p.text, /Windows.*who may change/);
    checkValues(p);

    const back = s.change.slice().reverse();
    [s.change.join(", "), back.join(","), back.join(" and "), back.join(" & ").toLowerCase(),
      s.change.join("  "), s.change.join("; ") + ".", [...back, back[0]].join(", "),
      `${back.slice(1).join(", ")}, and ${back[0]}`.toUpperCase()].forEach((t) => ok(p, t));

    noted(p, s.direct.join(", "), /own entry/);
    noted(p, s.read.join(", "), /may read/);
    if (s.denied.length) {
      hard += 1;
      assert.equal(s.denied.length, 1);
      noted(p, s.noDeny.join(", "), /deny wins/);
    } else {
      assert.ok(!p.mistakes.some(([, note]) => /deny/.test(note)), p.text);
    }
    noted(p, p.groups.join(" and "), /not of groups/);
    assert.equal(P.grade(p, "Zed").value, null); // not a name here: asked again
    assert.equal(P.grade(p, `${s.change.join(", ")}, Zed`).value, null);
    assert.equal(P.grade(p, "  ").value, null);
    const missing = P.grade(p, s.change[0]);
    assert.equal(missing.ok, false);
  });
  assert.ok(hard > 200 && hard < 600, String(hard));
});
