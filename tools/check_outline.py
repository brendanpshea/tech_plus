"""Check the course outline against the CompTIA Tech+ (FC0-U71) objectives.

Reads curriculum/objectives.yml, acronyms.yml, relations.yml and outline.yml,
prints any problems, and writes a readable report to reports/coverage.md.

    python tools/check_outline.py

It checks that:
  - every reference names a real objective item
  - every objective item is taught (primary) in exactly one lecture
  - `reinforces` only looks back and `previews` only looks forward
  - every `before` rule in relations.yml holds, unless the lecture previews it
  - items in a `same_concept` group taught in different lectures are cross-referenced
  - every exam acronym is defined in exactly one lecture
It also reports lecture count, unit grouping, per-lecture load, domain balance,
career spotlights, and the history/philosophy/ethics thread.

Exits with status 1 if there are errors.
"""

from __future__ import annotations

import argparse
import sys
from collections import defaultdict
from dataclasses import dataclass, field
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CURRICULUM = ROOT / "curriculum"
DEFAULT_REPORT = ROOT / "reports" / "coverage.md"
REF_FIELDS = ("primary", "reinforces", "previews")


# --- Loading -----------------------------------------------------------------

class StrictLoader(yaml.BaseLoader):
    """Reads every scalar as a string (so "2.10" stays "2.10") and rejects duplicate keys."""

    def construct_mapping(self, node, deep=False):
        seen = set()
        for key_node, _ in node.value:
            key = self.construct_object(key_node, deep=deep)
            if key in seen:
                raise yaml.constructor.ConstructorError(
                    None, None, f"duplicate key {key!r}", key_node.start_mark)
            seen.add(key)
        return super().construct_mapping(node, deep=deep)


def load_yaml(name):
    with open(CURRICULUM / name, encoding="utf-8") as f:
        return yaml.load(f, Loader=StrictLoader) or {}


@dataclass(eq=False)
class Item:
    """A node in the objectives tree: a whole objective, or an item beneath it."""
    id: str
    label: str
    objective: str
    domain: str
    children: list[Item] = field(default_factory=list)
    quirks: list[str] = field(default_factory=list)

    def leaves(self):
        if not self.children:
            yield self
        for child in self.children:
            yield from child.leaves()


@dataclass
class Domain:
    id: str
    title: str
    weight: float
    objectives: list[Item]


@dataclass(eq=False)
class Lecture:
    num: int
    id: str
    unit: str
    title: str
    kind: str
    question: str
    notes: str
    refs: dict[str, list[str]]          # field -> references as written in outline.yml
    acronyms: list[str]
    perspectives: dict[str, str]        # kind (history, ethics, ...) -> topic
    career: dict | None
    leaves: dict[str, set[str]] = field(default_factory=dict)   # field -> leaf ids

    @property
    def code(self):
        return f"L{self.num:02d}"

    @property
    def is_review(self):
        return self.kind == "review"


