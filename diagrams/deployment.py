"""Three deployment models: on premises, cloud, and hybrid.

    python diagrams/deployment.py

Writes images/diagrams/deployment.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1800, 640
RAISED = (59, 58, 85)


def building(canvas, box, color, title):
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle(box, radius=20, fill=RAISED, outline=color, width=7)
    d.text(((box[0] + box[2]) // 2, box[1] + 42), title, font=codex.font(36), anchor="mm", fill=codex.PARCHMENT)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    rack = lambda size: codex.fit(codex.sprite("server-rack"), size, size)
    for i, name in enumerate(("On premises", "Cloud", "Hybrid")):
        d.text((300 + i * 600, 580), name, font=codex.font(60), anchor="mm", fill=codex.GOLD)
        if i:
            d.line([i * 600, 40, i * 600, 600], fill=RAISED, width=5)

    building(canvas, [100, 60, 500, 510], codex.OAK, "your building")
    codex.place(canvas, rack(300), (300, 325), shadow=False)
    building(canvas, [700, 60, 1100, 510], codex.CYAN, "the provider's")
    for x in (800, 1000):
        codex.place(canvas, rack(175), (x, 325), shadow=False)

    d.line([1450, 325, 1550, 325], fill=codex.CYAN, width=12)
    building(canvas, [1225, 60, 1470, 510], codex.OAK, "yours")
    building(canvas, [1530, 60, 1775, 510], codex.CYAN, "provider's")
    codex.place(canvas, rack(210), (1347, 325), shadow=False)
    codex.place(canvas, rack(210), (1652, 325), shadow=False)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "deployment").relative_to(codex.ROOT))
