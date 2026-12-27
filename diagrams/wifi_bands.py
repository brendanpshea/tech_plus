"""Three Wi-Fi bands as three rings around one access point: farther, or faster.

    python diagrams/wifi_bands.py

The rings compare the bands; they are not measured distances.

Writes images/diagrams/wifi-bands.webp.
"""

from PIL import ImageDraw

import codex

BANDS = [  # name, words, radius, outline, fill
    ("2.4 GHz", "farthest, slowest", 590, codex.GOLD, (56, 52, 72)),
    ("5 GHz", "faster, shorter reach", 420, codex.CYAN, (52, 66, 92)),
    ("6 GHz", "fastest, shortest reach", 250, codex.MOSS, (54, 84, 92)),
]


def draw():
    canvas = codex.card(1240, 1240)
    d = ImageDraw.Draw(canvas)
    x, y = 620, 620
    for _, _, r, outline, fill in BANDS:
        d.ellipse([x - r, y - r, x + r, y + r], fill=fill, outline=outline, width=11)
    codex.place(canvas, codex.fit(codex.sprite("router"), 170, 130), (x, y + 70), shadow=False)
    for (name, words, r, outline, _), top in zip(BANDS, (95, 265, 440)):
        d.text((x, top), name, font=codex.font(68), anchor="mm", fill=outline)
        first, second = words.split(", ")
        size = 46
        d.text((x, top + 60), words if r > 300 else first, font=codex.font(size), anchor="mm", fill=codex.PARCHMENT)
        if r <= 300:
            d.text((x, top + 112), second, font=codex.font(size), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "wifi-bands").relative_to(codex.ROOT))
