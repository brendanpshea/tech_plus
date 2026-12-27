"""The parts of any exchange on a network: a sender, a medium, a receiver, a message, and
the protocol, the rules both ends follow.

    python diagrams/net_talk.py

Writes images/diagrams/net-talk.webp.
"""

from PIL import ImageDraw

import codex
from device_talk import RAISED, arrow

SOFT = (176, 186, 204)            # slate, lightened so small notes stay readable


def draw():
    canvas = codex.card(1300, 900)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([90, 50, 1210, 230], radius=26, fill=RAISED, outline=codex.GOLD, width=5)
    d.text((650, 103), "Protocol: the agreed rules", font=codex.font(58), anchor="mm", fill=codex.GOLD)
    d.text((650, 178), "who speaks, in what form, what if some is lost", font=codex.font(44), anchor="mm", fill=codex.PARCHMENT)
    for x in (210, 1090):
        codex.dashed(d, (x, 240), (x, 360), codex.GOLD, width=6)

    codex.place(canvas, codex.fit(codex.sprite("smartphone"), 200, 290), (210, 520))
    codex.place(canvas, codex.fit(codex.sprite("laptop"), 330, 270), (1090, 530))
    d.text((210, 735), "Sender", font=codex.font(56), anchor="mm", fill=codex.PARCHMENT)
    d.text((1090, 735), "Receiver", font=codex.font(56), anchor="mm", fill=codex.PARCHMENT)

    arrow(d, (350, 530), (905, 530), codex.CYAN, width=14, head=40)
    d.text((627, 465), "the message", font=codex.font(54), anchor="mm", fill=codex.CYAN)
    d.text((627, 595), "Medium: cable or radio", font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
    d.text((650, 840), "Each device joins through its network card", font=codex.font(44), anchor="mm", fill=SOFT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "net-talk").relative_to(codex.ROOT))
