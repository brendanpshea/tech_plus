"""Place value in any base: each digit, the place it sits in, and what it's worth.

    python diagrams/place_value.py 3507             # decimal
    python diagrams/place_value.py 2F --base 16     # hexadecimal: 2 x 16 + 15 x 1 = 47
    python diagrams/place_value.py 101101 --base 2

Columns run from the highest place on the left to the ones place on the right. Rows,
top to bottom: the place written as a power of the base, its value, the digit (hex
letters show their value beside it), and the digit times the place. The bottom line adds
up the column totals.

Writes images/diagrams/place-value-<number>-base<base>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

DIGITS = "0123456789ABCDEF"
RAISED = (59, 58, 85)          # the slides' raised-panel indigo


def power(draw, center, base, exponent, size):
    """base^exponent with the exponent drawn small and raised, centered on `center`."""
    big, small = codex.font(size), codex.font(int(size * 0.62))
    base_w = draw.textlength(str(base), font=big)
    exp_w = draw.textlength(str(exponent), font=small)
    left = center[0] - (base_w + exp_w + 2) / 2
    draw.text((left, center[1]), str(base), font=big, anchor="lm", fill=codex.SLATE)
    draw.text((left + base_w + 2, center[1] - size * 0.32), str(exponent), font=small,
              anchor="lm", fill=codex.SLATE)


def times(draw, center, half):
    """A multiplication sign, drawn because the built-in font has no glyph for it."""
    x, y = center
    draw.line([x - half, y - half, x + half, y + half], fill=codex.SLATE, width=4)
    draw.line([x - half, y + half, x + half, y - half], fill=codex.SLATE, width=4)


def draw(number, base):
    n = len(number)
    label_w, col_w, margin = 330, max(170, min(300, 1200 // n)), 60
    width = margin * 2 + label_w + col_w * n
    rows = {"power": 62, "place": 140, "digit": 262, "worth": 392, "sum": 492}
    height = 552
    canvas = codex.card(width, height)
    d = ImageDraw.Draw(canvas)

    for key, text, indent in (("place", "place value", 0), ("digit", "digit", 38),
                              ("worth", "= worth", 0)):
        d.text((margin + indent, rows[key]), text, font=codex.font(40), anchor="lm",
               fill=codex.SLATE)
    times(d, (margin + 12, rows["digit"] + 2), 10)

    worths = []
    for i, ch in enumerate(number):
        exponent = n - 1 - i
        place = base ** exponent
        value = DIGITS.index(ch)
        worth = value * place
        worths.append(worth)
        x = margin + label_w + col_w * i + col_w // 2

        power(d, (x, rows["power"]), base, exponent, 38)
        d.text((x, rows["place"]), f"{place:,}", font=codex.font(50), anchor="mm",
               fill=codex.PARCHMENT)
        box = 52
        d.rounded_rectangle([x - box, rows["digit"] - box, x + box, rows["digit"] + box],
                            radius=14, fill=RAISED)
        d.text((x, rows["digit"]), ch, font=codex.font(80), anchor="mm",
               fill=codex.CYAN if value else codex.SLATE)
        if value > 9:
            d.text((x + box + 12, rows["digit"]), f"= {value}", font=codex.font(36),
                   anchor="lm", fill=codex.SLATE)
        d.text((x, rows["worth"]), f"{worth:,}", font=codex.font(54), anchor="mm",
               fill=codex.GOLD if worth else codex.SLATE)

    d.line([margin + label_w, rows["worth"] + 44, width - margin, rows["worth"] + 44],
           fill=codex.SLATE, width=3)
    total = " + ".join(f"{w:,}" for w in worths) + f" = {sum(worths):,}"
    size = 54
    while d.textlength(total, font=codex.font(size)) > width - 2 * margin and size > 28:
        size -= 2
    columns_mid = margin + label_w + col_w * n // 2
    half = d.textlength(total, font=codex.font(size)) / 2
    x = columns_mid if columns_mid + half <= width - margin else width - margin - half
    d.text((x, rows["sum"]), total, font=codex.font(size), anchor="mm", fill=codex.GOLD)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("number", help="the digits, e.g. 3507 or 2F")
    parser.add_argument("--base", type=int, default=10, choices=(2, 8, 10, 16))
    args = parser.parse_args()
    number = args.number.upper()
    if not number or any(ch not in DIGITS[:args.base] for ch in number) or len(number) > 8:
        parser.error(f"number must be 1 to 8 digits of base {args.base}")

    name = f"place-value-{number}-base{args.base}"
    print(codex.save(draw(number, args.base), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
