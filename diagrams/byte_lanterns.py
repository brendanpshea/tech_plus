"""Draw a byte (or any short bit string) as lanterns on a beam: lit for 1, dark for 0.

    python diagrams/byte_lanterns.py 01000001                 # lanterns only, for quizzes
    python diagrams/byte_lanterns.py 01000001 --labels value  # with bits, place values, sum

--labels adds rows beneath the lanterns:
    none    nothing (default)
    bits    the 0 or 1 under each lantern
    places  bits plus each position's place value
    value   places plus the sum of the lit place values, e.g. 64 + 1 = 65

Writes images/diagrams/byte-<bits>.webp, or byte-<bits>-<labels>.webp with labels.
"""

import argparse

import numpy as np
from PIL import ImageDraw

import codex

LANTERN_HEIGHT = 220
LEVELS = ("none", "bits", "places", "value")


def lanterns():
    """The lit and dark lantern sprites at a common height.

    The dark sprite's small cyan base gem is dimmed, so "off" reads as fully off.
    """
    dark = np.asarray(codex.sprite("lantern-dark")).copy()
    r, g, b = (dark[..., i].astype(int) for i in range(3))
    gem = (g > 120) & (b > 120) & (r < g - 30)
    dark[gem, :3] = (52, 58, 78)
    lit = codex.sprite("lantern-lit")
    dark = codex.Image.fromarray(dark)
    return (codex.fit(lit, 1000, LANTERN_HEIGHT), codex.fit(dark, 1000, LANTERN_HEIGHT))


def draw(bits, labels):
    lit, dark = lanterns()
    level = LEVELS.index(labels)
    slot = max(lit.width, dark.width) + 40
    margin, beam_top, beam_height, chain = 70, 50, 24, 34
    lantern_top = beam_top + beam_height + chain
    width = slot * len(bits) + 2 * margin
    height = lantern_top + LANTERN_HEIGHT + 50 + [0, 60, 110, 190][level]
    canvas = codex.card(width, height)
    draw = ImageDraw.Draw(canvas)

    draw.rectangle([margin - 30, beam_top, width - margin + 30, beam_top + beam_height],
                   fill=codex.OAK, outline=codex.PLUM, width=4)
    draw.line([margin - 24, beam_top + 9, width - margin + 24, beam_top + 9],
              fill=(116, 74, 49), width=3)

    lit_values = []
    for i, bit in enumerate(bits):
        x = margin + slot * i + slot // 2
        place_value = 2 ** (len(bits) - 1 - i)
        draw.line([x, beam_top + beam_height, x, lantern_top + 14], fill=codex.SLATE, width=4)
        lantern = lit if bit == "1" else dark
        canvas.alpha_composite(lantern, (x - lantern.width // 2, lantern_top))
        y = lantern_top + LANTERN_HEIGHT + 45
        if level >= 1:
            draw.text((x, y), bit, font=codex.font(48), anchor="mm",
                      fill=codex.CYAN if bit == "1" else codex.SLATE)
        if level >= 2:
            draw.text((x, y + 55), str(place_value), font=codex.font(28), anchor="mm",
                      fill=codex.PARCHMENT if bit == "1" else codex.SLATE)
        if bit == "1":
            lit_values.append(place_value)

    if level == 3:
        total = sum(lit_values)
        sum_text = " + ".join(map(str, lit_values)) + f" = {total}" if lit_values else "= 0"
        draw.text((width // 2, height - 50), sum_text, font=codex.font(40), anchor="mm",
                  fill=codex.GOLD)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("bits", help="a string of 0s and 1s, e.g. 01000001")
    parser.add_argument("--labels", choices=LEVELS, default="none")
    args = parser.parse_args()
    if not args.bits or set(args.bits) - {"0", "1"} or len(args.bits) > 16:
        parser.error("bits must be 1 to 16 characters, each 0 or 1")

    name = f"byte-{args.bits}" + ("" if args.labels == "none" else f"-{args.labels}")
    print(codex.save(draw(args.bits, args.labels), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
