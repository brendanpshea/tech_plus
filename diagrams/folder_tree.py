"""A folder tree with one file picked out, and its path written beneath.

    python diagrams/folder_tree.py               # the tree and the file (slide 8)
    python diagrams/folder_tree.py --highlight   # the route numbered, one step per separator (slide 9)

The tree is drawn the way a file manager shows it: each level indented. The path is
written in Windows form, and the same file's path on macOS or Linux. The names are an
example. Writes images/diagrams/folder-tree.webp or folder-tree-path.webp.
"""

import argparse

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
# (depth, name, is_folder, on_the_route)
TREE = [
    (0, "C:\\", True, True),
    (1, "Users", True, True),
    (2, "Ada", True, True),
    (3, "Documents", True, True),
    (4, "budget.xlsx", False, True),
    (4, "essay.docx", False, False),
    (3, "Pictures", True, False),
    (2, "Ben", True, False),
]
ROW, INDENT, LEFT, TOP = 86, 110, 70, 40


def folder_icon(d, x, y, colour):
    d.rectangle((x, y - 18, x + 24, y - 10), fill=colour)
    d.rounded_rectangle((x, y - 12, x + 54, y + 22), radius=4, fill=colour)


def file_icon(d, x, y, colour):
    d.polygon([(x + 6, y - 24), (x + 32, y - 24), (x + 44, y - 12), (x + 44, y + 24), (x + 6, y + 24)], outline=colour, width=4)


def draw(highlight):
    w, h = 1500, TOP + ROW * len(TREE) + 270
    canvas = codex.card(w, h)
    d = ImageDraw.Draw(canvas)
    face = codex.font(50)
    step = 0
    for i, (depth, name, folder, route) in enumerate(TREE):
        y = TOP + ROW * i + ROW // 2
        x = LEFT + INDENT * depth
        if depth:   # the branch line from the parent
            parent = max(j for j in range(i) if TREE[j][0] == depth - 1)
            d.line((x - INDENT + 27, TOP + ROW * parent + ROW // 2 + 24, x - INDENT + 27, y), fill=codex.SLATE, width=3)
            d.line((x - INDENT + 27, y, x - 10, y), fill=codex.SLATE, width=3)
        lit = route and (highlight or not folder)
        colour = codex.GOLD if lit else (codex.SLATE if folder else codex.PARCHMENT)
        (folder_icon if folder else file_icon)(d, x, y, colour)
        d.text((x + 74, y), name, font=face, anchor="lm", fill=codex.GOLD if lit else codex.PARCHMENT)
        if lit and not folder:
            tw = d.textlength(name, font=face)
            d.rounded_rectangle((x + 60, y - 38, x + 90 + tw, y + 38), radius=12, outline=codex.GOLD, width=5)
        if highlight and route:
            step += 1
            cx = 1380
            d.ellipse((cx - 34, y - 34, cx + 34, y + 34), fill=codex.GOLD)
            d.text((cx, y), str(step), font=codex.font(46), anchor="mm", fill=codex.INDIGO)
            d.line((x + 90 + d.textlength(name, font=face), y, cx - 44, y), fill=RAISED, width=3)
    # The path, beneath.
    y = TOP + ROW * len(TREE) + 40
    d.line((40, y, w - 40, y), fill=RAISED, width=3)
    parts = ["C:", "\\", "Users", "\\", "Ada", "\\", "Documents", "\\", "budget", ".xlsx"]
    big = codex.font(54)
    x = 60
    d.text((x, y + 70), "Windows:", font=codex.font(44), anchor="lm", fill=codex.SLATE)
    x = 400
    for p in parts:
        fill = codex.CYAN if p == ".xlsx" else (codex.GOLD if p == "\\" and highlight else codex.PARCHMENT)
        d.text((x, y + 70), p, font=big, anchor="lm", fill=fill)
        x += d.textlength(p, font=big)
    d.text((60, y + 170), "macOS, Linux:", font=codex.font(44), anchor="lm", fill=codex.SLATE)
    x = 400
    for p in ["/", "home", "/", "ada", "/", "Documents", "/", "budget", ".xlsx"]:
        fill = codex.CYAN if p == ".xlsx" else (codex.GOLD if p == "/" and highlight else codex.PARCHMENT)
        d.text((x, y + 170), p, font=big, anchor="lm", fill=fill)
        x += d.textlength(p, font=big)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", action="store_true")
    args = parser.parse_args()
    name = "folder-tree-path" if args.highlight else "folder-tree"
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
