"""The smart home as a network: six everyday devices and how each reaches the router.

    python diagrams/smart_home.py               # labeled
    python diagrams/smart_home.py --no-labels   # for "name each device" questions

Wi-Fi links are cyan dashes. The smartwatch reaches the network the usual way,
through the phone over Bluetooth (gold dots), which also previews personal area
networks vs. wireless LANs.

Writes images/diagrams/smart-home-network.webp, or smart-home-network-unlabeled.webp.
"""

import argparse

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 1000
ROUTER = ("router", "Wireless router", (800, 500))
WIFI = [
    ("thermostat", "Thermostat", (330, 210)),
    ("ip-camera", "Security camera", (800, 175)),
    ("smart-speaker", "Smart speaker", (1270, 210)),
    ("video-doorbell", "Video doorbell", (300, 680)),
    ("smart-lock", "Smart lock", (800, 820)),
    ("smartphone", "Smartphone", (1170, 760)),
]
BLUETOOTH = ("smartwatch", "Smartwatch", (1430, 560), "smartphone")
SIZE = 150


def toward(center, target, rx=135, ry=105):
    """The point where the line from center to target leaves an oval around center."""
    dx, dy = target[0] - center[0], target[1] - center[1]
    scale = ((dx / rx) ** 2 + (dy / ry) ** 2) ** -0.5
    return (center[0] + dx * scale, center[1] + dy * scale)


def draw(labels):
    canvas = codex.card(WIDTH, HEIGHT)
    lines = ImageDraw.Draw(canvas)
    centers = {name: center for name, _, center in WIFI + [ROUTER]}

    for name, _, center in WIFI:
        codex.dashed(lines, center, toward(ROUTER[2], center), codex.CYAN)
    watch, _, watch_center, partner = BLUETOOTH
    codex.dotted(lines, watch_center, centers[partner], codex.GOLD)

    router = codex.fit(codex.sprite(ROUTER[0]), 230, 190)
    codex.place(canvas, router, ROUTER[2])
    for name, _, center in WIFI + [BLUETOOTH[:3]]:
        codex.place(canvas, codex.fit(codex.sprite(name), SIZE, SIZE), center)

    if labels:
        for name, text, (x, y) in WIFI + [BLUETOOTH[:3]]:
            codex.label(canvas, text, (x, y + SIZE // 2 + 44), size=42)
        codex.label(canvas, ROUTER[1], (ROUTER[2][0], ROUTER[2][1] + 135), size=46, fill=codex.GOLD)

    legend = ImageDraw.Draw(canvas)
    codex.dashed(legend, (60, 930), (150, 930), codex.CYAN)
    legend.text((170, 930), "Wi-Fi", font=codex.font(40), fill=codex.PARCHMENT, anchor="lm")
    codex.dotted(legend, (330, 930), (420, 930), codex.GOLD)
    legend.text((440, 930), "Bluetooth", font=codex.font(40), fill=codex.PARCHMENT, anchor="lm")
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--no-labels", action="store_true", help="leave the devices unnamed")
    args = parser.parse_args()
    name = "smart-home-network" + ("-unlabeled" if args.no_labels else "")
    print(codex.save(draw(not args.no_labels), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
