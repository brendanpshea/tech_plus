"""One copy or many: a file sent by attachment, against one shared copy.

    python diagrams/doc_sharing.py

Left: one budget sent as an attachment to three people becomes three copies, and each
person's edits make the totals disagree. Right: three people joined to one shared copy,
two who can edit and one who can only view (Lecture 8's permissions as a link setting).
The names and totals are made up, to show the idea.

Writes images/diagrams/doc-sharing.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1500, 900
MID = WIDTH // 2
RAISED = (59, 58, 85)
PEOPLE = ["office-worker", "owner", "student"]


def doc(d, center, w, h, lines, fill=codex.PARCHMENT, text=codex.PLUM, size=34, border=None):
    """A page with a folded corner and centered lines of text."""
    x, y = center
    left, top, right, bottom = x - w // 2, y - h // 2, x + w // 2, y + h // 2
    fold = 30
    d.polygon([(left, top), (right - fold, top), (right, top + fold), (right, bottom), (left, bottom)],
              fill=fill, outline=border or codex.PLUM, width=5 if border else 3)
    d.polygon([(right - fold, top), (right - fold, top + fold), (right, top + fold)], fill=(214, 198, 160), outline=codex.PLUM)
    step = size + 12
    y0 = y - step * (len(lines) - 1) / 2
    for i, (words, color) in enumerate(lines):
        d.text((x, y0 + i * step), words, font=codex.font(size), fill=color or text, anchor="mm")


def arrow(d, start, end, fill, width=6, head=20):
    (x0, y0), (x1, y1) = start, end
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    ux, uy = (x1 - x0) / length, (y1 - y0) / length
    bx, by = x1 - ux * head, y1 - uy * head
    d.line([x0, y0, bx, by], fill=fill, width=width)
    d.polygon([(x1, y1), (bx - uy * head * 0.6, by + ux * head * 0.6), (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=fill)


def person(canvas, name, center, height=150):
    codex.place(canvas, codex.fit(codex.sprite(name), height, height), center)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.line([MID, 40, MID, HEIGHT - 40], fill=RAISED, width=4)
    d.text((MID // 2, 50), "Sent as attachments", font=codex.font(48), fill=codex.GOLD, anchor="mm")
    d.text((MID + MID // 2, 50), "One shared copy", font=codex.font(48), fill=codex.GOLD, anchor="mm")

    # Left: the original, three copies, three totals.
    doc(d, (MID // 2, 175), 260, 110, [("budget.xlsx", None), ("$400", None)])
    xs = [135, 375, 615]
    totals = ["$412", "$398", "$415"]
    for x, total, who in zip(xs, totals, PEOPLE):
        arrow(d, (MID // 2, 235), (x, 365), codex.SLATE)
        doc(d, (x, 450), 210, 150, [("copy", None), (total, codex.EMBER)], size=40)
        person(canvas, who, (x, 640))
    d.text((MID // 2, 800), "3 copies, 3 totals", font=codex.font(46), fill=codex.EMBER, anchor="mm")

    # Right: one copy in the middle, three people joined to it.
    cx, cy = MID + MID // 2, 330
    spots = [(MID + 135, 640, "can edit", codex.MOSS), (cx, 640, "can edit", codex.MOSS), (WIDTH - 135, 640, "view only", codex.CYAN)]
    for x, y, words, color in spots:
        d.line([cx, cy + 90, x, y - 85], fill=color, width=7)
    doc(d, (cx, cy), 300, 190, [("budget.xlsx", None), ("$412", codex.PLUM)], size=44, border=codex.CYAN)
    for (x, y, words, color), who in zip(spots, PEOPLE):
        person(canvas, who, (x, y))
        codex.label(canvas, words, (x, 780), size=40, fill=color)
    return canvas


def main():
    print(codex.save(draw(), "doc-sharing").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
