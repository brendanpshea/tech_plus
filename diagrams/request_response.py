"""One web request and its answer, as someone on the way would see it: HTTP, then HTTPS.

    python diagrams/request_response.py

The scrambled lines are made up, to show the idea; they are not real cipher text.

Writes images/diagrams/request-response.webp.
"""

from PIL import ImageDraw

import codex
from device_talk import RAISED, arrow

ROWS = [
    ("HTTP, port 80: readable", codex.EMBER, (255, 150, 130), "GET /menu.html", "Lunch menu: soup, rice..."),
    ("HTTPS, port 443: encrypted", codex.MOSS, codex.MOSS, "x9Qf 7#vL 2mZ&", "Kp4! d8Wq zR$1 0hTb"),
]

SOFT = (176, 186, 204)            # slate, lightened so small notes stay readable


def draw():
    canvas = codex.card(1500, 1000)
    d = ImageDraw.Draw(canvas)
    d.text((125, 45), "browser", font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    d.text((1370, 45), "web server", font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    d.text((750, 45), "what travels between them", font=codex.font(46), anchor="mm", fill=SOFT)
    for i, (title, edge, ink, ask, answer) in enumerate(ROWS):
        top = 90 + i * 455
        d.rounded_rectangle([265, top, 1235, top + 425], radius=28, fill=RAISED, outline=edge, width=7)
        d.text((750, top + 60), title, font=codex.font(58), anchor="mm", fill=ink)
        codex.place(canvas, codex.fit(codex.sprite("laptop"), 215, 190), (125, top + 215))
        codex.place(canvas, codex.fit(codex.sprite("server-rack"), 220, 210), (1370, top + 215))
        d.text((750, top + 155), ask, font=codex.font(54), anchor="mm", fill=codex.PARCHMENT)
        arrow(d, (310, top + 215), (1190, top + 215), codex.CYAN, width=11, head=34)
        d.text((750, top + 295), answer, font=codex.font(54), anchor="mm", fill=codex.PARCHMENT)
        arrow(d, (1190, top + 358), (310, top + 358), codex.GOLD, width=11, head=34)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "request-response").relative_to(codex.ROOT))
