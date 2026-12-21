"""Break-even: a one-time price against a monthly subscription, month by month.

    python diagrams/breakeven.py                    # slide 23's example: $180 against $7.99 a month
    python diagrams/breakeven.py --once 240 --monthly 11.99 --months 36

The one-time price is a flat line; the subscription's total rises by the monthly price
each month, drawn as a step at each payment. The first month in which the subscription
has cost more is marked. The prices are illustrative, not any product's.

Writes images/diagrams/breakeven.webp (or breakeven-<once>-<monthly>.webp).
"""

import argparse
import math

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1500, 900
LEFT, RIGHT, TOP, BOTTOM = 190, 1440, 70, 740
RAISED = (59, 58, 85)


def draw(once, monthly, months):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    month = math.floor(once / monthly) + 1
    top_value = 50 * math.ceil(max(once, monthly * months) * 1.1 / 50)
    sx = lambda m: LEFT + (RIGHT - LEFT) * m / months
    sy = lambda v: BOTTOM - (BOTTOM - TOP) * v / top_value

    # Axes and grid.
    for v in range(0, int(top_value) + 1, 50):
        d.line([LEFT, sy(v), RIGHT, sy(v)], fill=RAISED, width=2)
        d.text((LEFT - 18, sy(v)), f"${v}", font=codex.font(36), fill=codex.SLATE, anchor="rm")
    for m in range(0, months + 1, 6):
        d.text((sx(m), BOTTOM + 34), str(m), font=codex.font(36), fill=codex.SLATE, anchor="mm")
    d.text(((LEFT + RIGHT) / 2, BOTTOM + 95), "Months", font=codex.font(42), fill=codex.PARCHMENT, anchor="mm")
    d.line([LEFT, TOP, LEFT, BOTTOM, RIGHT, BOTTOM], fill=codex.SLATE, width=4)

    # The one-time price: flat from month 1.
    d.line([sx(0), sy(once), sx(months), sy(once)], fill=codex.GOLD, width=9)
    # The subscription: a step at each monthly payment.
    points = [(sx(0), sy(0))]
    for m in range(1, months + 1):
        points += [(sx(m - 1), sy(monthly * m)), (sx(m), sy(monthly * m))]
    d.line(points, fill=codex.CYAN, width=7, joint="curve")

    # Labels for the two lines.
    d.text((sx(1), sy(once) - 40), f"One-time purchase: ${once:,.0f}", font=codex.font(42), fill=codex.GOLD, anchor="lm")
    d.text((sx(months * 0.3), sy(top_value * 0.08)), f"Subscription: ${monthly:.2f} a month",
           font=codex.font(40), fill=codex.CYAN, anchor="lm")

    # The break-even month.
    x, y = sx(month - 0.5), sy(monthly * month)
    d.ellipse([x - 16, y - 16, x + 16, y + 16], outline=codex.EMBER, width=6)
    d.line([x, y + 18, x, BOTTOM], fill=codex.EMBER, width=4)
    face = codex.font(42)
    d.text((x - 30, sy(top_value * 0.86)), f"Month {month}: ${monthly * month:,.2f}", font=face, fill=codex.EMBER, anchor="rm")
    d.line([x - 24, sy(top_value * 0.86), x, y - 18], fill=codex.EMBER, width=4)
    return canvas, month


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--once", type=float, default=180)
    parser.add_argument("--monthly", type=float, default=7.99)
    parser.add_argument("--months", type=int, default=30)
    args = parser.parse_args()
    image, month = draw(args.once, args.monthly, args.months)
    default = args.once == 180 and args.monthly == 7.99
    name = "breakeven" if default else f"breakeven-{args.once:g}-{args.monthly:g}"
    print(codex.save(image, name).relative_to(codex.ROOT), "break-even month:", month)


if __name__ == "__main__":
    main()
