"""What happens when you double-click a file, in five numbered steps.

    python diagrams/double_click.py

Each step is one part of Lecture 8: the extension (Part 1), the app for it (Part 1),
permission (Part 2), a process (Part 3), the path (Part 1). Writes
images/diagrams/double-click.webp.
"""

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
STEPS = [
    ("Read the extension", "budget.xlsx: a spreadsheet"),
    ("Find the app for it", ".xlsx opens with Spreadsheets"),
    ("Check permission", "may Ada read this file?"),
    ("Start a process", "Spreadsheets is now running"),
    ("Open the file by its path", "C:\\Users\\Ada\\Documents\\budget.xlsx"),
]


def draw():
    w, row = 1500, 170
    h = 40 + row * len(STEPS)
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    for i, (step, example) in enumerate(STEPS):
        y0 = 30 + i * row
        d.rounded_rectangle((130, y0, w - 30, y0 + row - 34), radius=16, fill=RAISED)
        cy = y0 + (row - 34) / 2
        d.ellipse((30, cy - 45, 120, cy + 45), fill=codex.GOLD)
        d.text((75, cy), str(i + 1), font=codex.font(56), anchor="mm", fill=codex.INDIGO)
        d.text((170, cy - 28), step, font=codex.font(52), anchor="lm", fill=codex.PARCHMENT)
        d.text((170, cy + 34), example, font=codex.font(42), anchor="lm", fill=codex.CYAN)
        if i < len(STEPS) - 1:
            d.polygon([(75, y0 + row - 22), (60, y0 + row - 44), (90, y0 + row - 44)], fill=codex.GOLD)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "double-click").relative_to(codex.ROOT))
