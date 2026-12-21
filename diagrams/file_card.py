"""A file as a card in three parts: its name, its place, and the facts about it.

    python diagrams/file_card.py                # the whole card (slide 7)
    python diagrams/file_card.py --part facts   # the facts part, enlarged, as Properties shows them (slide 13)

The values are an example, not a real file. Writes images/diagrams/file-card.webp or
file-card-facts.webp.
"""

import argparse

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
NAME, EXT = "budget", ".xlsx"
PLACE = "C:\\Users\\Ada\\Documents"
FACTS = [("Size", "48 KB"), ("Last changed", "3 Mar 2026"), ("Read-only", "no"),
         ("Hidden", "no"), ("Who may open it", "Ada, Accounts")]


def section(d, box, title, colour):
    x0, y0, x1, y1 = box
    d.rounded_rectangle(box, radius=18, fill=RAISED, outline=colour, width=5)
    d.text((x0 + 30, y0 + 22), title, font=codex.font(40), fill=colour, anchor="la")


def whole():
    w, h = 1500, 920
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    big = codex.font(66)
    # name
    section(d, (40, 30, w - 40, 250), "1. Name", codex.GOLD)
    nw = d.textlength(NAME, font=big)
    ew = d.textlength(EXT, font=big)
    x = (w - nw - ew) / 2
    d.text((x, 175), NAME, font=big, fill=codex.PARCHMENT, anchor="lm")
    d.text((x + nw, 175), EXT, font=big, fill=codex.CYAN, anchor="lm")
    d.text((x + nw + ew / 2, 226), "extension", font=codex.font(36), fill=codex.CYAN, anchor="mm")
    # place
    section(d, (40, 280, w - 40, 460), "2. Place: the folder it is in", codex.MOSS)
    d.text((w / 2, 395), PLACE, font=codex.font(56), fill=codex.PARCHMENT, anchor="mm")
    # facts
    section(d, (40, 490, w - 40, h - 30), "3. Facts about it", codex.VIOLET)
    grid = [[FACTS[0], FACTS[1]], [FACTS[2], FACTS[3]], [FACTS[4]]]
    for r, row in enumerate(grid):
        for c, (k, v) in enumerate(row):
            xx, yy = 90 + c * 700, 620 + r * 95
            kw = d.textlength(k + ": ", font=codex.font(46))
            d.text((xx, yy), k + ":", font=codex.font(46), fill=codex.SLATE, anchor="lm")
            d.text((xx + kw, yy), v, font=codex.font(48), fill=codex.PARCHMENT, anchor="lm")
    return canvas


def facts():
    w, h = 1300, 870
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((30, 30, w - 30, h - 30), radius=20, fill=RAISED, outline=codex.VIOLET, width=5)
    d.text((70, 95), "Properties of budget.xlsx", font=codex.font(54), fill=codex.GOLD, anchor="lm")
    rows = [("Type", "Spreadsheet (.xlsx)"), ("Location", PLACE), ("Size", "48 KB"),
            ("Created", "12 Jan 2025"), ("Last changed", "3 Mar 2026")]
    y = 210
    for k, v in rows:
        d.text((70, y), k, font=codex.font(46), fill=codex.SLATE, anchor="lm")
        d.text((420, y), v, font=codex.font(48), fill=codex.PARCHMENT, anchor="lm")
        y += 100
    d.line((70, y - 30, w - 70, y - 30), fill=codex.SLATE, width=3)
    d.text((70, y + 30), "Attributes", font=codex.font(46), fill=codex.SLATE, anchor="lm")
    for i, label in enumerate(["Read-only", "Hidden"]):
        x = 420 + i * 380
        d.rectangle((x, y + 8, x + 46, y + 54), outline=codex.PARCHMENT, width=4)
        d.text((x + 70, y + 30), label, font=codex.font(48), fill=codex.PARCHMENT, anchor="lm")
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--part", choices=["facts"])
    args = parser.parse_args()
    image, name = (facts(), "file-card-facts") if args.part else (whole(), "file-card")
    print(codex.save(image, name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
