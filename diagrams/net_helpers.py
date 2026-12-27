"""Two short conversations: DHCP lends an address, and DNS looks up a name.

    python diagrams/net_helpers.py --part dhcp
    python diagrams/net_helpers.py --part dns

The addresses are a private one (192.168.1.24) and one reserved for documentation
(203.0.113.25, RFC 5737); the name is reserved for examples (RFC 2606).

Writes images/diagrams/net-dhcp.webp or net-dns.webp.
"""

import argparse

from PIL import ImageDraw

import codex
from device_talk import arrow, badge

PARTS = {
    "dhcp": ("DHCP server", [
        "May I have an address?",
        "Use 192.168.1.24 for 1 day",
    ], "It lends an address, and keeps a list."),
    "dns": ("DNS server", [
        "Address of mail.example.com?",
        "203.0.113.25",
    ], "It turns a name into an address."),
}

SOFT = (176, 186, 204)            # slate, lightened so small notes stay readable


def draw(part):
    server, (ask, answer), moral = PARTS[part]
    canvas = codex.card(1300, 860)
    d = ImageDraw.Draw(canvas)
    codex.place(canvas, codex.fit(codex.sprite("smartphone"), 170, 260), (150, 180))
    codex.place(canvas, codex.fit(codex.sprite("server-rack"), 270, 270), (1130, 180))
    d.text((150, 362), "your phone", font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    d.text((1130, 362), server, font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    d.text((650, 180), "same network" if part == "dhcp" else "over the network", font=codex.font(40), anchor="mm", fill=SOFT)
    for y, words, number, color, flip in ((500, ask, 1, codex.CYAN, False), (655, answer, 2, codex.GOLD, True)):
        badge(d, (110, y - 36), number, color)
        d.text((160, y - 36), words, font=codex.font(56), anchor="lm", fill=codex.PARCHMENT)
        a, b = (90, y + 28), (1210, y + 28)
        arrow(d, *((b, a) if flip else (a, b)), color, width=12, head=36)
    d.text((650, 790), moral, font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--part", choices=list(PARTS), required=True)
    args = parser.parse_args()
    print(codex.save(draw(args.part), f"net-{args.part}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