class Course:
    def __init__(self):
        objectives = load_yaml("objectives.yml")
        acronyms = load_yaml("acronyms.yml")
        relations = load_yaml("relations.yml")
        outline = load_yaml("outline.yml")

        self.items: dict[str, Item] = {}
        self.domains = [self._load_domain(d) for d in objectives["domains"]]
        self.objectives = [o for d in self.domains for o in d.objectives]
        self.leaves = [leaf for o in self.objectives for leaf in o.leaves()]

        self.acronyms = acronyms["acronyms"]
        self.corrections = acronyms.get("corrections", {})
        self.rules = relations.get("before", [])
        self.groups = relations.get("same_concept", [])

        self.title = outline["course"]
        self.target = int(outline["target_lectures"])
        checks = outline.get("checks", {})
        self.max_items = int(checks.get("max_primary_items", 30))
        self.tolerance = float(checks.get("balance_tolerance", 3))
        self.perspective_kinds = checks.get("perspective_kinds", ["history", "philosophy", "ethics"])
        self.units = {u["id"]: u["title"] for u in outline["units"]}
        self.lectures = [self._load_lecture(n, data)
                         for n, data in enumerate(outline["lectures"], 1)]
        self.owner: dict[str, Lecture] = {}     # leaf id -> the lecture that teaches it

    def _load_domain(self, data):
        objectives = []
        for o in data["objectives"]:
            item = Item(o["id"], o["title"], o["id"], data["id"], quirks=o.get("quirks", []))
            self.items[item.id] = item
            self._add_children(item, o["items"])
            objectives.append(item)
        return Domain(data["id"], data["title"], float(data["weight"]), objectives)

    def _add_children(self, parent, children):
        for slug, value in children.items():
            if slug == "_":
                continue
            if isinstance(value, dict):
                if "_" not in value:
                    sys.exit(f"objectives.yml: {parent.id}/{slug} has children but no '_' label")
                label, grandchildren = value["_"], value
            else:
                label, grandchildren = value, {}
            item = Item(f"{parent.id}/{slug}", label, parent.objective, parent.domain)
            self.items[item.id] = item
            parent.children.append(item)
            self._add_children(item, grandchildren)

    def _load_lecture(self, num, data):
        return Lecture(
            num=num,
            id=data["id"],
            unit=data.get("unit", ""),
            title=data["title"],
            kind=data.get("kind", "lecture"),
            question=data.get("question", ""),
            notes=" ".join(data.get("notes", "").split()),
            refs={f: data.get(f, []) for f in REF_FIELDS},
            acronyms=data.get("acronyms", []),
            perspectives=data.get("perspectives", {}),
            career=data.get("career"),
        )

    def owners_of(self, item):
        """Lectures that teach any part of `item`, in course order."""
        found = {self.owner[leaf.id] for leaf in item.leaves() if leaf.id in self.owner}
        return sorted(found, key=lambda lec: lec.num)

    def compress(self, leaf_ids):
        """The fewest item ids that together cover exactly `leaf_ids`."""
        out = []

        def walk(item):
            if all(leaf.id in leaf_ids for leaf in item.leaves()):
                out.append(item.id)
            else:
                for child in item.children:
                    walk(child)

        for objective in self.objectives:
            walk(objective)
        return ", ".join(out)


def codes(lectures):
    return ", ".join(lec.code for lec in sorted(set(lectures), key=lambda lec: lec.num)) or "-"


# --- Checks ------------------------------------------------------------------

class Results:
    def __init__(self):
        self.errors, self.warnings, self.notes = [], [], []
        self.rules, self.groups, self.balance = [], [], []

    def error(self, msg):
        self.errors.append(msg)

    def warn(self, msg):
        self.warnings.append(msg)

    def note(self, msg):
        self.notes.append(msg)


def check(c):
    r = Results()
    check_structure(c, r)
    check_references(c, r)
    check_coverage(c, r)
    check_direction(c, r)
    check_sequencing(c, r)
    check_same_concept(c, r)
    check_acronyms(c, r)
    check_load(c, r)
    check_balance(c, r)
    check_careers(c, r)
    check_perspectives(c, r)
    return r


def check_structure(c, r):
    if len(c.lectures) != c.target:
        r.warn(f"The outline has {len(c.lectures)} lectures; the target is {c.target}.")
    seen = {}
    for lec in c.lectures:
        if lec.id in seen:
            r.error(f"{lec.code} reuses the id '{lec.id}' from {seen[lec.id].code}.")
        seen[lec.id] = lec
        if lec.unit not in c.units:
            r.error(f"{lec.code} names unknown unit '{lec.unit}'.")
    for unit in c.units:
        members = [lec for lec in c.lectures if lec.unit == unit]
        if not members:
            r.warn(f"Unit '{unit}' has no lectures.")
        elif members[-1].num - members[0].num + 1 != len(members):
            r.warn(f"Unit '{unit}' is split across non-adjacent lectures: {codes(members)}.")


def check_references(c, r):
    for lec in c.lectures:
        for fld, refs in lec.refs.items():
            leaves = set()
            for ref in refs:
                item = c.items.get(ref)
                if item is None:
                    r.error(f"{lec.code} {fld}: there is no objective item '{ref}'.")
                else:
                    leaves.update(leaf.id for leaf in item.leaves())
            lec.leaves[fld] = leaves


