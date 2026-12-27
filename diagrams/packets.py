"""A photo cut into numbered packets, sent, and rebuilt in order.

    python diagrams/packets.py

Six tiles of one simple picture. On the way, packet 4 is lost and sent again, so it arrives
last. The receiver puts the tiles back by number.

Writes images/diagrams/packets.webp.
"""

from PIL import Image, ImageDraw

import codex
from device_talk import RAISED, arrow

TILE = 120


def photo():
    """A small landscape, 3 x 2 tiles: sky, a sun, a hill, and a tree."""
    w, h = TILE * 3, TILE * 2
    image = Image.new("RGBA", (w, h), (120, 196, 226, 255))
    d = ImageDraw.Draw(image)
    d.ellipse([268, 24, 334, 90], fill=codex.GOLD)
    d.ellipse([-120, 120, 260, 420], fill=codex.MOSS)
    d.ellipse([120, 150, 480, 460], fill=(78, 148, 70))
    d.rectangle([96, 90, 112, 150], fill=codex.OAK)
    d.ellipse([62, 34, 146, 110], fill=(62, 124, 62))
    return image


def tile(picture, number):
    col, row = (number - 1) % 3, (number - 1) // 3
    return picture.crop([col * TILE, row * TILE, (col + 1) * TILE, (row + 1) * TILE])


def packet(canvas, picture, number, left, top, again=False):
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([left, top, left + 150, top + 205], radius=14, fill=RAISED,
                        outline=codex.EMBER if again else codex.CYAN, width=5)
    d.text((left + 75, top + 37), str(number), font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
    canvas.alpha_composite(tile(picture, number), (left + 15, top + 72))


def draw():
    canvas = codex.card(1300, 1010)
    d = ImageDraw.Draw(canvas)
    picture = photo()

    def whole(left, top, words):
        canvas.alpha_composite(picture, (left, top))
        d.rectangle([left, top, left + TILE * 3, top + TILE * 2], outline=codex.PARCHMENT, width=5)
        d.text((left + TILE * 3 + 40, top + TILE), words, font=codex.font(52), anchor="lm", fill=codex.PARCHMENT)

    whole(60, 40, "1 photo, cut into\n6 packets")
    arrow(d, (240, 300), (240, 385), codex.CYAN, width=12, head=32)
    for i, number in enumerate([1, 2, 3, 5, 6, 4]):
        packet(canvas, picture, number, 60 + i * 205, 400, again=number == 4)
    d.text((1235, 655), "4 was lost, so it is sent again", font=codex.font(46), anchor="rm", fill=(255, 150, 130))
    arrow(d, (240, 625), (240, 715), codex.CYAN, width=12, head=32)
    whole(60, 730, "Rebuilt in order,\nby the numbers")
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "packets").relative_to(codex.ROOT))
