"""The last mile: six ways internet service can reach one building.

    python diagrams/last_mile.py                       # all six
    python diagrams/last_mile.py --highlight wired     # fiber, cable, and DSL lit
    python diagrams/last_mile.py --highlight wireless  # RF, satellite, and cellular lit

Wired services come in from the left as solid lines; wireless ones come from the right as
dashed radio links.

Writes images/diagrams/last-mile.webp, or last-mile-<group>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 900
WIRED = [("Fiber optic", "light in glass", codex.CYAN, 200), ("Cable", "the cable-TV line", codex.GOLD, 450), ("DSL", "the phone line", codex.VIOLET, 700)]


def fade(color, lit):
    return color if lit else tuple(round(c * 0.28 + b * 0.72) for c, b in zip(color, codex.INDIGO))


def tower(d, x, base, height, color, waves=True):
    top = base - height
    d.line([x - 42, base, x, top], fill=color, width=8)
    d.line([x + 42, base, x, top], fill=color, width=8)
    for k in (0.3, 0.6):
        w = 42 * (1 - k)
        d.line([x - w, base - height * k, x + w, base - height * k], fill=color, width=6)
    if waves:
        for r in (26, 46):
            d.arc([x - r, top - r, x + r, top + r], 145, 215, fill=color, width=7)
            d.arc([x - r, top - r, x + r, top + r], -35, 35, fill=color, width=7)


def satellite(d, x, y, body, panel):
    for side in (-1, 1):
        a, b = sorted((x + side * 34, x + side * 112))
        d.rectangle([a, y - 26, b, y + 26], fill=panel)
        d.line([(a + b) / 2, y - 26, (a + b) / 2, y + 26], fill=codex.INDIGO, width=4)
    d.rectangle([x - 32, y - 38, x + 32, y + 38], fill=body)
    d.pieslice([x - 28, y + 22, x + 28, y + 78], 180, 360, fill=body)


def draw(group=None):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    wired, wireless = group in (None, "wired"), group in (None, "wireless")
    text = lambda pos, words, size, color, anchor="mm": d.text(pos, words, font=codex.font(size), anchor=anchor, fill=color)

    for name, note, color, y in WIRED:
        end = 450 + (y - 450) * 0.36
        d.line([(60, y + 62), (430, y + 62), (640, end)], fill=fade(color, wired), width=12, joint="curve")
        text((60, y - 34), name, 56, fade(color if color != codex.VIOLET else (178, 150, 245), wired), "lm")
        text((60, y + 24), note, 40, fade(codex.PARCHMENT, wired), "lm")

    links = [((900, 330), (1140, 175)), ((950, 455), (1120, 455)), ((900, 560), (1140, 700))]
    for (a, b), color in zip(links, (codex.CYAN, codex.GOLD, codex.MOSS)):
        codex.dashed(d, a, b, fade(color, wireless), width=9, dash=24, gap=16)
    satellite(d, 1265, 140, fade(codex.SLATE, wireless), fade(codex.CYAN, wireless))
    tower(d, 1200, 520, 150, fade(codex.GOLD, wireless))
    tower(d, 1220, 800, 150, fade(codex.MOSS, wireless))
    for name, note, y, color in (("Satellite", "", 272, codex.CYAN), ("RF", "fixed wireless", 440, codex.GOLD), ("Cellular", "phone network", 720, codex.MOSS)):
        x, anchor = (1265, "mm") if name == "Satellite" else (1300, "lm")
        text((x, y), name, 56, fade(color, wireless), anchor)
        if note:
            text((x, y + 56), note, 40, fade(codex.PARCHMENT, wireless), anchor)

    # The building.
    d.polygon([(620, 370), (780, 230), (940, 370)], fill=codex.EMBER)
    d.rectangle([650, 370, 910, 610], fill=codex.PARCHMENT)
    d.rectangle([745, 490, 815, 610], fill=codex.OAK)
    for x in (680, 835):
        d.rectangle([x, 410, x + 48, 458], fill=codex.GOLD, outline=codex.PLUM, width=4)
    text((780, 660), "your building", 46, codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=["wired", "wireless"])
    args = parser.parse_args()
    name = "last-mile" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