def check_coverage(c, r):
    taught_in = defaultdict(list)
    for lec in c.lectures:
        for leaf in lec.leaves["primary"]:
            taught_in[leaf].append(lec)

    missing, overlaps = set(), defaultdict(set)
    for leaf in c.leaves:
        lectures = taught_in.get(leaf.id)
        if not lectures:
            missing.add(leaf.id)
            continue
        c.owner[leaf.id] = lectures[0]
        if len(lectures) > 1:
            overlaps[tuple(lectures)].add(leaf.id)

    if missing:
        r.error(f"Not taught in any lecture: {c.compress(missing)}")
    for lectures, leaves in overlaps.items():
        r.error(f"Taught in more than one lecture ({codes(lectures)}): {c.compress(leaves)}. "
                "Keep each in one lecture and reinforce it in the others.")


def check_direction(c, r):
    """`reinforces` must look back to an earlier lecture; `previews` must look forward."""
    for lec in c.lectures:
        ahead, own = defaultdict(set), set()
        for leaf in lec.leaves["reinforces"]:
            owner = c.owner.get(leaf)
            if owner is lec:
                own.add(leaf)
            elif owner and owner.num > lec.num:
                ahead[owner].add(leaf)
        for owner, leaves in ahead.items():
            r.error(f"{lec.code} reinforces {c.compress(leaves)}, which isn't taught until "
                    f"{owner.code}. Reorder, or move it to previews.")
        if own:
            r.warn(f"{lec.code} both teaches and reinforces {c.compress(own)}.")

        behind = defaultdict(set)
        for leaf in lec.leaves["previews"]:
            owner = c.owner.get(leaf)
            if owner and owner.num <= lec.num:
                behind[owner].add(leaf)
        for owner, leaves in behind.items():
            r.warn(f"{lec.code} previews {c.compress(leaves)}, but {owner.code} already "
                   "teaches it; list it under reinforces instead.")


def check_sequencing(c, r):
    for rule in c.rules:
        if len(rule) != 2 or not all(ref in c.items for ref in rule):
            r.error(f"relations.yml: bad 'before' rule {rule}.")
            continue
        a, b = c.items[rule[0]], c.items[rule[1]]
        broken, previewed = set(), set()
        for b_leaf in b.leaves():
            b_owner = c.owner.get(b_leaf.id)
            for a_leaf in a.leaves():
                a_owner = c.owner.get(a_leaf.id)
                if a_owner and b_owner and a_owner.num > b_owner.num:
                    if a_leaf.id in b_owner.leaves["previews"]:
                        previewed.add(b_owner)
                    else:
                        broken.add(b_owner)
        if broken:
            r.error(f"Out of order: {a.id} ({codes(c.owners_of(a))}) should come no later than "
                    f"{b.id} ({codes(c.owners_of(b))}). Reorder, or list {a.id} under previews "
                    f"in {codes(broken)}.")
            status = "out of order"
        elif previewed:
            status = f"previewed in {codes(previewed)}"
        else:
            status = "ok"
        r.rules.append((a, b, status))


def check_same_concept(c, r):
    for group in c.groups:
        name, refs = group["name"], group["nodes"]
        if not all(ref in c.items for ref in refs):
            r.error(f"relations.yml: unknown item in same_concept '{name}'.")
            continue
        member_leaves = {leaf.id for ref in refs for leaf in c.items[ref].leaves()}
        lectures = sorted({c.owner[leaf] for leaf in member_leaves if leaf in c.owner},
                          key=lambda lec: lec.num)
        unlinked = []
        for lec in lectures[1:]:
            earlier = {leaf for leaf in member_leaves
                       if leaf in c.owner and c.owner[leaf].num < lec.num}
            if not earlier & lec.leaves["reinforces"]:
                unlinked.append(lec)
                r.warn(f"'{name}' is taught in {codes(lectures)}, but {lec.code} doesn't reinforce "
                       f"the earlier treatment ({c.compress(earlier)}). Add it to reinforces, "
                       "or teach them together.")
        if len(lectures) <= 1:
            status = "one lecture"
        elif unlinked:
            status = f"not cross-referenced in {codes(unlinked)}"
        else:
            status = "cross-referenced"
        r.groups.append((name, refs, lectures, status))


