"""A web color's hex code split into its three bytes: red, green, and blue.

    python diagrams/hex_colors.py                 # this course's crystal cyan, #4CD3E6
    python diagrams/hex_colors.py --code FF8800

A web color #RRGGBB is three bytes, each written as two hex digits: how much red,
green, and blue light to mix, from 00 (none) to FF (255, full). The diagram shows the
code, each byte with its decimal value and a meter of how full it is, and the color.

Writes images/diagrams/hex-color-<code>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 470
CHANNELS = (("red", codex.EMBER), ("green", codex.MOSS), ("blue", (84, 120, 236)))
EDGE = (96, 95, 128)


def rgb(code):
    return tuple(int(code[i:i + 2], 16) for i in (0, 2, 4))


def draw(code):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    d.text((215, 215), f"#{code}", font=codex.font(76), anchor="mm", fill=codex.PARCHMENT)
    for i, ((name, color), value) in enumerate(zip(CHANNELS, rgb(code))):
        x = 590 + 250 * i
        d.text((x, 60), name, font=codex.font(40), anchor="mm", fill=codex.SLATE)
        d.text((x, 150), code[2 * i:2 * i + 2], font=codex.font(88), anchor="mm", fill=color)
        d.text((x, 260), f"= {value}", font=codex.font(60), anchor="mm", fill=codex.GOLD)
        left, right, top = x - 100, x + 100, 325
        d.rounded_rectangle([left, top, right, top + 38], radius=8, outline=EDGE, width=3)
        if value:
            d.rounded_rectangle([left + 5, top + 5, left + 5 + (right - left - 10) * value / 255,
                                 top + 33], radius=5, fill=color)
        d.text((x, 410), "of 255", font=codex.font(36), anchor="mm", fill=codex.SLATE)

    d.line([1170, 215, 1290, 215], fill=codex.PARCHMENT, width=6)
    d.polygon([(1312, 215), (1284, 197), (1284, 233)], fill=codex.PARCHMENT)
    d.rounded_rectangle([1340, 100, 1570, 330], radius=22, fill=rgb(code), outline=EDGE, width=3)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--code", default="4CD3E6", help="six hex digits, e.g. FF8800")
    args = parser.parse_args()
    code = args.code.lstrip("#").upper()
    if len(code) != 6 or any(ch not in "0123456789ABCDEF" for ch in code):
        parser.error("--code must be six hex digits, e.g. 4CD3E6")
    print(codex.save(draw(code), f"hex-color-{code}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
