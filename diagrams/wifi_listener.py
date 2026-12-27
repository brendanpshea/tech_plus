"""What someone outside the wall can read: on an open network, and on an encrypted one.

    python diagrams/wifi_listener.py --mode open
    python diagrams/wifi_listener.py --mode encrypted

The scrambled characters are made up, to show the idea.

Writes images/diagrams/wifi-listener-<mode>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

MODES = {
    "open": ("Open network", "Rent is due Friday", codex.EMBER, "reads every word"),
    "encrypted": ("Encrypted network", "x9#Kq?72mZ!vR0&t", codex.MOSS, "cannot read it"),
}


def draw(mode):
    title, heard, color, result = MODES[mode]
    canvas = codex.card(1100, 960)
    d = ImageDraw.Draw(canvas)
    d.text((550, 60), title, font=codex.font(72), anchor="mm", fill=color)
    laptop, router = (200, 280), (900, 280)
    codex.dashed(d, (320, 280), (790, 280), codex.CYAN, width=11, dash=28, gap=18)
    codex.place(canvas, codex.fit(codex.sprite("laptop"), 230, 200), laptop)
    codex.place(canvas, codex.fit(codex.sprite("router"), 230, 200), router)
    d.text((550, 205), "Rent is due", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    d.text((550, 345), "Friday", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    d.text((200, 415), "laptop", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    d.text((900, 415), "access point", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    d.rectangle([0, 490, 1100, 520], fill=codex.PARCHMENT)
    d.text((40, 575), "outside the wall", font=codex.font(48), anchor="lm", fill=codex.GOLD)
    codex.dashed(d, (550, 390), (550, 640), codex.CYAN, width=11, dash=28, gap=18)
    codex.place(canvas, codex.fit(codex.sprite("laptop"), 220, 190), (180, 780))
    d.rounded_rectangle([330, 660, 1060, 800], radius=22, fill=codex.SHADOW, outline=color, width=9)
    d.text((695, 730), heard, font=codex.font(68), anchor="mm", fill=codex.PARCHMENT)
    d.text((695, 870), f"The listener {result}", font=codex.font(54), anchor="mm", fill=color)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--mode", choices=list(MODES), required=True)
    mode = parser.parse_args().mode
    print(codex.save(draw(mode), f"wifi-listener-{mode}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
