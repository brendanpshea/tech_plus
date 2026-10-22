"""Draw a byte (or any short bit string) as lanterns on a beam: lit for 1, dark for 0.

    python diagrams/byte_lanterns.py 01000001                 # lanterns only, for quizzes
    python diagrams/byte_lanterns.py 01000001 --labels value  # with bits, place values, sum
    python diagrams/byte_lanterns.py 10101111 --labels places --group 4   # hex digits

--labels adds rows beneath the lanterns:
    none    nothing (default)
    bits    the 0 or 1 under each lantern
    places  bits plus each position's place value
    value   places plus the sum of the lit place values, e.g. 64 + 1 = 65

--group N splits the bits into groups of N, counted from the right, and writes each
group's digit beneath it: groups of 4 give hexadecimal digits, groups of 3 octal ones.
Place values then restart in each group (8 4 2 1), since each group is read on its own.
It can't be combined with --labels value.

Writes images/diagrams/byte-<bits>.webp, or byte-<bits>-<labels>.webp with labels,
with -group<N> appended when grouped.
"""

import argparse

import numpy as np
from PIL import ImageDraw

import codex

LANTERN_HEIGHT = 180
LEVELS = ("none", "bits", "places", "value")
DIGITS = "0123456789ABCDEF"
# Text sizes, large because these strips are wide and are shown at a fraction of
# their width on a slide.
BIT_SIZE, PLACE_SIZE, SUM_SIZE, DIGIT_SIZE = 68, 50, 64, 88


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


def draw(bits, labels, group=None):
    lit, dark = lanterns()
    level = LEVELS.index(labels)
    slot = max(max(lit.width, dark.width) + 40, 130)
    margin, beam_top, beam_height, chain = 70, 36, 24, 34
    lantern_top = beam_top + beam_height + chain
    size = group or len(bits)
    groups = -(-len(bits) // size)
    gap = 60 if group else 0
    width = slot * len(bits) + gap * (groups - 1) + 2 * margin
    rows_bottom = lantern_top + LANTERN_HEIGHT + 40 + [0, 100, 172, 262][level]
    height = rows_bottom + (150 if group else 0)
    canvas = codex.card(width, height)
    draw = ImageDraw.Draw(canvas)

    draw.rectangle([margin - 30, beam_top, width - margin + 30, beam_top + beam_height],
                   fill=codex.OAK, outline=codex.PLUM, width=4)
    draw.line([margin - 24, beam_top + 9, width - margin + 24, beam_top + 9],
              fill=(116, 74, 49), width=3)

    lit_values, centers = [], []
    for i, bit in enumerate(bits):
        position = len(bits) - 1 - i              # counted from the right, from 0
        x = margin + slot * i + slot // 2 + gap * (groups - 1 - position // size)
        centers.append(x)
        place_value = 2 ** (position % size)
        draw.line([x, beam_top + beam_height, x, lantern_top + 14], fill=codex.SLATE, width=4)
        lantern = lit if bit == "1" else dark
        canvas.alpha_composite(lantern, (x - lantern.width // 2, lantern_top))
        y = lantern_top + LANTERN_HEIGHT + 55
        if level >= 1:
            draw.text((x, y), bit, font=codex.font(BIT_SIZE), anchor="mm",
                      fill=codex.CYAN if bit == "1" else codex.SLATE)
        if level >= 2:
            draw.text((x, y + 72), str(place_value), font=codex.font(PLACE_SIZE), anchor="mm",
                      fill=codex.PARCHMENT if bit == "1" else codex.SLATE)
        if bit == "1":
            lit_values.append(place_value)

    if group:
        y = rows_bottom - 6
        end = len(bits)
        while end > 0:
            start = max(0, end - group)
            left, right = centers[start] - slot // 2 + 12, centers[end - 1] + slot // 2 - 12
            draw.line([left, y - 22, left, y, right, y, right, y - 22],
                      fill=codex.GOLD, width=5, joint="curve")
            digit = DIGITS[int(bits[start:end], 2)]
            draw.text(((left + right) // 2, y + 72), digit, font=codex.font(DIGIT_SIZE), anchor="mm",
                      fill=codex.GOLD)
            end = start

    if level == 3:
        total = sum(lit_values)
        sum_text = " + ".join(map(str, lit_values)) + f" = {total}" if lit_values else "= 0"
        draw.text((width // 2, height - 55), sum_text, font=codex.font(SUM_SIZE), anchor="mm",
                  fill=codex.GOLD)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("bits", help="a string of 0s and 1s, e.g. 01000001")
    parser.add_argument("--labels", choices=LEVELS, default="none")
    parser.add_argument("--group", type=int, choices=(2, 3, 4),
                        help="split into groups of N bits, each with its digit beneath")
    args = parser.parse_args()
    if not args.bits or set(args.bits) - {"0", "1"} or len(args.bits) > 16:
        parser.error("bits must be 1 to 16 characters, each 0 or 1")
    if args.group and args.labels == "value":
        parser.error("--group can't be combined with --labels value")

    name = (f"byte-{args.bits}" + ("" if args.labels == "none" else f"-{args.labels}")
            + (f"-group{args.group}" if args.group else ""))
    print(codex.save(draw(args.bits, args.labels, args.group), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
