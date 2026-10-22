"""The six CompTIA Tech+ domains and their share of the exam, as a bar chart.

    python diagrams/techplus_domains.py

Reads the weights from curriculum/objectives.yml, so the chart can't drift from the
source. Writes images/diagrams/techplus-domains.webp.
"""

import yaml
from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1280, 640
LABEL_X, BAR_X, BAR_MAX = 50, 740, 400
ROW, TOP = 86, 60


def domains():
    with open(codex.ROOT / "curriculum" / "objectives.yml", encoding="utf-8") as f:
        data = yaml.load(f, Loader=yaml.BaseLoader)
    return [(d["id"], d["title"], int(d["weight"])) for d in data["domains"]]


def draw():
    rows = domains()
    largest = max(weight for _, _, weight in rows)
    canvas = codex.card(WIDTH, HEIGHT)
    pen = ImageDraw.Draw(canvas)
    for i, (number, title, weight) in enumerate(rows):
        y = TOP + i * ROW
        pen.text((LABEL_X, y), number.removesuffix(".0"), font=codex.font(44),
                 fill=codex.GOLD, anchor="lm")
        pen.text((LABEL_X + 55, y), title, font=codex.font(40), fill=codex.PARCHMENT, anchor="lm")
        length = round(BAR_MAX * weight / largest)
        pen.rectangle([BAR_X, y - 26, BAR_X + length, y + 26], fill=codex.CYAN,
                      outline=codex.PLUM, width=3)
        pen.text((BAR_X + length + 16, y), f"{weight}%", font=codex.font(42),
                 fill=codex.PARCHMENT, anchor="lm")
    pen.text((LABEL_X, HEIGHT - 45), "Share of exam questions, from the FC0-U71 objectives (v1.2)",
             font=codex.font(28), fill=(154, 167, 188), anchor="lm")
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "techplus-domains").relative_to(codex.ROOT))
