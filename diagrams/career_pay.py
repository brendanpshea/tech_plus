"""Median annual pay for the tech occupations the course features, as a bar chart.

    python diagrams/career_pay.py

Reads curriculum/data/bls-computer-it-occupations.yml (BLS Occupational Outlook
Handbook figures). Cyan bars are BLS's computer and IT group; gold bars are other
occupations the course spotlights. The dashed line is the median for all U.S.
occupations. Writes images/diagrams/career-pay.webp.
"""

import yaml
from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1280, 860
LABEL_RIGHT, BAR_X, BAR_MAX = 590, 610, 520
TOP, ROW = 120, 46

SHORT = {
    "Computer and Information Systems Managers": "Computer & information systems managers",
    "Computer and Information Research Scientists": "Computer & information research scientists",
    "Software Developers, Quality Assurance Analysts, and Testers": "Software developers, QA analysts & testers",
    "Database Administrators and Architects": "Database administrators & architects",
    "Web Developers and Digital Designers": "Web developers & digital designers",
    "Network and Computer Systems Administrators": "Network & computer systems administrators",
}


def load():
    with open(codex.ROOT / "curriculum" / "data" / "bls-computer-it-occupations.yml",
              encoding="utf-8") as f:
        return yaml.safe_load(f)


def dashed_vertical(pen, x, top, bottom, fill):
    for y in range(top, bottom, 18):
        pen.line([x, y, x, min(y + 10, bottom)], fill=fill, width=3)


def draw():
    data = load()
    jobs = sorted(data["occupations"], key=lambda o: o["median_pay"], reverse=True)
    largest = jobs[0]["median_pay"]
    canvas = codex.card(WIDTH, HEIGHT)
    pen = ImageDraw.Draw(canvas)

    def x_for(pay):
        return BAR_X + round(BAR_MAX * pay / largest)

    bottom = TOP + ROW * len(jobs)
    everyone = data["group"]["all_occupations_median_pay"]
    dashed_vertical(pen, x_for(everyone), TOP - 30, bottom, codex.PARCHMENT)
    pen.text((x_for(everyone) + 10, TOP - 42), f"All U.S. occupations: ${everyone:,}",
             font=codex.font(24), fill=codex.PARCHMENT, anchor="lm")

    for i, job in enumerate(jobs):
        y = TOP + i * ROW + ROW // 2
        name = SHORT.get(job["title"], job["title"].capitalize())
        name = name[0] + name[1:].lower() if name == job["title"] else name
        pen.text((LABEL_RIGHT, y), name, font=codex.font(24), fill=codex.PARCHMENT, anchor="rm")
        color = codex.CYAN if job["in_group"] else codex.GOLD
        pen.rectangle([BAR_X, y - 15, x_for(job["median_pay"]), y + 15], fill=color,
                      outline=codex.PLUM, width=2)
        pen.text((x_for(job["median_pay"]) + 12, y), f"${job['median_pay']:,}",
                 font=codex.font(24), fill=codex.PARCHMENT, anchor="lm")

    legend_y = bottom + 45
    pen.rectangle([60, legend_y - 12, 88, legend_y + 12], fill=codex.CYAN, outline=codex.PLUM, width=2)
    pen.text((100, legend_y), "BLS computer and IT occupations", font=codex.font(24),
             fill=codex.PARCHMENT, anchor="lm")
    pen.rectangle([520, legend_y - 12, 548, legend_y + 12], fill=codex.GOLD, outline=codex.PLUM, width=2)
    pen.text((560, legend_y), "Other occupations featured in this course", font=codex.font(24),
             fill=codex.PARCHMENT, anchor="lm")
    pen.text((60, HEIGHT - 30),
             f"Median annual pay, May {data['pay_year']}. Source: U.S. Bureau of Labor Statistics, "
             f"Occupational Outlook Handbook (accessed {data['accessed']}).",
             font=codex.font(20), fill=(154, 167, 188), anchor="lm")
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "career-pay").relative_to(codex.ROOT))
