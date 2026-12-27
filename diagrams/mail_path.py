"""The photo's path: your phone, your mail server, your classmate's mail server, and your
classmate's phone, with the protocol of each hop.

    python diagrams/mail_path.py              # each hop's protocol, plain and secure
    python diagrams/mail_path.py --numbered   # numbered to match the packet list

Writes images/diagrams/mail-path.webp or mail-path-numbered.webp.
"""

import argparse

from PIL import ImageDraw

import codex
from device_talk import arrow, badge

STOPS = [(160, "smartphone", "Your phone"), (650, "server-rack", "Your\nmail server"),
         (1150, "server-rack", "Classmate's\nmail server"), (1630, "smartphone", "Classmate's\nphone")]


def draw(numbered):
    canvas = codex.card(1800, 560)
    d = ImageDraw.Draw(canvas)
    y = 270
    for x, name, words in STOPS:
        codex.place(canvas, codex.fit(codex.sprite(name), 200, 210), (x, y))
        for i, line in enumerate(words.split("\n")):
            d.text((x, 425 + i * 52), line, font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
    hops = [
        ((255, 540), codex.CYAN, "sends", "SMTPS", "2"),
        ((755, 1040), codex.CYAN, "sends", "SMTP", "3"),
        ((1255, 1540), codex.GOLD, "fetches", "IMAPS", "4"),
    ]
    for (x0, x1), color, verb, protocol, number in hops:
        mid = (x0 + x1) // 2
        d.text((mid, 160), protocol, font=codex.font(62), anchor="mm", fill=color)
        if verb == "fetches":  # the phone asks, and the mail comes back
            arrow(d, (x1, 245), (x0, 245), codex.CYAN, width=11, head=32)
            arrow(d, (x0, 295), (x1, 295), codex.GOLD, width=11, head=32)
        else:
            arrow(d, (x0, 270), (x1, 270), color, width=11, head=32)
        d.text((mid, 345), verb, font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
        if numbered:
            badge(d, (mid, 85), number, color)
    if numbered:
        badge(d, (70, 85), "1", codex.CYAN)
        d.text((106, 85), "asks DNS", font=codex.font(42), anchor="lm", fill=codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--numbered", action="store_true", help="number the hops, and add the DNS question")
    args = parser.parse_args()
    print(codex.save(draw(args.numbered), "mail-path" + ("-numbered" if args.numbered else "")).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
