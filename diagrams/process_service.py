"""Processes and services: apps with windows above a line, services with no window below it.

    python diagrams/process_service.py

The print spooler and the time service are named because Microsoft's documentation
describes each as a service (curriculum/data/os-components.yml). Writes
images/diagrams/process-service.webp.
"""

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)


def window(d, box, title):
    x0, y0, x1, y1 = box
    d.rounded_rectangle(box, radius=12, fill=RAISED, outline=codex.CYAN, width=5)
    d.rectangle((x0 + 3, y0 + 3, x1 - 3, y0 + 46), fill=codex.CYAN)
    for i in range(3):
        cx = x1 - 30 - i * 34
        d.ellipse((cx - 9, y0 + 15, cx + 9, y0 + 33), fill=codex.INDIGO)
    d.text(((x0 + x1) / 2, (y0 + 46 + y1) / 2), title, font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)


def service(d, box, title, note):
    x0, y0, x1, y1 = box
    codex.dashed(d, (x0, y0), (x1, y0), codex.VIOLET, width=5)
    codex.dashed(d, (x0, y1), (x1, y1), codex.VIOLET, width=5)
    codex.dashed(d, (x0, y0), (x0, y1), codex.VIOLET, width=5)
    codex.dashed(d, (x1, y0), (x1, y1), codex.VIOLET, width=5)
    d.text(((x0 + x1) / 2, y0 + 60), title, font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    d.text(((x0 + x1) / 2, y0 + 125), note, font=codex.font(38), anchor="mm", fill=codex.SLATE)


def draw():
    w, h = 1600, 830
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    d.text((40, 50), "Processes you started: each has a window", font=codex.font(48), anchor="lm", fill=codex.CYAN)
    for i, name in enumerate(["Browser", "Word processor", "Music"]):
        x0 = 40 + i * 515
        window(d, (x0, 110, x0 + 480, 360), name)
    d.line((30, 440, w - 30, 440), fill=codex.GOLD, width=6)
    d.text((w / 2, 440), "  what you see  /  what runs in the background  ", font=codex.font(36), anchor="mm", fill=codex.GOLD)
    label_box = d.textbbox((w / 2, 440), "  what you see  /  what runs in the background  ", font=codex.font(36), anchor="mm")
    d.rectangle(label_box, fill=codex.INDIGO)
    d.text((w / 2, 440), "what you see  /  what runs in the background", font=codex.font(36), anchor="mm", fill=codex.GOLD)
    d.text((40, 520), "Services: no window, started with the OS", font=codex.font(48), anchor="lm", fill=codex.VIOLET)
    service(d, (40, 590, 770, 790), "Print spooler", "holds the print jobs")
    service(d, (830, 590, 1560, 790), "Time service", "keeps the clock right")
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "process-service").relative_to(codex.ROOT))
