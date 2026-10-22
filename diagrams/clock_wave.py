"""A processor's clock: a square wave whose every rise is one tick (one cycle).

    python diagrams/clock_wave.py

The wave runs through a handful of cycles, each rise numbered, with one cycle marked.
The line beneath gives the units: hertz is cycles per second, so a 3 GHz processor's
clock ticks 3 billion times a second.

Writes images/diagrams/clock-wave.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 540
LEFT, RIGHT = 110, 1490
HIGH, LOW = 150, 300
CYCLES = 7


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    period = (RIGHT - LEFT) / (CYCLES + 0.5)

    points = [(LEFT, LOW)]
    for i in range(CYCLES):
        rise = LEFT + period * (i + 0.5)
        points += [(rise, LOW), (rise, HIGH), (rise + period / 2, HIGH), (rise + period / 2, LOW)]
    points.append((RIGHT, LOW))
    d.line(points, fill=codex.CYAN, width=7, joint="curve")

    for i in range(CYCLES):
        rise = LEFT + period * (i + 0.5)
        d.ellipse([rise - 30, 64 - 30, rise + 30, 64 + 30], fill=(59, 58, 85))
        d.text((rise, 64), str(i + 1), font=codex.font(40), anchor="mm", fill=codex.GOLD)

    first, second = LEFT + period * 0.5, LEFT + period * 1.5
    y = LOW + 50
    d.line([first, y - 16, first, y, second, y, second, y - 16], fill=codex.GOLD, width=5)
    d.text(((first + second) / 2, y + 42), "one cycle", font=codex.font(44), anchor="mm",
           fill=codex.PARCHMENT)
    d.text((RIGHT - 70, y + 42), "time", font=codex.font(40), anchor="rm", fill=codex.SLATE)
    d.line([RIGHT - 58, y + 44, RIGHT - 12, y + 44], fill=codex.SLATE, width=4)
    d.polygon([(RIGHT, y + 44), (RIGHT - 16, y + 34), (RIGHT - 16, y + 54)], fill=codex.SLATE)

    d.text((WIDTH // 2, 485), "1 Hz = 1 cycle per second    1 MHz = 1 million    1 GHz = 1 billion",
           font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "clock-wave").relative_to(codex.ROOT))
