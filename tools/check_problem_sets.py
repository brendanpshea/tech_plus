"""Report how the LotRD problem sets cover the Tech+ items their lectures teach.

    python tools/check_problem_sets.py                    # LotRD clone at ../LotRD-1
    python tools/check_problem_sets.py --lotrd ../LotRD

Problem set N covers lectures 2N-1 and 2N, in the order of curriculum/outline.yml,
and lives in LotRD as question_sets/techplus_NN_<slug>.json. Each question may
carry "tech_plus": [objective paths], the same paths the outline uses. For each set
this prints which of its lectures' items the questions cover, which they miss, and
any tag that names no real item. See docs/problem-sets.md.
"""

import argparse
import json
from pathlib import Path

from check_outline import Course, check

ROOT = Path(__file__).resolve().parent.parent


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--lotrd", type=Path, default=ROOT.parent / "LotRD-1",
                        help="path to the LotRD clone (default: ../LotRD-1)")
    args = parser.parse_args()

    course = Course()
    check(course)                       # resolves each lecture's primary items
    sets = sorted((args.lotrd / "question_sets").glob("techplus_*.json"))
    if not sets:
        raise SystemExit(f"No techplus_*.json sets in {args.lotrd / 'question_sets'}")

    for path in sets:
        number = int(path.stem.split("_")[1])
        lectures = [lec for lec in course.lectures if lec.num in (2 * number - 1, 2 * number)]
        entries = json.loads(path.read_text(encoding="utf-8"))
        questions = [q for q in entries if q.get("type") != "npc_demo"]

        tagged, unknown, untagged = set(), set(), 0
        for q in questions:
            tags = q.get("tech_plus", [])
            if not tags:
                untagged += 1
            for tag in tags:
                item = course.items.get(tag)
                if item is None:
                    unknown.add(tag)
                else:
                    tagged.update(leaf.id for leaf in item.leaves())

        print(f"\n{path.name}: {len(questions)} questions "
              f"({untagged} without a tech_plus tag), lectures "
              + ", ".join(f"{lec.code} {lec.title}" for lec in lectures))
        for lec in lectures:
            taught = lec.leaves["primary"]
            covered = taught & tagged
            missing = taught - tagged
            print(f"  {lec.code}: covers {len(covered)} of {len(taught)} Tech+ items")
            if missing:
                print(f"    not yet tested: {course.compress(missing)}")
        if unknown:
            print(f"  tags that name no Tech+ item: {', '.join(sorted(unknown))}")


if __name__ == "__main__":
    main()