def check_acronyms(c, r):
    defined = defaultdict(list)
    for lec in c.lectures:
        for acronym in lec.acronyms:
            if acronym not in c.acronyms:
                r.error(f"{lec.code} defines '{acronym}', which isn't in acronyms.yml.")
            defined[acronym].append(lec)
    missing = [a for a in c.acronyms if a not in defined]
    if missing:
        r.error(f"Acronyms no lecture defines: {', '.join(missing)}")
    for acronym, lectures in defined.items():
        if len(lectures) > 1:
            r.warn(f"{acronym} is defined in {codes(lectures)}; define it once and reuse it.")


def check_load(c, r):
    for lec in c.lectures:
        n = len(lec.leaves["primary"])
        if lec.is_review:
            if n:
                r.warn(f"{lec.code} is a review lecture but teaches {n} objective items.")
        elif n == 0:
            r.warn(f"{lec.code} teaches no objective items; mark it `kind: review` if intended.")
        elif n > c.max_items:
            r.warn(f"{lec.code} teaches {n} objective items (limit {c.max_items}); "
                   "consider splitting it.")


def check_balance(c, r):
    """Compare each domain's estimated share of lecture time with its exam weight.

    Each content lecture's time is split across domains in proportion to the
    objective items it teaches. A domain is flagged when its share falls outside
    the range spanned by its exam weight and its share of objective items, widened
    by the tolerance.
    """
    content = [lec for lec in c.lectures if not lec.is_review]
    lecture_time = defaultdict(float)
    for lec in content:
        for leaf in lec.leaves["primary"]:
            lecture_time[c.items[leaf].domain] += 1 / len(lec.leaves["primary"])
    for d in c.domains:
        item_share = 100 * sum(1 for o in d.objectives for _ in o.leaves()) / len(c.leaves)
        time_share = 100 * lecture_time[d.id] / len(content) if content else 0.0
        low = min(d.weight, item_share) - c.tolerance
        high = max(d.weight, item_share) + c.tolerance
        ok = low <= time_share <= high
        if not ok:
            r.warn(f"Domain {d.id} {d.title} gets ~{time_share:.0f}% of lecture time "
                   f"(exam weight {d.weight:.0f}%, {item_share:.0f}% of objective items).")
        r.balance.append((d, item_share, lecture_time[d.id], time_share, ok))


def check_careers(c, r):
    by_title = defaultdict(list)
    for lec in c.lectures:
        if lec.career:
            by_title[lec.career.get("title", "")].append(lec)
    for title, lectures in by_title.items():
        if len(lectures) > 1:
            r.warn(f"Career '{title}' is featured in {codes(lectures)}.")
    without = [lec for lec in c.lectures if not lec.career]
    if without:
        r.note(f"No career spotlight: {codes(without)}.")
    unverified = [lec for lec in c.lectures
                  if lec.career and lec.career.get("verified", "false").lower() != "true"]
    if unverified:
        r.note(f"{len(unverified)} career spotlights are not yet verified against their source.")


def check_perspectives(c, r):
    counts = defaultdict(int)
    for lec in c.lectures:
        if not lec.perspectives and not lec.is_review:
            r.warn(f"{lec.code} has no history, philosophy, or ethics segment.")
        for kind in lec.perspectives:
            if kind not in c.perspective_kinds:
                r.error(f"{lec.code} perspectives: unknown kind '{kind}' "
                        f"(expected one of {', '.join(c.perspective_kinds)}).")
            counts[kind] += 1
    r.note("Perspective segments: " +
           ", ".join(f"{counts[kind]} {kind}" for kind in c.perspective_kinds) + ".")


# --- Report ------------------------------------------------------------------

def objective_summary(c, leaf_ids):
    """The objectives a set of leaves touches, e.g. '1.4, 2.4 (part)'."""
    parts = []
    for o in c.objectives:
        ids = [leaf.id for leaf in o.leaves()]
        hits = sum(1 for i in ids if i in leaf_ids)
        if hits == len(ids):
            parts.append(o.id)
        elif hits:
            parts.append(f"{o.id} (part)")
    return ", ".join(parts)


def path_labels(c, item_id):
    """'Networking › Wired › Ethernet connector (RJ45)' for 2.5/networking/wired/rj45."""
    parts = item_id.split("/")
    return " › ".join(c.items["/".join(parts[:i])].label for i in range(2, len(parts) + 1))


