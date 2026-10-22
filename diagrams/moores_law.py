"""Moore's law: transistors per chip, 1971 to today, on a log scale.

    python diagrams/moores_law.py

Each dot is one chip from curriculum/data/moores-law.yml (manufacturer figures, with
sources there). The dashed line is Moore's 1975 prediction, a doubling every two
years, started from the Intel 4004's 2,300 transistors in 1971. A few chips are named;
the rest are on the slide's reading-version list. The chips are of several kinds
(processors, phone and laptop chips, data-center GPUs), so read the trend, not the race.

Writes images/diagrams/moores-law.webp.
"""

from math import log10

import yaml
from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 860
LEFT, RIGHT, TOP, BOTTOM = 280, 1540, 70, 700
YEARS = (1968, 2027)
DECADES = (3, 12)                        # 1 thousand to 1 trillion transistors
GRID = (64, 63, 92)
NAMED = {                                # chip in the data -> label, (dx, dy) offset, anchor
    "Intel 4004": ("Intel 4004, 1971", (26, 20), "lm"),
    "Intel Pentium (P5, 60/66 MHz)": ("Intel Pentium, 1993", (26, 46), "lm"),
    "Intel Core 2 Extreme X6800": ("Intel Core 2, 2006", (26, 50), "lm"),
    "Apple A15 Bionic (iPhone 13)": ("iPhone 13 chip, 2021", (130, 100), "rm"),
    "NVIDIA Blackwell B200 GPU": ("NVIDIA Blackwell, 2024", (-26, -46), "rm"),
}
SCALE_LABELS = {3: "1 thousand", 6: "1 million", 9: "1 billion", 12: "1 trillion"}


def x_of(year):
    return LEFT + (RIGHT - LEFT) * (year - YEARS[0]) / (YEARS[1] - YEARS[0])


def y_of(count):
    return BOTTOM - (BOTTOM - TOP) * (log10(count) - DECADES[0]) / (DECADES[1] - DECADES[0])


def dashed_curve(d, points, fill, width=4, on=14, off=10):
    """Dash a polyline by walking along it."""
    drawing, left, prev = True, on, points[0]
    for point in points[1:]:
        x0, y0 = prev
        x1, y1 = point
        length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
        t = 0.0
        while t < length:
            step = min(left, length - t)
            a, b = t / length, (t + step) / length
            if drawing:
                d.line([x0 + (x1 - x0) * a, y0 + (y1 - y0) * a,
                        x0 + (x1 - x0) * b, y0 + (y1 - y0) * b], fill=fill, width=width)
            t += step
            left -= step
            if left <= 0:
                drawing = not drawing
                left = on if drawing else off
        prev = point


def draw():
    data = yaml.safe_load((codex.ROOT / "curriculum/data/moores-law.yml").read_text(encoding="utf-8"))
    chips = data["transistor_counts"]
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    for decade in range(DECADES[0], DECADES[1] + 1):
        y = y_of(10 ** decade)
        d.line([LEFT, y, RIGHT, y], fill=GRID, width=2)
        if decade in SCALE_LABELS:
            d.text((LEFT - 20, y), SCALE_LABELS[decade], font=codex.font(40), anchor="rm",
                   fill=codex.SLATE)
    for year in range(1970, 2030, 10):
        d.text((x_of(year), BOTTOM + 90), str(year), font=codex.font(40), anchor="mm",
               fill=codex.SLATE)
    d.text((LEFT - 20, TOP - 36), "transistors per chip", font=codex.font(36), anchor="lm",
           fill=codex.SLATE)

    trend = [(x_of(y), y_of(2300 * 2 ** ((y - 1971) / 2))) for y in range(1971, 2026)]
    dashed_curve(d, trend, codex.GOLD)
    key_x, key_y = 1020, 570                 # legend for the dashed line, in the empty corner
    dashed_curve(d, [(key_x, key_y), (key_x + 70, key_y)], codex.GOLD)
    d.text((key_x + 90, key_y), "Moore's prediction:", font=codex.font(38), anchor="lm",
           fill=codex.PARCHMENT)
    d.text((key_x + 90, key_y + 46), "doubling every two years", font=codex.font(38), anchor="lm",
           fill=codex.PARCHMENT)

    for chip in chips:
        x, y = x_of(chip["year"]), y_of(chip["transistors"])
        d.ellipse([x - 13, y - 13, x + 13, y + 13], fill=codex.INDIGO)
        d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=codex.CYAN)
        if chip["chip"] in NAMED:
            label, (dx, dy), anchor = NAMED[chip["chip"]]
            if dy > 80:                  # a label set well below its dot gets a leader line
                d.line([x, y + 16, x, y + dy - 26], fill=codex.SLATE, width=3)
            d.text((x + dx, y + dy), label, font=codex.font(38), anchor=anchor, fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "moores-law").relative_to(codex.ROOT))
