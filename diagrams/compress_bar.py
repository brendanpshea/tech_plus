"""How much zipping saves, by kind of file: measured sizes as bars.

    python diagrams/compress_bar.py

Each row is one file, before (the outline, 100%) and after zipping (the filled part).
The numbers are measured, not made up: see zip_savings_measured in
curriculum/data/file-types.yml for the files and the method. Writes
images/diagrams/compress-bar.webp.
"""

import yaml
from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
ROWS = [  # (file in the data, label on the bar)
    ("notes.txt", "Text (.txt)"),
    ("sales.csv", "Table as text (.csv)"),
    ("notes.docx", "Document (.docx)"),
    ("sales.xlsx", "Spreadsheet (.xlsx)"),
    ("photo.jpg", "Photo (.jpg)"),
    ("sound.mp3", "Song (.mp3)"),
    ("video.mp4", "Video (.mp4)"),
]


def draw():
    data = yaml.safe_load(open(codex.ROOT / "curriculum/data/file-types.yml"))["zip_savings_measured"]["results"]
    w, row = 1600, 112
    h = 150 + row * len(ROWS) + 40
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    x0, x1 = 560, 1330
    d.text((40, 60), "Size after zipping, as a share of the size before", font=codex.font(46), anchor="lm", fill=codex.GOLD)
    d.text((x1 + 30, 60), "Saved", font=codex.font(46), anchor="lm", fill=codex.GOLD)
    for i, (key, label) in enumerate(ROWS):
        before, after, saved = data[key]
        y = 150 + i * row + row // 2
        shrinks = saved >= 20
        d.text((40, y), label, font=codex.font(44), anchor="lm", fill=codex.PARCHMENT)
        d.rounded_rectangle((x0, y - 32, x1, y + 32), radius=10, outline=codex.SLATE, width=4)
        right = x0 + (x1 - x0) * after / before
        d.rounded_rectangle((x0, y - 32, right, y + 32), radius=10, fill=codex.MOSS if shrinks else codex.SLATE)
        d.text((x1 + 30, y), f"{saved}%", font=codex.font(50), anchor="lm", fill=codex.MOSS if shrinks else codex.PARCHMENT)
        if i == 1:
            d.line((40, y + row // 2, w - 40, y + row // 2), fill=RAISED, width=3)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "compress-bar").relative_to(codex.ROOT))
