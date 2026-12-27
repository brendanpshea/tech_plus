"""The small office of Lecture 13, seen from above: a front room, a back room, one wall.

    python diagrams/office_plan.py             # the job: desks, printer, microwave, no router yet
    python diagrams/office_plan.py --place     # four places for the access point, one of them good
    python diagrams/office_plan.py --signal    # the signal fading through the wall, and two rivals
    python diagrams/office_plan.py --printer   # the printer on the network, and a laptop that is not

Not to scale, and not real radio physics: the fading shows the idea only.

Writes images/diagrams/office-plan.webp, or office-plan-<view>.webp.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1400, 900
LEFT, TOP, RIGHT, BOTTOM = 40, 100, 1360, 860
WALL = 700
FLOOR = (60, 59, 86)
DESKS = [(190, 270), (430, 270), (190, 690), (850, 270), (1090, 270), (850, 690)]
PRINTER, MICROWAVE = (1240, 480), (1190, 730)


def rooms(d, names=True):
    d.rectangle([LEFT, TOP, RIGHT, BOTTOM], fill=FLOOR, outline=codex.PARCHMENT, width=10)
    d.rectangle([WALL - 10, TOP, WALL + 10, BOTTOM], fill=codex.PARCHMENT)
    d.rectangle([WALL - 10, 500, WALL + 10, 620], fill=FLOOR)              # the way through
    d.rectangle([LEFT - 5, 440, LEFT + 6, 560], fill=codex.OAK)            # the front door
    if names:
        for text, x in (("Front room", 370), ("Back room", 1030)):
            d.text((x, 50), text, font=codex.font(56), anchor="mm", fill=codex.GOLD)


def words(canvas, text, center, size=44, fill=codex.PARCHMENT):
    d = ImageDraw.Draw(canvas)
    d.text(center, text, font=codex.font(size), anchor="mm", fill=fill)


def put(canvas, name, center, size):
    codex.place(canvas, codex.fit(codex.sprite(name), size, size), center, shadow=False)


def microwave(d, center):
    x, y = center
    d.rounded_rectangle([x - 75, y - 45, x + 75, y + 45], radius=10, fill=codex.SLATE, outline=codex.PLUM, width=5)
    d.rectangle([x - 60, y - 30, x + 25, y + 30], fill=codex.PLUM)
    for i in range(3):
        d.ellipse([x + 42, y - 30 + i * 22, x + 56, y - 16 + i * 22], fill=codex.PARCHMENT)


def ring(canvas, center, radius, color, alpha=255, width=9, box=None):
    """A circle, drawn only inside `box` so it can fade on the far side of a wall."""
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    x, y = center
    ImageDraw.Draw(layer).ellipse([x - radius, y - radius, x + radius, y + radius], outline=color + (alpha,), width=width)
    if box:
        keep = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        keep.paste(layer.crop(box), box[:2])
        layer = keep
    canvas.alpha_composite(layer)


def base(desks=DESKS, printer=True, oven=True):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    rooms(d)
    for spot in desks:
        put(canvas, "laptop", spot, 150)
    if printer:
        put(canvas, "printer", PRINTER, 140)
    if oven:
        microwave(d, MICROWAVE)
    return canvas, d


def the_job():
    canvas, _ = base()
    words(canvas, "Printer", (1240, 590))
    words(canvas, "Microwave", (1190, 815))
    words(canvas, "Router: where?", (440, 560), 56, codex.CYAN)
    words(canvas, "Front door", (180, 500))
    return canvas


def the_places():
    canvas, d = base(desks=[], printer=False)
    marks = [  # letter, words, center, good?
        ("A", ["on the floor,", "by the door"], (170, 300), False),
        ("B", ["in a shut", "cupboard"], (170, 640), False),
        ("C", ["on a high shelf,", "near the middle"], (520, 300), True),
        ("D", ["beside the", "microwave"], (920, 640), False),
    ]
    for letter, lines, (x, y), good in marks:
        color = codex.MOSS if good else codex.EMBER
        d.ellipse([x - 62, y - 62, x + 62, y + 62], fill=codex.INDIGO, outline=color, width=11)
        d.text((x, y), letter, font=codex.font(76), anchor="mm", fill=codex.PARCHMENT)
        if good:
            d.line([(x + 82, y), (x + 104, y + 26), (x + 146, y - 34)], fill=color, width=15)
        else:
            codex.times(d, (x + 108, y), 26, fill=color, width=14)
        for i, line in enumerate(lines):
            words(canvas, line, (x + (20 if not good else 0), y + 98 + i * 52))
    return canvas


def the_signal():
    canvas, d = base(desks=[(560, 700), (1090, 270)], printer=False)
    ap = (330, 440)
    front, back = (LEFT + 10, TOP + 10, WALL - 10, BOTTOM - 10), (WALL + 10, TOP + 10, RIGHT - 10, BOTTOM - 10)
    for radius, alpha in ((130, 255), (220, 210), (310, 165), (400, 125)):
        ring(canvas, ap, radius, codex.CYAN, alpha, 11, front)
    for radius, alpha in ((490, 95), (620, 60), (750, 38)):
        ring(canvas, ap, radius, codex.CYAN, alpha, 9, back)
    for radius in (115, 170):
        ring(canvas, MICROWAVE, radius, codex.EMBER, 255, 9, back)
        ring(canvas, (RIGHT, 440), radius, codex.VIOLET, 255, 9, back)
    put(canvas, "router", ap, 170)
    codex.label(canvas, "Access point", (330, 575), 48)
    codex.label(canvas, "strong", (560, 805), 48, codex.CYAN)
    codex.label(canvas, "weak", (1090, 372), 48, codex.CYAN)
    codex.label(canvas, "Microwave", (1190, 810), 48, codex.EMBER)
    codex.label(canvas, "Neighbor's Wi-Fi", (1130, 470), 44, (190, 160, 250))
    codex.label(canvas, "wall", (WALL, 200), 48)
    return canvas


def the_printer():
    desks = [(190, 270), (190, 690), (850, 240)]
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    rooms(d)
    router, printer = (480, 460), (1130, 460)
    for spot in desks:
        codex.dashed(d, spot, router, codex.CYAN, width=9, dash=26, gap=16)
    codex.dashed(d, router, printer, codex.CYAN, width=9, dash=26, gap=16)
    for spot in desks:
        put(canvas, "laptop", spot, 160)
    put(canvas, "router", router, 170)
    put(canvas, "printer", printer, 210)
    codex.label(canvas, "Router lends addresses", (400, 590), 46)
    codex.label(canvas, "Printer", (1130, 300), 50)
    codex.label(canvas, "192.168.1.40", (1130, 598), 60, codex.GOLD)
    put(canvas, "laptop", (860, 740), 160)
    d.rounded_rectangle([735, 645, 1330, 845], radius=24, outline=codex.EMBER, width=8)
    words(canvas, "Guest network:", (1140, 715), 46)
    words(canvas, "cannot reach it", (1140, 775), 46)
    return canvas


VIEWS = {"place": the_places, "signal": the_signal, "printer": the_printer}


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    for view in VIEWS:
        parser.add_argument(f"--{view}", dest="view", action="store_const", const=view)
    view = parser.parse_args().view
    canvas = VIEWS[view]() if view else the_job()
    print(codex.save(canvas, f"office-plan-{view}" if view else "office-plan").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
