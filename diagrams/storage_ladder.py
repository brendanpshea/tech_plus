"""How big is that? Typical file and device sizes on one log scale, from bytes to petabytes.

    python diagrams/storage_ladder.py

The band across the middle is the scale: each unit is 1,000 times the one before, so
the units sit evenly spaced. Everyday things hang above and below it at their typical
sizes, each marked with a stock sprite. Sizes are typical and rounded; real files vary
(a photo depends on the camera, a movie on its resolution).

Writes images/diagrams/storage-ladder.webp.
"""

from math import log10

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 760
LEFT, RIGHT = 110, 1490
DECADES = 16.2                     # the scale runs from 1 byte to a little past 1 PB
BAND_TOP, BAND_BOTTOM = 345, 415
RAISED = (59, 58, 85)
UNITS = ["B", "KB", "MB", "GB", "TB", "PB"]

# (sprite, label, size label, bytes, above the band?, label nudge in px)
ITEMS = [
    ("e-reader", "A page of text", "about 3 KB", 3e3, True, 0),
    ("smartphone", "A phone photo", "about 3 MB", 3e6, False, 0),
    ("headset", "A song", "about 4 MB", 4e6, True, 0),
    ("monitor", "An HD movie", "about 4 GB", 4e9, False, -15),
    ("game-console", "A big video game", "about 100 GB", 1e11, True, 0),
    ("laptop", "A laptop drive", "about 1 TB", 1e12, False, 55),
    ("server-rack", "A data center", "petabytes", 5e15, True, 0),
]


def x_of(n_bytes):
    return LEFT + (RIGHT - LEFT) * log10(n_bytes) / DECADES


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    d.rounded_rectangle([LEFT - 50, BAND_TOP, RIGHT + 60, BAND_BOTTOM], radius=16, fill=RAISED)
    middle = (BAND_TOP + BAND_BOTTOM) // 2
    for i, unit in enumerate(UNITS):
        x = x_of(1000 ** i)
        d.text((x, middle), unit, font=codex.font(44), anchor="mm", fill=codex.GOLD)
        if i:
            codex.times_text(d, (x - (x - x_of(1000 ** (i - 1))) / 2, middle), "1,000", 26)

    for sprite, label, size, n_bytes, above, nudge in ITEMS:
        x = x_of(n_bytes)
        icon = codex.fit(codex.sprite(sprite), 120, 100)
        if above:
            icon_y, label_y = 110, 200
            d.line([x, 268, x, BAND_TOP], fill=codex.SLATE, width=3)
            dot_y = BAND_TOP
        else:
            icon_y, label_y = 545, 635
            d.line([x, BAND_BOTTOM, x, 485], fill=codex.SLATE, width=3)
            dot_y = BAND_BOTTOM
        d.ellipse([x - 9, dot_y - 9, x + 9, dot_y + 9], fill=codex.CYAN)
        codex.place(canvas, icon, (int(x), icon_y), shadow=False)
        d.text((x + nudge, label_y), label, font=codex.font(32), anchor="mm", fill=codex.PARCHMENT)
        d.text((x + nudge, label_y + 40), size, font=codex.font(32), anchor="mm", fill=codex.GOLD)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "storage-ladder").relative_to(codex.ROOT))
