"""A UPS between the wall and a computer: which outlets keep running when the power fails.

    python diagrams/ups_outlets.py

Wall power runs into the UPS. Its battery outlets (with surge protection) feed the
computer and monitor, which keep running on battery for a few minutes if the power
fails; its surge-only outlets feed things that can simply go off, such as a printer.
A USB cable from the UPS lets it tell the computer to shut down before the battery
runs out.

Writes images/diagrams/ups-outlets.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1700, 780
CASE = (70, 72, 88)


def wall_outlet(d, center):
    x, y = center
    d.rounded_rectangle([x - 60, y - 80, x + 60, y + 80], radius=14, fill=(214, 210, 198), outline=codex.PLUM, width=4)
    for dy in (-38, 30):
        d.rectangle([x - 26, y + dy - 14, x - 16, y + dy + 14], fill=codex.PLUM)
        d.rectangle([x + 16, y + dy - 14, x + 26, y + dy + 14], fill=codex.PLUM)


def ups(d, box):
    left, top, right, bottom = box
    d.rounded_rectangle(box, radius=22, fill=CASE, outline=codex.PLUM, width=5)
    cx = (left + right) // 2
    d.text((cx, top + 60), "UPS", font=codex.font(56), anchor="mm", fill=codex.PARCHMENT)
    # A battery icon, mostly charged
    bl, bt, br, bb = cx - 80, top + 120, cx + 70, top + 200
    d.rounded_rectangle([bl, bt, br, bb], radius=10, outline=codex.PARCHMENT, width=6)
    d.rectangle([br + 4, bt + 24, br + 16, bb - 24], fill=codex.PARCHMENT)
    d.rectangle([bl + 14, bt + 14, br - 40, bb - 14], fill=codex.GOLD)
    # Two outlet groups on its side
    for y, color in ((top + 270, codex.GOLD), (top + 370, codex.SLATE)):
        d.rounded_rectangle([right - 70, y - 34, right - 16, y + 34], radius=8, fill=(214, 210, 198), outline=color, width=5)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    wall_outlet(d, (130, 390))
    d.text((130, 510), "wall power", font=codex.font(30), anchor="mm", fill=codex.SLATE)
    box = (430, 170, 730, 640)
    d.line([(190, 390), (box[0], 390)], fill=(176, 184, 196), width=10)
    ups(d, box)
    d.text(((box[0] + box[2]) // 2, 690), "a battery, plus surge protection", font=codex.font(30), anchor="mm", fill=codex.SLATE)

    # Battery outlets: the computer and monitor keep running
    gold_y, slate_y = box[1] + 270, box[1] + 370
    tower = codex.fit(codex.sprite("desktop-tower"), 170, 230)
    monitor = codex.fit(codex.sprite("monitor"), 250, 200)
    codex.place(canvas, tower, (1060, 250))
    codex.place(canvas, monitor, (1290, 250))
    d.line([(box[2] - 16, gold_y), (900, gold_y), (900, 250), (970, 250)], fill=codex.GOLD, width=10, joint="curve")
    d.text((1180, 410), "Battery outlets", font=codex.font(40), anchor="mm", fill=codex.GOLD)
    d.text((1180, 458), "keep running for minutes", font=codex.font(30), anchor="mm", fill=codex.PARCHMENT)

    # Surge-only outlets: the printer just goes off
    printer = codex.fit(codex.sprite("printer"), 220, 170)
    codex.place(canvas, printer, (1100, 600))
    d.line([(box[2] - 16, slate_y), (900, slate_y), (900, 600), (985, 600)], fill=codex.SLATE, width=10, joint="curve")
    d.text((1420, 560), "Surge-only outlets", font=codex.font(40), anchor="mm", fill=codex.SLATE)
    d.text((1420, 610), "protected, but no battery", font=codex.font(30), anchor="mm", fill=codex.PARCHMENT)

    # The USB cable: the UPS tells the computer to shut down in time
    codex.dashed(d, (box[2] - 40, box[1] + 30), (990, 150), codex.CYAN, width=6)
    d.text((820, 70), "USB: “shut down now”", font=codex.font(32), anchor="mm", fill=codex.CYAN)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "ups-outlets").relative_to(codex.ROOT))
