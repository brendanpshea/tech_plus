"""A permissions list: who (a user or a group) against read and write.

    python diagrams/perm_list.py                    # the list on slide 17
    python diagrams/perm_list.py --example class    # the class-project folder (slide 18's worked example)
    python diagrams/perm_list.py --rows JSON --name NAME --title TITLE

Each row is [who, kind, read, write], where kind is "user" or "group" and read and write
are "allow", "deny", or "" (not listed: no access from this entry). The game's lists
(theme/games/tidy.js) use the same two columns. Writes images/diagrams/perm-list.webp,
or perm-list-<example>.webp.
"""

import argparse
import json

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
EXAMPLES = {
    None: ("budget.xlsx", [["Ada", "user", "allow", "allow"], ["Accounts", "group", "allow", "allow"],
                          ["Everyone", "group", "allow", ""]]),
    "class": ("Class project folder", [["Ms. Okafor", "user", "allow", "allow"], ["Students", "group", "allow", ""],
                                       ["Team 3", "group", "allow", "allow"], ["Sam", "user", "", "deny"]]),
}


def tick(d, cx, cy):
    d.line((cx - 26, cy, cx - 6, cy + 22, cx + 30, cy - 24), fill=codex.MOSS, width=10, joint="curve")


def deny(d, cx, cy):
    codex.times(d, (cx - 60, cy), 18, fill=codex.EMBER, width=9)
    d.text((cx - 30, cy), "Deny", font=codex.font(46), anchor="lm", fill=codex.EMBER)


def draw(title, rows):
    w, row = 1400, 100
    h = 120 + 90 + row * len(rows) + 30
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    d.text((40, 60), f"Permissions: {title}", font=codex.font(52), anchor="lm", fill=codex.GOLD)
    cols = [("Who", 60), ("Read", 900), ("Write", 1170)]
    d.rounded_rectangle((30, 120, w - 30, 210), radius=14, fill=RAISED)
    for name, x in cols:
        d.text((x, 165), name, font=codex.font(46), anchor="lm" if name == "Who" else "mm", fill=codex.GOLD)
    y = 210
    for who, kind, read, write in rows:
        mid = y + row // 2
        d.text((60, mid), who, font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
        d.text((60 + d.textlength(who + "  ", font=codex.font(50)), mid + 3), f"({kind})", font=codex.font(40), anchor="lm", fill=codex.SLATE)
        for value, (_, x) in zip((read, write), cols[1:]):
            if value == "allow":
                tick(d, x, mid)
            elif value == "deny":
                deny(d, x, mid)
            else:
                d.line((x - 20, mid, x + 20, mid), fill=codex.SLATE, width=5)
        y += row
        d.line((50, y, w - 50, y), fill=RAISED, width=2)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--example", choices=["class"])
    parser.add_argument("--rows")
    parser.add_argument("--name")
    parser.add_argument("--title")
    args = parser.parse_args()
    title, rows = EXAMPLES[args.example]
    name = "perm-list" + (f"-{args.example}" if args.example else "")
    if args.rows:
        rows, title, name = json.loads(args.rows), args.title or title, args.name or name
    print(codex.save(draw(title, rows), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
