"""Four sizes of network, nested: PAN inside LAN inside MAN inside WAN.

    python diagrams/network_sizes.py

Writes images/diagrams/network-sizes.webp.
"""

from PIL import ImageDraw

import codex

RINGS = [  # name, area, box, fill, outline
    ("WAN", "a country, or the world", (20, 20, 1280, 980), (45, 44, 66), codex.VIOLET),
    ("MAN", "a city", (80, 215, 1220, 940), (54, 53, 78), codex.GOLD),
    ("LAN", "a home, an office, a building", (140, 410, 1160, 900), (63, 62, 91), codex.MOSS),
    ("PAN", "around one person", (200, 605, 1100, 860), (73, 72, 105), codex.CYAN),
]


def draw():
    canvas = codex.card(1300, 1000)
    d = ImageDraw.Draw(canvas)
    for name, area, box, fill, outline in RINGS:
        d.rounded_rectangle(box, radius=34, fill=fill, outline=outline, width=7)
        x, y = box[0] + 45, box[1] + 62
        d.text((x, y), name, font=codex.font(76), anchor="lm", fill=outline)
        d.text((x + 205, y), area, font=codex.font(52), anchor="lm", fill=codex.PARCHMENT)
    phone = codex.fit(codex.sprite("smartphone"), 110, 125)
    headset = codex.fit(codex.sprite("headset"), 130, 125)
    codex.place(canvas, phone, (430, 780), shadow=False)
    codex.place(canvas, headset, (800, 780), shadow=False)
    codex.dotted(d, (510, 780), (715, 780), codex.CYAN, radius=7, gap=30)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "network-sizes").relative_to(codex.ROOT))
