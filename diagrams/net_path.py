"""The path from a laptop to the internet, one box at a time.

    python diagrams/net_path.py                          # the whole path
    python diagrams/net_path.py --highlight router       # one box lit, the rest dimmed
    python diagrams/net_path.py --highlight switch,ap    # two boxes lit

Under each box is what it reads: MAC addresses (switch, access point), IP addresses
(router), addresses and ports (firewall), or nothing (modem). The access point plugs
into the switch, as in the lecture and its game.

Writes images/diagrams/net-path.webp, or net-path-<boxes>.webp with --highlight.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1600, 650
TOP, LOW = 190, 480
COLUMN = {"device": 115, "switch": 400, "ap": 400, "router": 690, "firewall": 950, "modem": 1200, "internet": 1465}
NAMES = {"switch": "Switch", "ap": "Access point", "router": "Router", "firewall": "Firewall", "modem": "Modem"}
READS = {"switch": "MAC", "ap": "MAC", "router": "IP", "firewall": "IP + port", "modem": "nothing"}
BODY, DARK = (92, 104, 126), (33, 32, 50)


def fade(color, lit):
    return color if lit else tuple(round(c * 0.28 + b * 0.72) for c, b in zip(color, codex.INDIGO))


def lights(d, xs, y, lit, color=codex.CYAN, r=6):
    for x in xs:
        d.ellipse([x - r, y - r, x + r, y + r], fill=fade(color, lit))


def draw_switch(d, x, y, lit):
    d.rounded_rectangle([x - 110, y - 40, x + 110, y + 40], radius=12, fill=fade(BODY, lit), outline=fade(codex.PLUM, lit), width=4)
    for i in range(8):
        left = x - 98 + i * 25
        d.rectangle([left, y - 2, left + 19, y + 20], fill=fade(DARK, lit))
        lights(d, [left + 9], y - 18, lit, r=5)


def draw_ap(d, x, y, lit):
    for r in (80, 58, 36):
        d.arc([x - r, y - 12 - r, x + r, y - 12 + r], 215, 325, fill=fade(codex.CYAN, lit), width=8)
    d.rounded_rectangle([x - 75, y - 10, x + 75, y + 30], radius=18, fill=fade(BODY, lit), outline=fade(codex.PLUM, lit), width=4)
    lights(d, [x], y + 10, lit, r=7)


def draw_firewall(d, x, y, lit):
    left, top, w, h = x - 72, y - 66, 144, 132
    d.rectangle([left, top, left + w, top + h], fill=fade(codex.PLUM, lit))
    for row in range(4):
        edges = [0, 72, 144] if row % 2 == 0 else [0, 36, 108, 144]
        for a, b in zip(edges, edges[1:]):
            d.rectangle([left + a + 3, top + row * 33 + 3, left + b - 3, top + row * 33 + 30], fill=fade(codex.EMBER, lit))


def draw_modem(d, x, y, lit):
    d.rounded_rectangle([x - 48, y - 72, x + 48, y + 66], radius=14, fill=fade(BODY, lit), outline=fade(codex.PLUM, lit), width=4)
    for i in range(4):
        lights(d, [x], y - 46 + i * 28, lit, r=7)


def draw_cloud(d, x, y, lit):
    for dx, dy, r in ((-60, 14, 46), (0, -20, 62), (62, 12, 48), (0, 22, 48)):
        d.ellipse([x + dx - r, y + dy - r, x + dx + r, y + dy + r], fill=fade(codex.VIOLET, lit))


def sprite(canvas, name, center, size, lit):
    image = codex.fit(codex.sprite(name), size, size)
    if not lit:
        image.putalpha(image.getchannel("A").point(lambda a: a * 3 // 10))
    codex.place(canvas, image, center, shadow=False)


def draw(highlight=()):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    lit = lambda key: not highlight or key in highlight
    text = lambda pos, words, size, color, on=True: d.text(pos, words, font=codex.font(size), anchor="mm", fill=fade(color, on))

    plain = not highlight
    link = fade(codex.CYAN, plain)
    d.line([COLUMN["device"], TOP, 1330, TOP], fill=link, width=8)
    d.line([400, TOP, 400, 280], fill=link, width=8)
    codex.dashed(d, (185, LOW), (310, LOW), link, width=8)
    d.line([1255, TOP, 1400, TOP], fill=fade(codex.GOLD, plain or lit("modem")), width=14)

    sprite(canvas, "laptop", (COLUMN["device"], TOP), 190, plain)
    sprite(canvas, "smartphone", (COLUMN["device"], LOW), 130, plain)
    sprite(canvas, "router", (COLUMN["router"], TOP - 10), 210, lit("router"))
    draw_switch(d, COLUMN["switch"], TOP, lit("switch"))
    d.rectangle([330, 285, 470, 395], fill=codex.INDIGO)
    d.line([400, 380, 400, LOW - 80], fill=link, width=8)
    draw_ap(d, COLUMN["ap"], LOW + 10, lit("ap"))
    draw_firewall(d, COLUMN["firewall"], TOP, lit("firewall"))
    draw_modem(d, COLUMN["modem"], TOP, lit("modem"))
    draw_cloud(d, COLUMN["internet"], TOP, plain)

    for key, name in NAMES.items():
        y = 558 if key == "ap" else 310
        on = lit(key)
        text((COLUMN[key], y), name, 42, codex.GOLD if highlight and on else codex.PARCHMENT, on)
        text((COLUMN[key], y + 50), f"reads {READS[key]}", 36, codex.CYAN, on)
    text((COLUMN["internet"], 310), "The internet", 42, codex.PARCHMENT, plain)
    text((1328, 95), "provider’s line", 36, codex.GOLD, plain or lit("modem"))

    text((COLUMN["router"], 408), "the edge of the LAN", 34, codex.MOSS, plain or lit("router"))
    # A lit picture is cut to the part it is about, so its labels stay large on a slide.
    if highlight and set(highlight) <= {"switch", "ap"}:
        d.rectangle([530, 385, 850, 435], fill=codex.INDIGO)
        return canvas.crop((0, 40, 825, HEIGHT))
    if highlight and "ap" not in highlight:
        d.rectangle([0, 379, 530, HEIGHT], fill=codex.INDIGO)
        return canvas.crop((0, 40, WIDTH, 440))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", default="", help="boxes to light, joined by commas: " + ", ".join(NAMES))
    args = parser.parse_args()
    boxes = [b for b in args.highlight.split(",") if b]
    for b in boxes:
        if b not in NAMES:
            parser.error(f"unknown box {b!r}")
    print(codex.save(draw(boxes), "-".join(["net-path", *boxes])).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