def ref_line(c, ref):
    item = c.items.get(ref)
    if item is None:
        return f"`{ref}` (unknown)"
    return f"`{ref}` {item.label if '/' not in ref else path_labels(c, ref)}"


def write_report(c, r, path):
    out = []
    w = out.append
    reinforced_in, previewed_in = defaultdict(list), defaultdict(list)
    for lec in c.lectures:
        for leaf in lec.leaves["reinforces"]:
            reinforced_in[leaf].append(lec)
        for leaf in lec.leaves["previews"]:
            previewed_in[leaf].append(lec)

    w(f"# {c.title}: outline and Tech+ coverage\n")
    w("Generated by `tools/check_outline.py` from `curriculum/*.yml`. "
      "Edit those files, not this one.\n")
    status = "No errors" if not r.errors else f"{len(r.errors)} error(s)"
    w(f"**{status}** · {len(r.warnings)} warning(s) · {len(c.lectures)} lectures · "
      f"{len(c.leaves)} objective items · {len(c.acronyms)} acronyms\n")
    for label, messages in (("Errors", r.errors), ("Warnings", r.warnings), ("Notes", r.notes)):
        if messages:
            w(f"**{label}**\n")
            w("\n".join(f"- {m}" for m in messages) + "\n")

    w("## Lectures\n")
    w("| # | Lecture | Teaches | Items | Career spotlight |")
    w("|---|---|---|--:|---|")
    unit = None
    for lec in c.lectures:
        if lec.unit != unit:
            unit = lec.unit
            w(f"| | **{c.units.get(unit, unit)}** | | | |")
        teaches = objective_summary(c, lec.leaves["primary"]) or "*review*"
        career = lec.career.get("title", "") if lec.career else ""
        w(f"| {lec.code} | {lec.title} | {teaches} | {len(lec.leaves['primary'])} | {career} |")
    w("")

    w("## Domain balance\n")
    w("Estimated lecture time splits each content lecture across domains in proportion to "
      "the objective items it teaches. ⚠ marks a domain outside the range between its exam "
      f"weight and its share of objective items (± {c.tolerance:g} points).\n")
    w("| Domain | Exam weight | Objective items | Est. lecture time | Lectures |")
    w("|---|--:|--:|--:|--:|")
    for d, item_share, lectures, time_share, ok in r.balance:
        flag = "" if ok else " ⚠"
        w(f"| {d.id} {d.title} | {d.weight:.0f}% | {item_share:.0f}% | "
          f"{time_share:.0f}%{flag} | {lectures:.1f} |")
    w("")

    w("## Objectives × lectures\n")
    w("● whole objective taught here · ◐ part of it taught here · ○ reinforced here\n")
    w("| Objective | " + " | ".join(f"{lec.num:02d}" for lec in c.lectures) + " |")
    w("|---|" + ":-:|" * len(c.lectures))
    for o in c.objectives:
        ids = {leaf.id for leaf in o.leaves()}
        cells = []
        for lec in c.lectures:
            taught = len(ids & lec.leaves["primary"])
            if taught == len(ids):
                cells.append("●")
            elif taught:
                cells.append("◐")
            elif ids & lec.leaves["reinforces"]:
                cells.append("○")
            else:
                cells.append("")
        w(f"| {o.id} {o.label} | " + " | ".join(cells) + " |")
    w("")

    w("## Lecture details\n")
    for lec in c.lectures:
        w(f"### {lec.code} · {lec.title}\n")
        w(f"`{lec.id}` · {c.units.get(lec.unit, lec.unit)}\n")
        if lec.question:
            w(f"*{lec.question}*\n")
        if lec.refs["primary"]:
            w(f"- **Teaches** ({len(lec.leaves['primary'])} items)")
            for ref in lec.refs["primary"]:
                w(f"  - {ref_line(c, ref)}")
        for fld, label in (("reinforces", "Reinforces"), ("previews", "Previews")):
            if lec.refs[fld]:
                w(f"- **{label}:** " + "; ".join(ref_line(c, ref) for ref in lec.refs[fld]))
        if lec.acronyms:
            w(f"- **Acronyms:** {', '.join(lec.acronyms)}")
        for kind, topic in lec.perspectives.items():
            w(f"- **{kind.capitalize()}:** {topic}")
        if lec.career:
            verified = "verified" if lec.career.get("verified", "").lower() == "true" \
                else "not yet verified"
            w(f"- **Career spotlight:** {lec.career.get('title', '')} "
              f"({lec.career.get('source', 'no source')}; {verified})")
        if lec.notes:
            w(f"- **Notes:** {lec.notes}")
        w("")

    w("## History, philosophy, and ethics\n")
    w("| Lecture | " + " | ".join(kind.capitalize() for kind in c.perspective_kinds) + " |")
    w("|---|" + "---|" * len(c.perspective_kinds))
    for lec in c.lectures:
        cells = [lec.perspectives.get(kind, "") for kind in c.perspective_kinds]
        w(f"| {lec.code} {lec.title} | " + " | ".join(cells) + " |")
    w("")

    w("## Coverage by objective item\n")
    for d in c.domains:
        w(f"<details>\n<summary><strong>{d.id} {d.title}</strong> "
          f"({d.weight:.0f}% of exam)</summary>\n")
        for o in d.objectives:
            w(f"#### {o.id} {o.label}\n")
            w("| Item | Taught | Reinforced | Previewed |")
            w("|---|---|---|---|")
            for leaf in o.leaves():
                label = path_labels(c, leaf.id) if leaf is not o else o.label
                taught = c.owner[leaf.id].code if leaf.id in c.owner else "**missing**"
                w(f"| {label} <br><small>`{leaf.id}`</small> | {taught} | "
                  f"{codes(reinforced_in[leaf.id])} | {codes(previewed_in[leaf.id])} |")
            w("")
        w("</details>\n")

    w("## Concepts CompTIA lists more than once\n")
    w("Each should be taught once; any later lecture reinforces the first treatment.\n")
    w("| Concept | Items | Taught in | Status |")
    w("|---|---|---|---|")
    for name, refs, lectures, status in r.groups:
        w(f"| {name} | {', '.join(f'`{ref}`' for ref in refs)} | {codes(lectures)} | {status} |")
    w("")

    w("## Sequencing rules\n")
    w("| Taught first | | Then | | Status |")
    w("|---|---|---|---|---|")
    for a, b, status in r.rules:
        w(f"| `{a.id}` | {codes(c.owners_of(a))} | `{b.id}` | {codes(c.owners_of(b))} | {status} |")
    w("")

    w("## Acronyms by lecture\n")
    w("| Lecture | Acronyms |")
    w("|---|---|")
    for lec in c.lectures:
        if lec.acronyms:
            w(f"| {lec.code} {lec.title} | {', '.join(lec.acronyms)} |")
    w("")
    if c.corrections:
        w("### Corrections to the exam's acronym list\n")
        w("| Acronym | Exam's expansion | Correct |")
        w("|---|---|---|")
        for acronym, fix in c.corrections.items():
            w(f"| {acronym} | {c.acronyms.get(acronym, '?')} | {fix} |")
        w("")

    quirks = [(o, q) for o in c.objectives for q in o.quirks]
    if quirks:
        w("## Transcription notes\n")
        w("Places where `objectives.yml` interprets the PDF's layout or wording.\n")
        for o, q in quirks:
            w(f"- **{o.id}** {q}")
        w("")

    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(out), encoding="utf-8")


# --- Main --------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--report", type=Path, default=DEFAULT_REPORT,
                        help=f"where to write the report (default: {DEFAULT_REPORT.relative_to(ROOT)})")
    args = parser.parse_args()
    sys.stdout.reconfigure(errors="replace")

    course = Course()
    results = check(course)
    write_report(course, results, args.report)

    for label, messages in (("ERROR", results.errors), ("WARNING", results.warnings),
                            ("NOTE", results.notes)):
        for message in messages:
            print(f"{label}: {message}")
    print(f"\n{len(course.lectures)} lectures, {len(course.leaves)} objective items, "
          f"{len(results.errors)} errors, {len(results.warnings)} warnings.")
    print(f"Report: {args.report}")
    sys.exit(1 if results.errors else 0)


if __name__ == "__main__":
    main()
