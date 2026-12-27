"""The front of a home internet box: four lights, and the question each one answers.

    python diagrams/router_lights.py                       # everything works
    python diagrams/router_lights.py --state internet-off  # the provider's line is down
    python diagrams/router_lights.py --state port-off      # one cable is not working

Every light's state is written in words as well as shown, so color is never the only cue.
Real boxes differ in the names, order, and colors of their lights.

Writes images/diagrams/router-lights.webp, or router-lights-<state>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1500, 640
LIGHTS = [
    ("Power", "Is the box on?"),
    ("Internet", "Is the provider’s|line working?"),
    ("Wi-Fi", "Is the access|point on?"),
    ("Port 1", "Is a cable|connected?"),
]
STATES = {"good": {"Port 1": "blinks"}, "internet-off": {"Internet": "off", "Port 1": "blinks"}, "port-off": {"Port 1": "off"}}


def draw(state):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([50, 50, WIDTH - 50, 395], radius=40, fill=(66, 74, 92), outline=codex.PLUM, width=6)
    for i, (name, question) in enumerate(LIGHTS):
        x, y = 215 + i * 357, 215
        now = STATES[state].get(name, "on")
        d.text((x, 105), name, font=codex.font(56), anchor="mm", fill=codex.PARCHMENT)
        if now == "off":
            d.ellipse([x - 36, y - 36, x + 36, y + 36], fill=codex.SHADOW, outline=codex.EMBER, width=6)
        else:
            d.ellipse([x - 56, y - 56, x + 56, y + 56], fill=(74, 112, 96))
            d.ellipse([x - 36, y - 36, x + 36, y + 36], fill=codex.MOSS)
        if now == "blinks":
            for r in (72, 90):
                for a in (145, -35):
                    d.arc([x - r, y - r, x + r, y + r], a, a + 70, fill=codex.CYAN, width=7)
        d.text((x, 338), now, font=codex.font(50), anchor="mm", fill=codex.EMBER if now == "off" else codex.PARCHMENT)
        for k, line in enumerate(question.split("|")):
            d.text((x, 460 + k * 54), line, font=codex.font(43), anchor="mm", fill=codex.GOLD if now != "off" else codex.EMBER)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--state", choices=list(STATES), default="good")
    args = parser.parse_args()
    name = "router-lights" + ("" if args.state == "good" else f"-{args.state}")
    print(codex.save(draw(args.state), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
