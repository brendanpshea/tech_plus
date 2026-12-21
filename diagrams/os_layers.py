"""The operating system in the middle: you, apps, the OS, drivers, and hardware as layers.

    python diagrams/os_layers.py                   # all layers
    python diagrams/os_layers.py --highlight os    # the OS lit, the rest dimmed

One request goes down the left side ("save this file") and the result comes back up the
right side, each hop labeled with what it carries. It extends Lecture 6's driver stack
(device_talk.py --part stack) upward to the person and downward to the hardware.

Writes images/diagrams/os-layers.webp, or os-layers-os.webp with --highlight os.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 1000
RAISED = (59, 58, 85)
BOX_LEFT, BOX_RIGHT = 520, 1080
DOWN_X, UP_X = 470, 1130
TOP, BOX_H, GAP = 50, 112, 80
LAYERS = [  # (key, name)
    ("you", "You"),
    ("apps", "Apps"),
    ("os", "Operating system"),
    ("drivers", "Drivers"),
    ("hardware", "Hardware"),
]
HOPS = [  # (down label, up label), one per gap between layers
    ("click Save", "“Saved” on screen"),
    ("save this file", "the file is saved"),
    ("write these blocks", "blocks written"),
    ("device commands", "done"),
]


def fade(color, lit):
    return color if lit else tuple(round(c * 0.3 + b * 0.7) for c, b in zip(color, codex.INDIGO))


def arrow(d, start, end, fill, width=10, head=24):
    (x0, y0), (x1, y1) = start, end
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    ux, uy = (x1 - x0) / length, (y1 - y0) / length
    bx, by = x1 - ux * head, y1 - uy * head
    d.line([x0, y0, bx, by], fill=fill, width=width)
    d.polygon([(x1, y1), (bx - uy * head * 0.6, by + ux * head * 0.6),
               (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=fill)


def draw(highlight=None):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    lit = lambda key: highlight is None or key == highlight

    for i, (key, name) in enumerate(LAYERS):
        top = TOP + i * (BOX_H + GAP)
        box = [BOX_LEFT, top, BOX_RIGHT, top + BOX_H]
        if key == "os":
            d.rounded_rectangle(box, radius=20, fill=fade(RAISED, lit(key)),
                                outline=fade(codex.GOLD, lit(key)), width=6)
        else:
            d.rounded_rectangle(box, radius=20, fill=fade(RAISED, lit(key)))
        d.text(((BOX_LEFT + BOX_RIGHT) // 2, top + BOX_H // 2), name, font=codex.font(46),
               anchor="mm", fill=fade(codex.GOLD if key == "os" else codex.PARCHMENT, lit(key)))

    # The hardware layer shows two devices the OS manages, faded with their layer.
    hw_top = TOP + 4 * (BOX_H + GAP)
    for name, x in (("ssd", 590), ("printer", 1010)):
        sprite = codex.fit(codex.sprite(name), 90, 80)
        if not lit("hardware"):
            sprite.putalpha(sprite.getchannel("A").point(lambda a: a * 3 // 10))
        codex.place(canvas, sprite, (x, hw_top + BOX_H // 2), shadow=False)

    # Labels sit outside the arrows: the request on the left, the result on the right.
    d.text((DOWN_X + 20, TOP - 4), "Request", font=codex.font(36), anchor="rs", fill=fade(codex.CYAN, highlight is None))
    d.text((UP_X - 20, TOP - 4), "Result", font=codex.font(36), anchor="ls", fill=fade(codex.GOLD, highlight is None))
    for i, (down, up) in enumerate(HOPS):
        top = TOP + i * (BOX_H + GAP) + BOX_H
        bottom = top + GAP
        near_os = highlight is None or i in (1, 2)
        arrow(d, (DOWN_X, top - 30), (DOWN_X, bottom + 30), fade(codex.CYAN, near_os))
        arrow(d, (UP_X, bottom + 30), (UP_X, top - 30), fade(codex.GOLD, near_os))
        mid = (top + bottom) // 2
        d.text((DOWN_X - 28, mid), down, font=codex.font(38), anchor="rm", fill=fade(codex.PARCHMENT, near_os))
        d.text((UP_X + 28, mid), up, font=codex.font(38), anchor="lm", fill=fade(codex.PARCHMENT, near_os))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=[key for key, _ in LAYERS])
    args = parser.parse_args()
    name = "os-layers" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
