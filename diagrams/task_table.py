"""A task manager's process list, drawn as a table: process, status, CPU, and memory.

    python diagrams/task_table.py                          # the list, as the class first sees it
    python diagrams/task_table.py --highlight "Slide show" # that row marked: the one to end

The columns and the two rows that belong to the OS itself match the task tables that
"Be the OS for a Day" (theme/games/osday.js) draws in the page, so the worked example
and the game look alike. The example is fixed and illustrative: an 8 GB laptop, one
app not responding. Pass --rows to draw other values: a JSON list of
[name, status, cpu %, memory GB, is_system].

Writes images/diagrams/task-table.webp, or task-table-<highlight>.webp.
"""

import argparse
import json

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
RAM_GB = 8
ROWS = [  # (process, status, CPU %, memory GB, part of the OS?)
    ("Slide show", "Not responding", 0, 1.9, False),
    ("Browser", "Running", 4, 2.4, False),
    ("Word processor", "Running", 1, 0.8, False),
    ("Music", "Running", 2, 0.4, False),
    ("System (the OS itself)", "Running", 3, 1.2, True),
    ("Security service (part of the OS)", "Running", 1, 0.6, True),
]
COLUMNS = [("Process", 60, "l"), ("Status", 820, "l"), ("CPU", 1250, "r"), ("Memory", 1530, "r")]
WIDTH, ROW_H, HEAD_H, TOP = 1600, 84, 90, 30


def draw(rows, highlight=None):
    height = TOP + HEAD_H + ROW_H * (len(rows) + 1) + 40
    canvas = codex.card(WIDTH, height)
    d = ImageDraw.Draw(canvas)
    face, bold = codex.font(40), codex.font(42)

    def cells(y, values, fill):
        for (_, x, align), value in zip(COLUMNS, values):
            d.text((x, y), value, font=face, anchor="lm" if align == "l" else "rm", fill=fill)

    d.rounded_rectangle([30, TOP, WIDTH - 30, TOP + HEAD_H], radius=14, fill=RAISED)
    for name, x, align in COLUMNS:
        d.text((x, TOP + HEAD_H // 2), name, font=bold, anchor="lm" if align == "l" else "rm", fill=codex.GOLD)

    y = TOP + HEAD_H
    for name, status, cpu, gb, system in rows:
        mid = y + ROW_H // 2
        if name == highlight:
            d.rounded_rectangle([34, y + 6, WIDTH - 34, y + ROW_H - 6], radius=12, outline=codex.EMBER, width=6)
        status_fill = codex.EMBER if status == "Not responding" else (codex.SLATE if system else codex.PARCHMENT)
        cells(mid, [name, "", f"{cpu}%", f"{gb:.1f} GB"], codex.SLATE if system else codex.PARCHMENT)
        d.text((COLUMNS[1][1], mid), status, font=face, anchor="lm", fill=status_fill)
        if status == "Not responding":   # a warning mark as well as the color
            d.polygon([(COLUMNS[1][1] - 52, mid + 16), (COLUMNS[1][1] - 18, mid + 16), (COLUMNS[1][1] - 35, mid - 16)],
                      outline=codex.EMBER, width=4)
        y += ROW_H
        d.line([50, y, WIDTH - 50, y], fill=RAISED, width=2)

    total_cpu = min(100, sum(r[2] for r in rows))
    total_gb = sum(r[3] for r in rows)
    cells(y + ROW_H // 2, ["All processes", "", f"{total_cpu}%", f"{total_gb:.1f} of {RAM_GB} GB"], codex.CYAN)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", help="the process name to mark")
    parser.add_argument("--rows", help="JSON list of [name, status, cpu, gb, is_system]")
    args = parser.parse_args()
    rows = [tuple(r) for r in json.loads(args.rows)] if args.rows else ROWS
    name = "task-table" + (f"-{args.highlight.lower().replace(' ', '-')}" if args.highlight else "")
    print(codex.save(draw(rows, args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
