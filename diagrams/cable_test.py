"""What a cable tester shows: a good cable, a broken wire, and two crossed wires.

    python diagrams/cable_test.py

Each panel has the cable's eight wires. The left column is the wire the tester sends on;
the right column is where the signal arrives.

Writes images/diagrams/cable-test.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 760
PANELS = [("Good cable", "all eight arrive", {}), ("Broken wire", "5 does not arrive", {5: None}), ("Crossed wires", "3 and 6 are swapped", {3: 6, 6: 3})]


def main():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    for p, (title, note, faults) in enumerate(PANELS):
        left = 40 + p * 520
        d.rounded_rectangle([left, 30, left + 480, HEIGHT - 30], radius=24, fill=(59, 58, 85))
        d.text((left + 240, 85), title, font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
        y = lambda wire: 165 + (wire - 1) * 62
        order = [w for w in range(1, 9) if w not in faults] + list(faults)
        for wire in order:
            arrives = faults.get(wire, wire)
            bad = wire in faults
            color = codex.EMBER if bad else codex.MOSS
            d.text((left + 55, y(wire)), str(wire), font=codex.font(44), anchor="mm", fill=codex.PARCHMENT)
            d.text((left + 425, y(wire)), str(wire), font=codex.font(44), anchor="mm", fill=codex.PARCHMENT)
            if arrives is None:
                d.line([left + 95, y(wire), left + 190, y(wire)], fill=color, width=9)
                d.line([left + 290, y(wire), left + 385, y(wire)], fill=codex.SLATE, width=9)
                codex.times(d, (left + 240, y(wire)), 18, fill=color, width=9)
            else:
                d.line([left + 95, y(wire), left + 385, y(arrives)], fill=color, width=9)
        d.text((left + 240, HEIGHT - 72), note, font=codex.font(42), anchor="mm", fill=codex.EMBER if faults else codex.MOSS)
    print(codex.save(canvas, "cable-test").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
