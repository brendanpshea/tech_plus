"""Network address translation: one request out, one reply back, through the router.

    python diagrams/nat_swap.py

The laptop's private address becomes the home's one public address on the way out, and
the router uses its note to send the reply to the right device. The public addresses are
from the ranges kept for documentation (RFC 5737).

Writes images/diagrams/nat-swap.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 900
RAISED = (59, 58, 85)
DEVICES = [("laptop", "192.168.1.24", 190), ("smartphone", "192.168.1.31", 460), ("desktop-tower", "192.168.1.40", 730)]


def arrow(d, start, end, fill, width=10, head=26):
    (x0, y), (x1, _) = start, end
    way = 1 if x1 > x0 else -1
    d.line([x0, y, x1 - way * head, y], fill=fill, width=width)
    d.polygon([(x1, y), (x1 - way * head, y - 16), (x1 - way * head, y + 16)], fill=fill)


def tag(d, center, word, address, fill):
    x, y = center
    d.rounded_rectangle([x - 165, y - 55, x + 165, y + 55], radius=14, fill=RAISED, outline=fill, width=5)
    d.text((x, y - 24), word, font=codex.font(34), anchor="mm", fill=codex.PARCHMENT)
    d.text((x, y + 22), address, font=codex.font(44), anchor="mm", fill=fill)


def main():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    for name, address, y in DEVICES:
        codex.place(canvas, codex.fit(codex.sprite(name), 170, 150), (130, y - 25), shadow=False)
        d.text((130, y + 82), address, font=codex.font(36), anchor="mm", fill=codex.GOLD if y == 190 else codex.PARCHMENT)

    codex.place(canvas, codex.fit(codex.sprite("router"), 250, 220), (800, 300), shadow=False)
    d.text((800, 120), "Router (NAT)", font=codex.font(46), anchor="mm", fill=codex.GOLD)
    codex.place(canvas, codex.fit(codex.sprite("server-rack"), 190, 230), (1490, 300), shadow=False)
    d.text((1490, 460), "Web server", font=codex.font(38), anchor="mm", fill=codex.PARCHMENT)

    # Out, along the top; back, below it.
    arrow(d, (245, 190), (660, 190), codex.CYAN)
    tag(d, (450, 190), "from", "192.168.1.24", codex.GOLD)
    arrow(d, (940, 190), (1390, 190), codex.CYAN)
    tag(d, (1155, 190), "from", "192.0.2.10", codex.CYAN)
    arrow(d, (1390, 390), (940, 390), codex.MOSS)
    tag(d, (1155, 390), "to", "192.0.2.10", codex.CYAN)
    arrow(d, (660, 390), (245, 390), codex.MOSS)
    tag(d, (450, 390), "to", "192.168.1.24", codex.GOLD)
    d.text((1155, 100), "request out", font=codex.font(36), anchor="mm", fill=codex.CYAN)
    d.text((1155, 480), "reply back", font=codex.font(36), anchor="mm", fill=codex.MOSS)

    # The router's note.
    d.rounded_rectangle([430, 560, 1540, 830], radius=20, fill=codex.PARCHMENT)
    dark = codex.PLUM
    d.text((985, 605), "The router’s note", font=codex.font(42), anchor="mm", fill=dark)
    d.text((985, 680), "192.168.1.24 asked this web server for a page.", font=codex.font(42), anchor="mm", fill=dark)
    d.text((985, 750), "Send the reply there.", font=codex.font(42), anchor="mm", fill=dark)
    print(codex.save(canvas, "nat-swap").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
