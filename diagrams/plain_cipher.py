"""Plain text and cipher text: one line readable, the same line scrambled, and a key between.

    python diagrams/plain_cipher.py

The scrambled line is illustrative, not the output of a real cipher. Lectures 13 and 24
can reuse it. Writes images/diagrams/plain-cipher.webp.
"""

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
PLAIN = "Meet at the library at 4."
CIPHER = "9xQ#v2Lk!pW7zR0@eT4uB8"


def key(d, cx, cy, colour):
    d.ellipse((cx - 70, cy - 34, cx - 2, cy + 34), outline=colour, width=12)
    d.rectangle((cx - 4, cy - 7, cx + 90, cy + 7), fill=colour)
    d.rectangle((cx + 54, cy + 7, cx + 66, cy + 30), fill=colour)
    d.rectangle((cx + 76, cy + 7, cx + 88, cy + 24), fill=colour)


def arrow(d, x0, x1, y, colour):
    d.line((x0, y, x1 - 20, y), fill=colour, width=8)
    d.polygon([(x1, y), (x1 - 30, y - 20), (x1 - 30, y + 20)], fill=colour)


def draw():
    w, h = 1600, 720
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    big = codex.font(56)
    d.rounded_rectangle((40, 40, w - 40, 210), radius=18, fill=RAISED, outline=codex.MOSS, width=5)
    d.text((80, 85), "Plain text: anyone can read it", font=codex.font(42), anchor="lm", fill=codex.MOSS)
    d.text((w / 2, 155), PLAIN, font=big, anchor="mm", fill=codex.PARCHMENT)
    d.rounded_rectangle((40, 510, w - 40, 680), radius=18, fill=RAISED, outline=codex.EMBER, width=5)
    d.text((80, 555), "Cipher text: scrambled without the key", font=codex.font(42), anchor="lm", fill=codex.EMBER)
    d.text((w / 2, 625), CIPHER, font=big, anchor="mm", fill=codex.PARCHMENT)
    # down: encrypt; up: decrypt
    for x, label, down in ((430, "encrypt", True), (1170, "decrypt", False)):
        top, bottom = 230, 490
        if down:
            d.line((x, top, x, bottom - 24), fill=codex.CYAN, width=8)
            d.polygon([(x, bottom), (x - 20, bottom - 30), (x + 20, bottom - 30)], fill=codex.CYAN)
        else:
            d.line((x, top + 24, x, bottom), fill=codex.CYAN, width=8)
            d.polygon([(x, top), (x - 20, top + 30), (x + 20, top + 30)], fill=codex.CYAN)
        d.text((x + 40, 330), label, font=codex.font(46), anchor="lm", fill=codex.CYAN)
        d.text((x + 40, 395), "with the key", font=codex.font(40), anchor="lm", fill=codex.CYAN)
    key(d, 800, 360, codex.GOLD)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "plain-cipher").relative_to(codex.ROOT))
