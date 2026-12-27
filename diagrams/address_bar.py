"""A plain address bar, not any one browser's, in four states.

    python diagrams/address_bar.py --state secure
    python diagrams/address_bar.py --state not-secure
    python diagrams/address_bar.py --state warning
    python diagrams/address_bar.py --state popup-blocked

Writes images/diagrams/address-bar-<state>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

FIELD = (59, 58, 85)
SOFT = (176, 186, 204)
RED = (255, 150, 130)

STATES = {  # words beside the mark, their color, the address, the line of text below
    "secure": ("", codex.PARCHMENT, "https://www.townpost.example", "a padlock, or a similar mark"),
    "not-secure": ("Not secure", RED, "http://www.townpost.example", "plain HTTP: others can read it"),
    "warning": ("Not secure", RED, "https://www.boxroute.example", "Your connection is not private"),
    "popup-blocked": ("", codex.PARCHMENT, "https://bookings.office.example", "a pop-up was blocked"),
}


def padlock(d, center, fill):
    x, y = center
    d.arc([x - 20, y - 42, x + 20, y + 6], 180, 360, fill=fill, width=9)
    d.line([x - 16, y - 20, x - 16, y - 4], fill=fill, width=9)
    d.line([x + 16, y - 20, x + 16, y - 4], fill=fill, width=9)
    d.rounded_rectangle([x - 32, y - 6, x + 32, y + 40], radius=8, fill=fill)


def triangle(d, center, fill, half=36):
    x, y = center
    d.polygon([(x, y - half), (x + half * 1.15, y + half * 0.9), (x - half * 1.15, y + half * 0.9)], fill=fill)
    d.line([x, y - half * 0.35, x, y + half * 0.3], fill=codex.PLUM, width=max(6, half // 5))
    d.ellipse([x - half * 0.12, y + half * 0.48, x + half * 0.12, y + half * 0.72], fill=codex.PLUM)


def blocked_window(d, center):
    x, y = center
    d.rounded_rectangle([x - 40, y - 32, x + 32, y + 28], radius=8, outline=codex.PARCHMENT, width=6)
    d.rectangle([x - 40, y - 32, x + 32, y - 16], fill=codex.PARCHMENT)
    d.ellipse([x + 4, y + 0, x + 52, y + 48], fill=codex.EMBER, outline=FIELD, width=5)
    codex.times(d, (x + 28, y + 24), 11, codex.PARCHMENT, 7)


def draw(state):
    words, color, address, note = STATES[state]
    canvas = codex.card(1400, 290)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([40, 35, 1360, 165], radius=65, fill=FIELD, outline=color if words else SOFT, width=5)
    x, y = 115, 100
    if state in ("secure", "popup-blocked"):
        padlock(d, (x, y), codex.MOSS)
    else:
        triangle(d, (x, y), codex.EMBER)
    x += 65
    if words:
        d.text((x, y), words, font=codex.font(54), anchor="lm", fill=color)
        x += d.textlength(words, font=codex.font(54)) + 25
        d.line([x, 65, x, 135], fill=SOFT, width=4)
        x += 25
    d.text((x, y), address, font=codex.font(56), anchor="lm", fill=codex.PARCHMENT)
    if state == "popup-blocked":
        blocked_window(d, (1265, y))
        d.text((1325, 232), note, font=codex.font(56), anchor="rm", fill=codex.PARCHMENT)
        d.line([1265, 160, 1265, 196], fill=codex.PARCHMENT, width=6)
    else:
        d.text((80, 232), note, font=codex.font(56), anchor="lm", fill=color if words else codex.PARCHMENT)
        d.line([115, 152, 115, 196], fill=color if words else codex.PARCHMENT, width=6)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--state", choices=list(STATES), required=True)
    args = parser.parse_args()
    print(codex.save(draw(args.state), f"address-bar-{args.state}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
