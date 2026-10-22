"""A row of stock sprites with labels, for slides that compare devices.

    python diagrams/sprite_row.py personal-computers laptop:Laptop "monitor+desktop-tower:Workstation"
    python diagrams/sprite_row.py mobile-devices smartphone@0.75:Smartphone tablet:Tablet --no-labels

Each item is SPRITES:LABEL. SPRITES is one stock sprite name, or several joined with
"+" to draw them side by side as one item. Sprites share one height unless a name
carries a scale, e.g. smartphone@0.75, for rough real-world proportions. Writes
images/diagrams/<name>.webp (or <name>-unlabeled.webp).
"""

import argparse

from PIL import Image

import codex

HEIGHT = 250          # sprite height
GAP_IN_ITEM = 24      # between sprites in one item
GAP = 110             # between items
MARGIN = 80


def build_item(spec):
    """One item: its sprites side by side, bottom-aligned, on a transparent strip."""
    sprites = []
    for part in spec.split("+"):
        name, _, scale = part.partition("@")
        factor = float(scale) if scale else 1.0
        sprites.append(codex.fit(codex.sprite(name), 340 * factor, HEIGHT * factor))
    width = sum(s.width for s in sprites) + GAP_IN_ITEM * (len(sprites) - 1)
    strip = Image.new("RGBA", (width, HEIGHT), (0, 0, 0, 0))
    x = 0
    for s in sprites:
        strip.alpha_composite(s, (x, HEIGHT - s.height))
        x += s.width + GAP_IN_ITEM
    return strip


def draw(items, labels):
    strips = [(build_item(spec), text) for spec, text in items]
    width = sum(s.width for s, _ in strips) + GAP * (len(strips) - 1) + 2 * MARGIN
    height = MARGIN + HEIGHT + (110 if labels else 50)
    canvas = codex.card(max(width, 900), height)
    x = (canvas.width - (width - 2 * MARGIN)) // 2
    for strip, text in strips:
        center = (x + strip.width // 2, MARGIN + HEIGHT // 2)
        codex.place(canvas, strip, center)
        if labels:
            codex.label(canvas, text, (center[0], MARGIN + HEIGHT + 55), size=34)
        x += strip.width + GAP
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("name", help="output name, e.g. personal-computers")
    parser.add_argument("items", nargs="+", help="SPRITES:LABEL, e.g. monitor+desktop-tower:Workstation")
    parser.add_argument("--no-labels", action="store_true", help="leave the labels off")
    args = parser.parse_args()
    items = []
    for item in args.items:
        spec, _, text = item.partition(":")
        default = spec.split("@")[0].replace("-", " ").capitalize()
        items.append((spec, text or default))
    name = args.name + ("-unlabeled" if args.no_labels else "")
    print(codex.save(draw(items, not args.no_labels), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
