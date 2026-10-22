"""A desktop motherboard as a labeled schematic: where each part plugs in.

    python diagrams/motherboard_map.py                    # every part labeled
    python diagrams/motherboard_map.py --highlight pcie   # one part lit, the rest dimmed

The layout follows a typical ATX board seen from above, with the rear ports at the
top left: the CPU socket near the top, memory slots beside it, main power at the
right edge, expansion slots across the lower half with an M.2 slot between them, SATA
ports at the lower right, and the firmware chip near the bottom. It is a schematic,
not to scale; real boards move things around.

Writes images/diagrams/motherboard.webp, or motherboard-<part>.webp with --highlight.
"""

import argparse

from PIL import Image, ImageDraw

import codex

WIDTH, HEIGHT = 1760, 1000
BOARD = (560, 30, 1220, 970)                  # x0, y0, x1, y1
PCB = (38, 66, 60)
PCB_EDGE = (70, 104, 92)
SLOT = (24, 26, 34)
METAL = (176, 184, 196)
CONNECTOR = (232, 228, 216)
DIM = codex.INDIGO + (190,)
PORT_HEIGHTS = [36, 36, 46, 36]               # rear ports; the third is the network port

# part: label, side for the label, label's y on the canvas, where its leader line meets
# the part (board coordinates), and the boxes to light with --highlight (board coordinates)
PARTS = {
    "ports": ("Rear ports, including\nthe onboard network port", "left", 150, (76, 160),
              [(0, 50, 80, 260)]),
    "cpu": ("CPU socket", "left", 330, (200, 320), [(190, 140, 400, 350)]),
    "pcie": ("PCIe expansion slots:\nx1 (short) and x16 (long)", "left", 600, (50, 632),
             [(40, 560, 180, 600), (40, 610, 560, 655), (40, 770, 560, 815)]),
    "m2": ("M.2 slot for an NVMe SSD", "left", 720, (190, 705), [(180, 684, 540, 726)]),
    "firmware": ("Firmware chip (BIOS/UEFI)", "left", 890, (120, 888), [(110, 860, 170, 916)]),
    "ram": ("Memory (DIMM) slots", "right", 150, (560, 120), [(450, 60, 560, 540)]),
    "power": ("Main power from the PSU", "right", 400, (655, 385), [(595, 290, 660, 480)]),
    "sata": ("SATA ports for drives", "right", 850, (655, 850), [(565, 790, 655, 900)]),
}


def bx(x):
    return BOARD[0] + x


def by(y):
    return BOARD[1] + y


def box(rect, pad=0):
    x0, y0, x1, y1 = rect
    return [bx(x0) - pad, by(y0) - pad, bx(x1) + pad, by(y1) + pad]


def slot(d, x0, y0, x1, y1):
    d.rectangle(box((x0, y0, x1, y1)), fill=SLOT, outline=(90, 96, 112), width=2)
    if x1 - x0 > y1 - y0:
        d.line([bx(x0) + 6, (by(y0) + by(y1)) / 2, bx(x1) - 6, (by(y0) + by(y1)) / 2],
               fill=(70, 74, 90), width=2)
    else:
        d.line([(bx(x0) + bx(x1)) / 2, by(y0) + 6, (bx(x0) + bx(x1)) / 2, by(y1) - 6],
               fill=(70, 74, 90), width=2)


def board(d):
    d.rounded_rectangle(BOARD, radius=14, fill=PCB, outline=PCB_EDGE, width=4)
    for x, y in [(30, 30), (630, 30), (30, 910), (630, 910), (330, 470)]:
        d.ellipse([bx(x) - 9, by(y) - 9, bx(x) + 9, by(y) + 9], fill=codex.INDIGO,
                  outline=METAL, width=2)

    top = 60
    for i, h in enumerate(PORT_HEIGHTS):
        d.rectangle(box((4, top, 72, top + h)), fill=codex.CYAN if i == 2 else METAL,
                    outline=codex.PLUM, width=2)
        top += h + 10

    d.rectangle(box((200, 150, 390, 340)), fill=METAL, outline=codex.PLUM, width=3)
    d.rectangle(box((225, 175, 365, 315)), fill=(196, 160, 90))
    for i in range(1, 14):
        x, y = bx(225) + i * 10, by(175) + i * 10
        d.line([x, by(178), x, by(312)], fill=(160, 124, 60), width=1)
        d.line([bx(228), y, bx(362), y], fill=(160, 124, 60), width=1)
    d.rectangle(box((140, 18, 200, 46)), fill=CONNECTOR, outline=codex.PLUM, width=2)  # CPU power

    for i in range(4):
        slot(d, 460 + i * 24, 70, 476 + i * 24, 530)
    d.rectangle(box((605, 300, 650, 470)), fill=CONNECTOR, outline=codex.PLUM, width=2)

    slot(d, 50, 570, 170, 590)
    slot(d, 50, 620, 550, 645)
    slot(d, 50, 780, 550, 805)
    d.rectangle(box((190, 694, 530, 716)), fill=(52, 60, 74), outline=METAL, width=2)
    d.ellipse(box((520, 698, 534, 712)), fill=METAL)

    d.rectangle(box((470, 660, 560, 750)), fill=(52, 60, 74), outline=METAL, width=2)  # chipset
    for row in range(2):
        for col in range(2):
            x, y = 575 + col * 40, 800 + row * 50
            d.rectangle(box((x, y, x + 30, y + 40)), fill=SLOT, outline=METAL, width=2)
    d.rectangle(box((120, 870, 160, 906)), fill=SLOT, outline=METAL, width=2)      # firmware
    d.ellipse(box((300, 860, 352, 912)), fill=METAL, outline=codex.PLUM, width=2)  # battery


def draw(highlight=None):
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    board(d)

    if highlight:
        veil = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        shade = ImageDraw.Draw(veil)
        shade.rounded_rectangle(BOARD, radius=14, fill=DIM)
        for rect in PARTS[highlight][4]:
            shade.rectangle(box(rect, 8), fill=(0, 0, 0, 0))
        canvas.alpha_composite(veil)
        d = ImageDraw.Draw(canvas)
        for rect in PARTS[highlight][4]:
            d.rectangle(box(rect, 8), outline=codex.GOLD, width=5)

    for part, (label, side, ly, (tx, ty), _) in PARTS.items():
        tx, ty = bx(tx), by(ty)
        lit = highlight in (None, part)
        color = codex.GOLD if highlight == part else codex.PARCHMENT if lit else codex.SLATE
        line = (150, 160, 180) if lit else codex.SLATE
        if side == "left":
            lx = BOARD[0] - 40
            d.line([tx, ty, lx + 10, ly], fill=line, width=3)
            d.multiline_text((lx, ly), label, font=codex.font(34), anchor="rm", fill=color,
                             align="right", spacing=8)
        else:
            lx = BOARD[2] + 40
            d.line([tx, ty, lx - 10, ly], fill=line, width=3)
            d.multiline_text((lx, ly), label, font=codex.font(34), anchor="lm", fill=color,
                             spacing=8)
        d.ellipse([tx - 7, ty - 7, tx + 7, ty + 7], fill=codex.CYAN if lit else codex.SLATE)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=list(PARTS), help="light one part, dim the rest")
    args = parser.parse_args()
    name = "motherboard" + (f"-{args.highlight}" if args.highlight else "")
    print(codex.save(draw(args.highlight), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
