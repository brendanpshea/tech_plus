"""The input-processing-output-storage (IPOS) cycle, built from stock sprites.

    python diagrams/ipos.py                         # all four stages
    python diagrams/ipos.py --highlight processing  # one stage lit, the rest dimmed

Input flows to processing and on to output; processing both saves to and loads from
storage, so that arrow points both ways. Writes images/diagrams/ipos.webp, or
ipos-<stage>.webp with --highlight.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1280, 700
RAISED = (59, 58, 85)
DIM = codex.INDIGO + (175,)

# stage: (panel box, [(sprite, fit width, fit height, center)])
STAGES = {
    "input": ((40, 60, 400, 370), [("keyboard", 230, 120, (175, 200)),
                                    ("mouse", 100, 100, (330, 190)),
                                    ("webcam", 100, 110, (300, 300))]),
    "processing": ((460, 60, 820, 370), [("cpu", 230, 170, (640, 220))]),
    "output": ((880, 60, 1240, 370), [("monitor", 200, 150, (1000, 190)),
                                      ("headset", 100, 110, (1165, 190)),
                                      ("printer", 130, 110, (1060, 305))]),
    "storage": ((460, 450, 820, 670), [("ssd", 150, 100, (575, 580)),
                                        ("flash-drive", 130, 90, (725, 580))]),
}


def arrow(draw, start, end, both=False, width=10, head=26):
    """A thick cyan arrow from start to end (and back, if both)."""
    (x0, y0), (x1, y1) = start, end
    draw.line([x0, y0, x1, y1], fill=codex.CYAN, width=width)

    def tip(fx, fy, tx, ty):
        dx, dy = tx - fx, ty - fy
        length = (dx * dx + dy * dy) ** 0.5
        ux, uy = dx / length, dy / length
        bx, by = tx - ux * head, ty - uy * head
        draw.polygon([(tx, ty), (bx - uy * head * 0.6, by + ux * head * 0.6),
                      (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=codex.CYAN)

    tip(x0, y0, x1, y1)
    if both:
        tip(x1, y1, x0, y0)


def draw(highlight=None):
    canvas = codex.card(WIDTH, HEIGHT)
    pen = ImageDraw.Draw(canvas)
    for stage, (box, sprites) in STAGES.items():
        pen.rounded_rectangle(box, radius=18, fill=RAISED)
        pen.text((box[0] + 24, box[1] + 30), stage.capitalize(), font=codex.font(34),
                 fill=codex.GOLD, anchor="lm")
        for name, w, h, center in sprites:
            codex.place(canvas, codex.fit(codex.sprite(name), w, h), center)

    if highlight:
        veil = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        shade = ImageDraw.Draw(veil)
        for stage, (box, _) in STAGES.items():
            if stage != highlight:
                shade.rounded_rectangle(box, radius=18, fill=DIM)
        canvas.alpha_composite(veil)
        pen.rounded_rectangle(STAGES[highlight][0], radius=18, outline=codex.GOLD, width=6)

    arrow(pen, (402, 215), (458, 215))
    arrow(pen, (822, 215), (878, 215))
    arrow(pen, (640, 374), (640, 446), both=True)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=list(STAGES), help="light one stage, dim the rest")
    args = parser.parse_args()
    name = "ipos" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
