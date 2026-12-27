"""A wireless router's sticker, with invented example values.

    python diagrams/router_sticker.py

The maker and every value are made up. The maker, the default name's form, and the
default sign-in match the game "Open the Office's Wi-Fi" (theme/games/openwifi.js).

Writes images/diagrams/router-sticker.webp.
"""

from PIL import ImageDraw

import codex

ROWS = [
    ("Settings page", "192.168.1.1"),
    ("User name", "admin"),
    ("Password", "admin"),
    ("Network name", "LinkBox-4F2A"),
]


def draw():
    canvas = codex.card(1200, 840)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([40, 40, 1160, 800], radius=36, fill=codex.PARCHMENT, outline=codex.PLUM, width=8)
    d.text((95, 125), "LinkBox AX3000", font=codex.font(80), anchor="lm", fill=codex.PLUM)
    d.text((1105, 125), "example", font=codex.font(48), anchor="rm", fill=codex.OAK)
    d.line([95, 195, 1105, 195], fill=codex.PLUM, width=6)
    for i, (name, value) in enumerate(ROWS):
        y = 280 + i * 130
        d.text((95, y), name, font=codex.font(56), anchor="lm", fill=codex.OAK)
        d.text((520, y), value, font=codex.font(72), anchor="lm", fill=codex.PLUM)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "router-sticker").relative_to(codex.ROOT))
