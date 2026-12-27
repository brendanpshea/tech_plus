"""Where a file can live: in one laptop, on a NAS, on a file server, or in the cloud.

    python diagrams/storage_places.py                    # all four places
    python diagrams/storage_places.py --highlight cloud  # that place lit, the rest dimmed

The laptop, the network-attached storage (NAS), and the file server stand in one
building. The provider's data center is across the internet. The laptop is the client:
its lines go to each place it can ask. The NAS is drawn here, because there is no stock
sprite for one.

Writes images/diagrams/storage-places.webp, or storage-places-<highlight>.webp.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1600, 1060
RAISED = (59, 58, 85)
PLACES = ["laptop", "nas", "server", "cloud"]


def fade(color, lit):
    return color if lit else tuple(round(c * 0.3 + b * 0.7) for c, b in zip(color, codex.INDIGO))


def nas_sprite():
    """A small box with two drive bays, a status light, and feet."""
    image = Image.new("RGBA", (190, 200), (0, 0, 0, 0))
    d = ImageDraw.Draw(image)
    d.rounded_rectangle([4, 4, 185, 184], radius=14, fill=(84, 96, 118), outline=codex.PLUM, width=6)
    for x in (24, 98):
        d.rounded_rectangle([x, 26, x + 66, 138], radius=6, fill=(52, 58, 76), outline=codex.PLUM, width=4)
        d.rectangle([x + 14, 42, x + 52, 50], fill=codex.SLATE)
        d.rectangle([x + 14, 118, x + 26, 126], fill=codex.CYAN)
    d.rectangle([24, 154, 60, 164], fill=codex.CYAN)
    for x in (24, 142):
        d.rectangle([x, 184, x + 24, 196], fill=codex.PLUM)
    return image


def draw(highlight=None):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    lit = lambda key: highlight is None or key == highlight

    # The building, and the provider's data center across the internet.
    d.rounded_rectangle([30, 90, 1010, 1030], radius=26, outline=fade(codex.OAK, highlight != "cloud"), width=8)
    d.text((60, 60), "Your building", font=codex.font(48), anchor="lm", fill=fade(codex.PARCHMENT, highlight != "cloud"))
    d.rounded_rectangle([1160, 90, 1570, 1030], radius=26, fill=fade(RAISED, lit("cloud")),
                        outline=fade(codex.CYAN, lit("cloud")), width=8)
    d.text((1365, 60), "A provider's building", font=codex.font(42), anchor="mm", fill=fade(codex.PARCHMENT, lit("cloud")))

    laptop = (230, 520)
    d.line([360, 440, 610, 300], fill=fade(codex.CYAN, lit("nas")), width=10)
    d.line([360, 600, 610, 740], fill=fade(codex.CYAN, lit("server")), width=10)
    codex.dashed(d, (380, 520), (1160, 520), fade(codex.CYAN, lit("cloud")), width=10, dash=26, gap=16)

    def put(image, center, key):
        if not lit(key):
            image = image.copy()
            image.putalpha(image.getchannel("A").point(lambda a: a * 3 // 10))
        codex.place(canvas, image, center, shadow=False)

    put(codex.fit(codex.sprite("laptop"), 280, 230), laptop, "laptop")
    put(nas_sprite(), (740, 280), "nas")
    put(codex.fit(codex.sprite("server-rack"), 220, 250), (740, 760), "server")
    rack = codex.fit(codex.sprite("server-rack"), 170, 270)
    for x, y in ((1270, 280), (1460, 280), (1270, 610), (1460, 610)):
        put(rack, (x, y), "cloud")

    def words(center, title, sub, key):
        d.text(center, title, font=codex.font(48), anchor="mm", fill=fade(codex.GOLD, lit(key)))
        d.text((center[0], center[1] + 54), sub, font=codex.font(38), anchor="mm", fill=fade(codex.PARCHMENT, lit(key)))

    words((230, 690), "Laptop's drive", "one computer", "laptop")
    words((740, 420), "NAS", "shared", "nas")
    words((740, 925), "File server", "shared", "server")
    words((1365, 830), "Cloud storage", "shared", "cloud")
    d.text((1365, 944), "in a data center", font=codex.font(38), anchor="mm", fill=fade(codex.PARCHMENT, lit("cloud")))
    codex.label(canvas, "internet", (1085, 470), size=36, fill=fade(codex.CYAN, lit("cloud")))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=PLACES)
    args = parser.parse_args()
    name = "storage-places" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
