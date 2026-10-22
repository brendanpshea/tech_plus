"""The memory ladder: from small and fast at the top to big and cheap at the bottom.

    python diagrams/memory_ladder.py

Four bands, widening toward the bottom as capacity grows: cache (inside the CPU),
RAM, SSD, and hard drive. Arrows at the sides give the trade (faster and costlier per
gigabyte going up; bigger and cheaper per gigabyte going down), and a dashed line
splits the volatile memory, which forgets without power, from the non-volatile
storage below it. Capacities are words, not numbers, since they change every year.

Writes images/diagrams/memory-ladder.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 820
CENTER = 800
BANDS = [                                    # name, what it is, typical size
    ("Cache", "inside the CPU", "megabytes"),
    ("RAM", "the working space", "gigabytes"),
    ("SSD", "flash storage", "hundreds of GB to TBs"),
    ("Hard drive", "spinning disks", "terabytes"),
]
TOP, BAND_H, GAP = 120, 140, 14
RAISED = (59, 58, 85)


def arrow(d, x, y0, y1, fill, width=8, head=24):
    d.line([x, y0, x, y1], fill=fill, width=width)
    sign = 1 if y1 > y0 else -1
    d.polygon([(x, y1 + sign * head), (x - head * 0.7, y1), (x + head * 0.7, y1)], fill=fill)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    for i, (name, what, size) in enumerate(BANDS):
        top = TOP + i * (BAND_H + GAP)
        half_top, half_bottom = 190 + i * 85, 235 + i * 85
        d.polygon([(CENTER - half_top, top), (CENTER + half_top, top),
                   (CENTER + half_bottom, top + BAND_H), (CENTER - half_bottom, top + BAND_H)],
                  fill=RAISED, outline=codex.SLATE)
        d.text((CENTER, top + 46), name, font=codex.font(48), anchor="mm", fill=codex.GOLD)
        d.text((CENTER, top + 100), f"{what} · {size}", font=codex.font(32), anchor="mm",
               fill=codex.PARCHMENT)

    split = TOP + 2 * BAND_H + GAP + GAP // 2              # between RAM and SSD
    codex.dashed(d, (150, split), (WIDTH - 150, split), codex.EMBER, width=4)
    d.multiline_text((WIDTH - 110, split - 16), "volatile:\nforgets without power",
                     font=codex.font(32), anchor="rd", align="right", fill=codex.PARCHMENT,
                     spacing=6)
    d.multiline_text((WIDTH - 110, split + 16), "non-volatile:\nkeeps its data",
                     font=codex.font(32), anchor="ra", align="right", fill=codex.PARCHMENT,
                     spacing=6)

    bottom = TOP + 4 * BAND_H + 3 * GAP
    arrow(d, 90, bottom, TOP + 10, codex.CYAN)
    d.text((50, 50), "faster, and costlier per gigabyte", font=codex.font(32), anchor="lm",
           fill=codex.PARCHMENT)
    arrow(d, WIDTH - 60, TOP + 10, bottom, codex.CYAN)
    d.text((WIDTH - 50, bottom + 50), "bigger, and cheaper per gigabyte", font=codex.font(32),
           anchor="rm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "memory-ladder").relative_to(codex.ROOT))
