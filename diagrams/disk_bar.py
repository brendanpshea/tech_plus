"""A drive as one bar: the OS and apps, the user's files, and free space; then the same drive nearly full.

    python diagrams/disk_bar.py

Disk management reports how a drive's space is used. The top bar is a 512 GB laptop
drive with room to spare; the bottom bar is the same drive months later, with 12 GB
free, and a 20 GB video that will not fit. All the numbers are illustrative, not
measured.

Writes images/diagrams/disk-bar.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 800
LEFT, RIGHT = 60, 1540
SIZE_GB = 512
BARS = [  # (title, [(label, color, GB)])
    ("Last year: 512 GB drive", [("OS and apps", codex.SLATE, 90), ("Your files", codex.CYAN, 150)]),
    ("Now: the same drive", [("OS and apps", codex.SLATE, 90), ("Your files", codex.CYAN, 410)]),
]
VIDEO_GB = 20


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    scale = (RIGHT - LEFT) / SIZE_GB
    for i, (title, parts) in enumerate(BARS):
        top = 40 + i * 330
        d.text((LEFT, top + 24), title, font=codex.font(42), anchor="lm", fill=codex.PARCHMENT)
        y0, y1 = top + 70, top + 190
        x = LEFT
        for label, color, gb in parts:
            w = gb * scale
            d.rounded_rectangle([x + 3, y0, x + w - 3, y1], radius=12, fill=color)
            d.text((x + w / 2, (y0 + y1) / 2 - 22), label, font=codex.font(38), anchor="mm", fill=codex.INDIGO)
            d.text((x + w / 2, (y0 + y1) / 2 + 24), f"{gb} GB", font=codex.font(36), anchor="mm", fill=codex.INDIGO)
            x += w
        free = SIZE_GB - sum(gb for *_, gb in parts)
        d.rounded_rectangle([x + 3, y0, RIGHT, y1], radius=12, outline=codex.MOSS, width=5)
        if RIGHT - x > 200:
            d.text(((x + RIGHT) / 2, (y0 + y1) / 2), f"Free: {free} GB", font=codex.font(40), anchor="mm", fill=codex.MOSS)
        else:
            d.text((RIGHT, y1 + 40), f"Free: {free} GB", font=codex.font(40), anchor="rm", fill=codex.MOSS)
            # The video that will not fit, drawn to scale beside the free space.
            vw = VIDEO_GB * scale
            vy = y1 + 95
            d.rounded_rectangle([RIGHT - vw, vy, RIGHT, vy + 70], radius=10, outline=codex.EMBER, width=5)
            codex.times(d, (RIGHT - vw / 2, vy + 35), 18, fill=codex.EMBER, width=6)
            d.text((RIGHT - vw - 24, vy + 35), f"A {VIDEO_GB} GB video will not fit: the save fails",
                   font=codex.font(38), anchor="rm", fill=codex.EMBER)
    return canvas


def main():
    print(codex.save(draw(), "disk-bar").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
