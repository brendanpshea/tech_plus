"""Two networking models side by side: client/server, and peer-to-peer.

    python diagrams/net_models.py

Writes images/diagrams/net-models.webp.
"""

from PIL import ImageDraw

import codex
from device_talk import RAISED, arrow

WIDTH, HEIGHT = 1600, 800


def two_way(d, a, b, fill):
    """A line with a head at both ends."""
    mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    arrow(d, mid, a, fill, width=9, head=28)
    arrow(d, mid, b, fill, width=9, head=28)


def offset(a, b, by):
    """The segment a to b, moved sideways by `by`, so two arrows can run beside each other."""
    (x0, y0), (x1, y1) = a, b
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    nx, ny = -(y1 - y0) / length * by, (x1 - x0) / length * by
    return (x0 + nx, y0 + ny), (x1 + nx, y1 + ny)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.line([800, 40, 800, HEIGHT - 40], fill=RAISED, width=5)
    d.text((400, 55), "Client/server", font=codex.font(60), anchor="mm", fill=codex.GOLD)
    d.text((1200, 55), "Peer-to-peer", font=codex.font(60), anchor="mm", fill=codex.GOLD)

    server = (400, 230)
    for x, name in ((130, "laptop"), (400, "smartphone"), (670, "desktop-tower")):
        near, far = (x, 480), (400 + (x - 400) * 0.35, 350)
        arrow(d, *offset(near, far, 13), codex.CYAN, width=9, head=28)
        arrow(d, *offset(far, near, 13), codex.GOLD, width=9, head=28)
        codex.place(canvas, codex.fit(codex.sprite(name), 180, 150), (x, 570))
    codex.place(canvas, codex.fit(codex.sprite("server-rack"), 220, 210), server)
    d.text((540, 230), "server", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    d.text((400, 690), "Clients ask. The server answers.", font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)

    spots = [(1200, 200, "laptop"), (960, 540, "smartphone"), (1440, 540, "desktop-tower")]
    two_way(d, (1120, 290), (1000, 445), codex.MOSS)
    two_way(d, (1280, 290), (1400, 445), codex.MOSS)
    two_way(d, (1050, 545), (1345, 545), codex.MOSS)
    for x, y, name in spots:
        codex.place(canvas, codex.fit(codex.sprite(name), 180, 160), (x, y))
    d.text((1200, 690), "Every device asks and answers.", font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "net-models").relative_to(codex.ROOT))
