"""One fiber run to a far room: a module at each end, and a small switch in the room.

    python diagrams/fiber_run.py

Writes images/diagrams/fiber-run.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1200, 1000
BODY, DARK = (92, 104, 126), (33, 32, 50)


def switch(d, x, y):
    """A switch with four copper ports and one SFP slot at the right, a module in it."""
    d.rounded_rectangle([x - 230, y - 55, x + 230, y + 55], radius=14, fill=BODY, outline=codex.PLUM, width=5)
    for i in range(4):
        left = x - 205 + i * 62
        d.rectangle([left, y - 18, left + 46, y + 26], fill=DARK)
    d.rectangle([x + 80, y - 32, x + 200, y + 32], fill=(174, 182, 196), outline=codex.CYAN, width=5)
    for dx in (110, 170):
        d.ellipse([x + dx - 14, y - 14, x + dx + 14, y + 14], fill=codex.CYAN)


def main():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    text = lambda pos, words, size, color, anchor="mm": d.text(pos, words, font=codex.font(size), anchor=anchor, fill=color)
    x, top, low = 360, 200, 640
    text((60, 80), "Server cupboard: main switch", 54, codex.PARCHMENT, "lm")
    d.line([x + 140, top + 32, x + 140, low - 32], fill=codex.CYAN, width=12)
    switch(d, x, top)
    switch(d, x, low)
    text((640, top), "module in an SFP slot", 50, codex.CYAN, "lm")
    text((640, low), "module in an SFP slot", 50, codex.CYAN, "lm")
    text((550, 420), "one fiber cable", 50, codex.GOLD, "lm")
    text((60, 535), "Far room: small switch", 42, codex.PARCHMENT, "lm")
    for i, name in enumerate(("desktop-tower", "desktop-tower", "printer")):
        cx = 180 + i * 260
        port = x - 182 + i * 62
        d.line([port, low + 26, port, low + 90 + (2 - i) * 22, cx, low + 90 + (2 - i) * 22, cx, 800], fill=codex.MOSS, width=8, joint="curve")
        codex.place(canvas, codex.fit(codex.sprite(name), 160, 150), (cx, 860), shadow=False)
    text((870, 860), "copper cables", 46, codex.MOSS, "lm")
    print(codex.save(canvas, "fiber-run").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
