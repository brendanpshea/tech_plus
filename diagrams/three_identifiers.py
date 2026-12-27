"""Three identifiers, three questions: IP address, MAC address, port.

    python diagrams/three_identifiers.py                    # all three lit
    python diagrams/three_identifiers.py --highlight mac    # one lit, the others dimmed

Writes images/diagrams/three-identifiers.webp, or three-identifiers-<ip|mac|port>.webp.
"""

import argparse

from PIL import Image, ImageDraw

import codex
from device_talk import RAISED

ROWS = [  # key, sprite, identifier, question, color
    ("ip", "router", "IP address", "Which device, on any network?", codex.CYAN),
    ("mac", "smartphone", "MAC address", "Which device, on this network?", codex.GOLD),
    ("port", "envelope", "Port", "Which program, on that device?", codex.MOSS),
]


def envelope(size):
    """A plain sealed envelope: there is no stock sprite for one yet."""
    w, h = size, round(size * 0.68)
    image = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(image)
    d.rounded_rectangle([2, 2, w - 3, h - 3], radius=10, fill=codex.PARCHMENT, outline=codex.PLUM, width=4)
    d.line([6, 8, w // 2, h * 0.58, w - 7, 8], fill=codex.OAK, width=6, joint="curve")
    return image


def draw(highlight=None):
    canvas = codex.card(1300, 900)
    d = ImageDraw.Draw(canvas)
    for i, (key, name, title, question, color) in enumerate(ROWS):
        lit = highlight in (None, key)
        top = 30 + i * 290
        d.rounded_rectangle([40 + i * 45, top, 1260, top + 250], radius=28, fill=RAISED if lit else codex.INDIGO,
                            outline=color if lit else (80, 80, 104), width=7 if lit else 4)
        picture = envelope(170) if name == "envelope" else codex.fit(codex.sprite(name), 180, 190)
        if not lit:
            picture.putalpha(picture.getchannel("A").point(lambda a: a * 0.35))
        codex.place(canvas, picture, (165 + i * 45, top + 122), shadow=False)
        x = 295 + i * 45
        d.text((x, top + 85), title, font=codex.font(76), anchor="lm", fill=color if lit else (125, 127, 150))
        d.text((x, top + 175), question, font=codex.font(54), anchor="lm", fill=codex.PARCHMENT if lit else (125, 127, 150))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=[r[0] for r in ROWS])
    args = parser.parse_args()
    name = "three-identifiers" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
