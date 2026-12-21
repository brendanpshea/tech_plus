"""One command line with its parts labeled: prompt, command, option, argument.

    python diagrams/command_parts.py

A Windows Command Prompt line: dir lists a folder, /a includes hidden files, and
Documents names the folder (curriculum/data/command-line.yml). Writes
images/diagrams/command-parts.webp.
"""

from PIL import ImageDraw

import codex

PARTS = [  # (text, label, second line, colour)
    ("C:\\Users\\Ada>", "prompt", "the folder you are in", codex.SLATE),
    ("dir", "command", "what to do", codex.GOLD),
    ("/a", "option", "how to do it", codex.CYAN),
    ("Documents", "argument", "what to do it to", codex.MOSS),
]


def draw():
    w, h = 1600, 470
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((30, 30, w - 30, 190), radius=14, fill=codex.PLUM, outline=codex.SLATE, width=3)
    big = codex.font(72)
    space = d.textlength(" ", font=big)
    total = sum(d.textlength(t, font=big) for t, *_ in PARTS) + space * (len(PARTS) - 1)
    x = (w - total) / 2
    centres = []
    for text, label, note, colour in PARTS:
        tw = d.textlength(text, font=big)
        d.text((x, 110), text, font=big, anchor="lm", fill=colour if colour != codex.SLATE else codex.PARCHMENT)
        d.line((x, 200, x, 215, x + tw, 215, x + tw, 200), fill=colour, width=5)
        centres.append(x + tw / 2)
        x += tw + space
    # labels below, spread evenly so they do not crowd
    slots = [w * (i + 0.5) / len(PARTS) for i in range(len(PARTS))]
    for (text, label, note, colour), cx, sx in zip(PARTS, centres, slots):
        d.line((cx, 215, cx, 250, sx, 280, sx, 300), fill=colour, width=4)
        d.text((sx, 340), label, font=codex.font(52), anchor="mm", fill=colour if colour != codex.SLATE else codex.PARCHMENT)
        d.text((sx, 405), note, font=codex.font(36), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "command-parts").relative_to(codex.ROOT))
