"""CompTIA's six-step troubleshooting method as a flow, with the loop back on a failed test.

    python diagrams/troubleshooting_flow.py                    # all six steps
    python diagrams/troubleshooting_flow.py --highlight 2,3    # those steps lit, the rest dimmed

Two rows: finding the cause (identify, theorize, test) and fixing it (plan and fix,
verify, document). The second row runs right to left, so the flow snakes down from
step 3 to step 4. An arc from step 3 back to step 2 is the loop CompTIA describes:
if the test doesn't confirm the theory, form a new one, or escalate.

Writes images/diagrams/troubleshooting-flow.webp, or troubleshooting-flow-2-3.webp
with --highlight 2,3.
"""

import argparse
from math import cos, hypot, radians, sin

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1700, 820
RAISED = (59, 58, 85)
BOX_W, BOX_H = 470, 190
COLUMNS = (85, 615, 1145)              # box left edges
ROWS = (190, 520)                      # box top edges
STEPS = [                              # (title, detail); steps 1-3 on row 1, 4-6 on row 2 right to left
    ("Identify the problem", "Ask, reproduce it,\nfind what changed"),
    ("Establish a theory", "Question the obvious;\nresearch the problem"),
    ("Test the theory", "Confirmed? Plan the fix"),
    ("Plan and fix", "Plan the fix, then\ncarry it out"),
    ("Verify", "It all works;\nprevent a repeat"),
    ("Document", "What you found,\ndid, and learned"),
]
FIND, FIX = codex.CYAN, codex.MOSS


def box_at(step):
    """Top-left corner of a step's box (steps count from 1)."""
    if step <= 3:
        return COLUMNS[step - 1], ROWS[0]
    return COLUMNS[6 - step], ROWS[1]


def fade(color, lit):
    """A color at full strength, or most of the way to the background when dimmed."""
    return color if lit else tuple(round(c * 0.3 + b * 0.7) for c, b in zip(color, codex.INDIGO))


def arrow(d, start, end, fill, width=8, head=24):
    (x0, y0), (x1, y1) = start, end
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    ux, uy = (x1 - x0) / length, (y1 - y0) / length
    bx, by = x1 - ux * head, y1 - uy * head
    d.line([x0, y0, bx, by], fill=fill, width=width)
    d.polygon([(x1, y1), (bx - uy * head * 0.6, by + ux * head * 0.6),
               (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=fill)


def draw(highlight=()):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    lit = lambda step: not highlight or step in highlight

    # Row captions
    d.text((COLUMNS[0], ROWS[0] - 30), "Find the cause", font=codex.font(36), anchor="ls", fill=fade(FIND, any(map(lit, (1, 2, 3)))))
    d.text((COLUMNS[0], ROWS[1] + BOX_H + 62), "Fix it, and close it out", font=codex.font(36), anchor="ls",
           fill=fade(FIX, any(map(lit, (4, 5, 6)))))

    # The loop: a failed test goes back to a new theory (or up the chain)
    # An arc over the top of steps 2 and 3, ending in an arrowhead aimed along it.
    x2, x3 = COLUMNS[1] + BOX_W // 2, COLUMNS[2] + BOX_W // 2
    top = ROWS[0]
    cx, a, b = (x2 + x3) / 2, (x3 - x2) / 2, 100
    loop = fade(codex.GOLD, lit(2) or lit(3))
    d.arc([x2, top - b, x3, top + b], start=207, end=338, fill=loop, width=8)
    t = radians(207)
    end = (cx + a * cos(t), top + b * sin(t))
    tangent = (a * sin(t), -b * cos(t))              # heading toward step 2
    size = hypot(*tangent)
    arrow(d, end, (end[0] + tangent[0] / size * 40, end[1] + tangent[1] / size * 40), loop, width=8, head=26)
    d.text((cx, top - b - 40), "Not confirmed: a new theory, or escalate", font=codex.font(30),
           anchor="mm", fill=fade(codex.PARCHMENT, lit(2) or lit(3)))

    # Arrows between steps
    gray = codex.SLATE
    for a, b in ((1, 2), (2, 3), (4, 5), (5, 6)):
        (ax, ay), (bx, by) = box_at(a), box_at(b)
        y = ay + BOX_H // 2
        if bx > ax:
            arrow(d, (ax + BOX_W + 6, y), (bx - 6, y), gray)
        else:
            arrow(d, (ax - 6, y), (bx + BOX_W + 6, y), gray)
    x = COLUMNS[2] + BOX_W // 2
    arrow(d, (x, ROWS[0] + BOX_H + 6), (x, ROWS[1] - 6), gray)

    # The six boxes
    for step, (title, detail) in enumerate(STEPS, start=1):
        on = lit(step)
        left, top = box_at(step)
        accent = FIND if step <= 3 else FIX
        d.rounded_rectangle([left, top, left + BOX_W, top + BOX_H], radius=20, fill=fade(RAISED, on),
                            outline=fade(accent, on) if highlight and on else None, width=5)
        cx, cy = left + 58, top + 58
        d.ellipse([cx - 34, cy - 34, cx + 34, cy + 34], fill=fade(accent, on))
        d.text((cx, cy), str(step), font=codex.font(44), anchor="mm", fill=fade(codex.INDIGO, on) if on else codex.INDIGO)
        d.text((left + 108, cy), title, font=codex.font(36), anchor="lm", fill=fade(codex.PARCHMENT, on))
        d.multiline_text((left + 108, top + 104), detail, font=codex.font(30), anchor="la",
                         fill=fade(codex.SLATE, on), spacing=6)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", help="steps to light, e.g. 2,3; the rest are dimmed")
    args = parser.parse_args()
    steps = tuple(int(s) for s in args.highlight.split(",")) if args.highlight else ()
    name = "troubleshooting-flow" + ("-" + "-".join(map(str, steps)) if steps else "")
    print(codex.save(draw(steps), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
