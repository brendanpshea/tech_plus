"""A smooth analog wave beside the same wave sampled and stored as bits.

    python diagrams/analog_digital.py
    python diagrams/analog_digital.py --samples 32 --bits 4    # a finer copy

The digital side measures the wave at evenly spaced moments (samples) and rounds each
measurement to the nearest of 2^bits levels, labeled with their binary codes. The
original wave shows faintly behind the steps, so the gap between them is what was lost.

Writes images/diagrams/analog-digital-<samples>x<bits>.webp.
"""

import argparse
from math import pi, sin

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 600
TOP, BOTTOM = 120, 500
PANELS = ((70, 730), (930, 1550))     # left and right edges of each plot


def wave(t):
    """A voice-like wiggle in -1..1: two sine waves added together."""
    return 0.6 * sin(2 * pi * 1.3 * t) + 0.32 * sin(2 * pi * 3.1 * t + 0.6)


def to_y(v):
    return BOTTOM - (v + 1) / 2 * (BOTTOM - TOP)


def curve(left, right, steps=400):
    return [(left + (right - left) * i / steps, to_y(wave(i / steps))) for i in range(steps + 1)]


def draw(samples, bits):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    levels = 2 ** bits

    (l0, r0), (l1, r1) = PANELS
    d.line(curve(l0, r0), fill=codex.CYAN, width=7, joint="curve")

    for k in range(levels):
        y = to_y(-1 + 2 * k / (levels - 1))
        d.line([l1, y, r1, y], fill=(64, 63, 92), width=2)
        if bits <= 4:
            d.text((l1 - 14, y), format(k, f"0{bits}b"), font=codex.font(32), anchor="rm",
                   fill=codex.SLATE)
    for a, b in zip(curve(l1, r1)[::2], curve(l1, r1)[1::2]):
        d.line([a, b], fill=codex.SLATE, width=3)

    step = (r1 - l1) / samples
    points = []
    for k in range(samples):
        level = round((wave((k + 0.5) / samples) + 1) / 2 * (levels - 1))
        y = to_y(-1 + 2 * level / (levels - 1))
        points += [(l1 + step * k, y), (l1 + step * (k + 1), y)]
    d.line(points, fill=codex.GOLD, width=7)
    for k in range(samples):
        x, y = l1 + step * (k + 0.5), points[2 * k][1]
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=codex.GOLD)

    for (left, right), title, note in (
            (PANELS[0], "Analog", "any value, at every moment"),
            (PANELS[1], "Digital", f"{samples} samples, {levels} levels")):
        middle = (left + right) // 2
        d.text((middle, 52), title, font=codex.font(64), anchor="mm", fill=codex.PARCHMENT)
        d.text((middle, BOTTOM + 58), note, font=codex.font(40), anchor="mm", fill=codex.SLATE)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--samples", type=int, default=16)
    parser.add_argument("--bits", type=int, default=3, choices=range(1, 9))
    args = parser.parse_args()
    name = f"analog-digital-{args.samples}x{args.bits}"
    print(codex.save(draw(args.samples, args.bits), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
