"""One USB-C port, three jobs: power, video, and data through the same socket.

    python diagrams/usb_c_jobs.py                     # all three
    python diagrams/usb_c_jobs.py --highlight video   # one job lit, the others dimmed

A laptop's USB-C port fans out to a charger (power, by USB Power Delivery), a
monitor (video, by DisplayPort over USB-C), and a drive (data, by USB or
Thunderbolt). Whether a given port can do all three depends on the standard behind
it, not on its shape.

Writes images/diagrams/usb-c-jobs.webp, or usb-c-jobs-<job>.webp with --highlight.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1700, 860
PORT = (820, 430)
JOBS = {                       # job: (sprite or None for a drawn charger, center, color, title, how)
    "video": ("monitor", (1140, 170), codex.CYAN, "Video", "DisplayPort over USB-C"),
    "power": (None, (1140, 430), codex.GOLD, "Power", "USB Power Delivery"),
    "data": ("ssd", (1140, 690), codex.MOSS, "Data", "USB or Thunderbolt"),
}
DIM = codex.INDIGO + (200,)


def charger(d, center):
    x, y = center
    d.rounded_rectangle([x - 70, y - 60, x + 70, y + 70], radius=18, fill=(150, 160, 178), outline=codex.PLUM, width=4)
    for dx in (-28, 28):
        d.rectangle([x + dx - 7, y - 100, x + dx + 7, y - 60], fill=(200, 205, 214), outline=codex.PLUM, width=3)
    bolt = [(x + 10, y - 40), (x - 30, y + 12), (x - 2, y + 12), (x - 14, y + 52), (x + 30, y - 4), (x + 2, y - 4)]
    d.polygon(bolt, fill=codex.GOLD, outline=codex.PLUM)


def port_icon(d, center):
    x, y = center
    d.rounded_rectangle([x - 70, y - 24, x + 70, y + 24], radius=24, fill=(176, 184, 196))
    d.rounded_rectangle([x - 62, y - 16, x + 62, y + 16], radius=16, fill=(20, 20, 30))
    d.rectangle([x - 48, y - 5, x + 48, y + 5], fill=(226, 222, 210))


def draw(highlight=None):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    laptop = codex.fit(codex.sprite("laptop"), 400, 300)
    codex.place(canvas, laptop, (330, 470))
    d.line([(520, 470), (PORT[0] - 70, PORT[1])], fill=(176, 184, 196), width=10)

    for job, (sprite, (x, y), color, _, _) in JOBS.items():
        if highlight not in (None, job):     # a dimmed job's line fades toward the background
            color = tuple(round(c * 0.3 + b * 0.7) for c, b in zip(color, codex.INDIGO))
        d.line([(PORT[0] + 70, PORT[1]), (x - 130, y)], fill=color, width=10)
    port_icon(d, PORT)
    d.text((PORT[0], PORT[1] + 64), "USB-C", font=codex.font(40), anchor="mm", fill=codex.PARCHMENT)

    for job, (sprite, center, color, title, how) in JOBS.items():
        if sprite:
            codex.place(canvas, codex.fit(codex.sprite(sprite), 200, 170), center)
        else:
            charger(d, center)
        x, y = center
        d.ellipse([x + 140, y - 46, x + 164, y - 22], fill=color)
        d.text((x + 180, y - 34), title, font=codex.font(48), anchor="lm", fill=codex.PARCHMENT)
        d.text((x + 150, y + 26), how, font=codex.font(34), anchor="lm", fill=codex.SLATE)

    if highlight:
        veil = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        shade = ImageDraw.Draw(veil)
        for job, (_, (x, y), _, _, _) in JOBS.items():
            if job != highlight:
                shade.rectangle([x - 140, y - 125, WIDTH, y + 125], fill=DIM)
        canvas.alpha_composite(veil)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=list(JOBS), help="light one job, dim the rest")
    args = parser.parse_args()
    name = "usb-c-jobs" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
