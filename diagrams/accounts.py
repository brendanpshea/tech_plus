"""Two kinds of account and what each may do: a standard account and an administrator.

    python diagrams/accounts.py

Four actions down the side, the two accounts across the top, a tick or a cross in each
cell, and a short note where the OS stops to ask. The rows follow Microsoft's account
of User Account Control: a standard user may change the time zone but not the system
clock, and installing software needs an administrator's approval (a consent prompt for
an administrator, a credential prompt for a standard user). Ticks and crosses differ
in shape as well as color.

Writes images/diagrams/accounts.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 820
RAISED = (59, 58, 85)
COL_STD, COL_ADMIN = 920, 1360
ROWS = [  # (action, standard: (allowed, note), administrator: (allowed, note))
    ("Run apps and save your own work", (True, ""), (True, "")),
    ("Change the time zone", (True, ""), (True, "")),
    ("Change the computer's clock", (False, "asks an administrator"), (True, "after a Yes")),
    ("Install software for everyone", (False, "asks an administrator"), (True, "after a Yes")),
]


def tick(d, center, size=26):
    x, y = center
    d.line([x - size, y, x - size * 0.3, y + size * 0.75, x + size, y - size * 0.8], fill=codex.MOSS, width=10, joint="curve")


def cell(d, center, allowed, note):
    x, y = center
    mark_y = y - 16 if note else y
    if allowed:
        tick(d, (x, mark_y))
    else:
        codex.times(d, (x, mark_y), 22, fill=codex.EMBER, width=10)
    if note:
        d.text((x, y + 34), note, font=codex.font(32), anchor="mm", fill=codex.PARCHMENT)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([30, 30, WIDTH - 30, 140], radius=14, fill=RAISED)
    d.text((COL_STD, 85), "Standard", font=codex.font(46), anchor="mm", fill=codex.CYAN)
    d.text((COL_ADMIN, 85), "Administrator", font=codex.font(46), anchor="mm", fill=codex.GOLD)
    d.text((60, 85), "What you want to do", font=codex.font(42), anchor="lm", fill=codex.PARCHMENT)
    row_h = 160
    for i, (action, std, admin) in enumerate(ROWS):
        mid = 140 + row_h * i + row_h // 2
        d.text((60, mid), action, font=codex.font(42), anchor="lm", fill=codex.PARCHMENT)
        cell(d, (COL_STD, mid), *std)
        cell(d, (COL_ADMIN, mid), *admin)
        if i < len(ROWS) - 1:
            d.line([50, mid + row_h // 2, WIDTH - 50, mid + row_h // 2], fill=RAISED, width=2)
    return canvas


def main():
    print(codex.save(draw(), "accounts").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
