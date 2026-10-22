"""Why a "1 TB" drive shows 931 GB: the same bytes, measured with two sizes of gigabyte.

    python diagrams/drive_capacity.py              # a 1 TB drive
    python diagrams/drive_capacity.py --gb 500     # a 500 GB drive

Both bars are the same length, because they are the same bytes. The top bar is cut
into 100 GB blocks the way drive makers count (1 GB = 1,000,000,000 bytes); the bottom
one into 100 GB blocks the way Windows counts (1 GB = 1,073,741,824 bytes, properly
called a gibibyte, GiB). Windows's blocks are about 7% bigger, so fewer of them fit.

Writes images/diagrams/drive-capacity-<gb>gb.webp.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 600
BAR_LEFT, BAR_RIGHT, BAR_HEIGHT = 620, 1540, 70
DECIMAL_GB, BINARY_GB = 10 ** 9, 2 ** 30


def bar(d, top, n_bytes, unit, color):
    """A bar of n_bytes cut into blocks of 100 units, the last one partial."""
    blocks = n_bytes / (100 * unit)
    width = (BAR_RIGHT - BAR_LEFT) / (n_bytes / (100 * DECIMAL_GB))   # px per decimal block
    block = width * unit / DECIMAL_GB
    x, left = BAR_LEFT, blocks
    while left > 1e-9:
        w = block * min(1, left)
        d.rounded_rectangle([x + 2, top, x + w - 2, top + BAR_HEIGHT], radius=6, fill=color)
        x, left = x + w, left - 1


def draw(gb):
    n_bytes = gb * DECIMAL_GB
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    d.text((WIDTH // 2, 50), f"The same {n_bytes:,} bytes, counted two ways", font=codex.font(48),
           anchor="mm", fill=codex.PARCHMENT)

    rows = [
        (140, "On the box", "1 GB = 1,000,000,000 bytes", DECIMAL_GB, codex.GOLD),
        (330, "In Windows", "1 GB = 1,073,741,824 bytes", BINARY_GB, codex.CYAN),
    ]
    for top, title, rule, unit, color in rows:
        middle = top + BAR_HEIGHT // 2
        d.text((50, middle - 24), title, font=codex.font(52), anchor="lm", fill=codex.PARCHMENT)
        d.text((50, middle + 30), rule, font=codex.font(34), anchor="lm", fill=codex.SLATE)
        bar(d, top, n_bytes, unit, color)
        total = n_bytes / unit
        d.text((BAR_RIGHT, top + BAR_HEIGHT + 40), f"= {total:,.0f} GB", font=codex.font(52),
               anchor="rm", fill=codex.PARCHMENT)

    d.text((WIDTH // 2, 548), "Each block is 100 GB. Windows's GB is about 7% bigger, so fewer fit.",
           font=codex.font(40), anchor="mm", fill=codex.SLATE)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--gb", type=int, default=1000, help="the drive's size as sold, in GB")
    args = parser.parse_args()
    print(codex.save(draw(args.gb), f"drive-capacity-{args.gb}gb").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
