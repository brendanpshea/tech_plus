"""How a device talks to the computer: the plug-in handshake, and the driver in between.

    python diagrams/device_talk.py --part handshake
    python diagrams/device_talk.py --part stack

handshake: plugging in starts a conversation. The computer asks the device who it is;
the device answers with its vendor ID, product ID, and class codes (the IDs are
written in hex, as Windows shows them); the OS finds a driver that matches. The IDs
are Microsoft's own documented example (045E is Microsoft's vendor ID).

stack: a driver translates. An app, the operating system, and a driver in layers,
with printing going out (down to a printer) and typing coming in (up from a keyboard),
each hop labeled with what it carries.

Writes images/diagrams/device-handshake.webp or device-stack.webp.
"""

import argparse

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
VENDOR, PRODUCT = "045E", "078E"          # Microsoft's documented example hardware ID (045E: Microsoft)
KEYBOARD_CHIP = ""                        # e.g. "its own chip scans the keys", once sourced


def arrow(d, start, end, fill, width=10, head=28):
    (x0, y0), (x1, y1) = start, end
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    ux, uy = (x1 - x0) / length, (y1 - y0) / length
    bx, by = x1 - ux * head, y1 - uy * head
    d.line([x0, y0, bx, by], fill=fill, width=width)
    d.polygon([(x1, y1), (bx - uy * head * 0.6, by + ux * head * 0.6),
               (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=fill)


def badge(d, center, number, fill):
    x, y = center
    d.ellipse([x - 26, y - 26, x + 26, y + 26], fill=fill)
    d.text((x, y), str(number), font=codex.font(34), anchor="mm", fill=codex.INDIGO)


def receiver(d, center):
    """A USB wireless receiver, drawn large: a small body with a USB-A plug."""
    x, y = center
    d.rectangle([x - 150, y - 34, x - 40, y + 34], fill=(184, 190, 200), outline=codex.PLUM, width=4)
    for dx in (-118, -82):
        d.rectangle([x + dx, y - 14, x + dx + 20, y + 2], fill=codex.PLUM)
    d.rounded_rectangle([x - 46, y - 52, x + 110, y + 52], radius=22, fill=(70, 72, 88), outline=codex.PLUM, width=4)
    d.ellipse([x + 70, y - 8, x + 86, y + 8], fill=codex.CYAN)


def handshake():
    canvas = codex.card(1700, 700)
    d = ImageDraw.Draw(canvas)
    codex.place(canvas, codex.fit(codex.sprite("laptop"), 380, 290), (270, 330))
    receiver(d, (1400, 315))
    d.text((1250, 412), "a USB device", font=codex.font(30), anchor="lm", fill=codex.SLATE)

    # 1: the question; 2: the answer
    arrow(d, (520, 230), (1220, 230), codex.CYAN)
    badge(d, (600, 170), 1, codex.CYAN)
    d.text((646, 170), "Who are you?", font=codex.font(40), anchor="lm", fill=codex.PARCHMENT)
    arrow(d, (1220, 400), (520, 400), codex.GOLD)
    badge(d, (600, 470), 2, codex.GOLD)
    d.text((646, 470), f"Vendor {VENDOR}, product {PRODUCT}", font=codex.font(40), anchor="lm", fill=codex.PARCHMENT)
    d.text((646, 523), "plus class codes: what kind of device it is", font=codex.font(32), anchor="lm", fill=codex.SLATE)

    # 3: the OS picks a driver
    badge(d, (110, 630), 3, codex.MOSS)
    d.text((156, 630), "The OS finds a driver that matches", font=codex.font(36), anchor="lm", fill=codex.PARCHMENT)
    return canvas


def stack():
    canvas = codex.card(1700, 940)
    d = ImageDraw.Draw(canvas)
    out_x, in_x = 560, 1150
    layers = [("App", 130), ("Operating system", 320), ("Driver", 510)]
    for name, top in layers:
        d.rounded_rectangle([330, top, 1370, top + 90], radius=18, fill=RAISED)
        d.text(((out_x + in_x) // 2, top + 45), name, font=codex.font(42), anchor="mm", fill=codex.PARCHMENT)
    d.text((out_x, 70), "Out: printing", font=codex.font(36), anchor="mm", fill=codex.CYAN)
    d.text((in_x, 70), "In: typing", font=codex.font(36), anchor="mm", fill=codex.GOLD)

    printer = codex.fit(codex.sprite("printer"), 240, 190)
    keyboard = codex.fit(codex.sprite("keyboard"), 300, 150)
    codex.place(canvas, printer, (out_x, 790))
    codex.place(canvas, keyboard, (in_x, 800))
    if KEYBOARD_CHIP:
        d.text((in_x + 175, 870), KEYBOARD_CHIP, font=codex.font(28), anchor="lm", fill=codex.SLATE)

    # Each hop sits in the gap between two layers, labeled with what it carries.
    hops = [  # (gap top, gap bottom, out label, in label)
        (220, 320, "“print this page”", "the letter A"),
        (410, 510, "a print job", "key A, pressed"),
        (600, 690, "the printer's own commands", "a code for the key"),
    ]
    for top, bottom, out_label, in_label in hops:
        arrow(d, (out_x, top + 4), (out_x, bottom - 4), codex.CYAN, width=10, head=24)
        arrow(d, (in_x, bottom - 4), (in_x, top + 4), codex.GOLD, width=10, head=24)
        mid = (top + bottom) // 2
        d.text((out_x - 26, mid), out_label, font=codex.font(32), anchor="rm", fill=codex.PARCHMENT)
        d.text((in_x + 26, mid), in_label, font=codex.font(32), anchor="lm", fill=codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--part", choices=["handshake", "stack"], required=True)
    args = parser.parse_args()
    image = handshake() if args.part == "handshake" else stack()
    print(codex.save(image, f"device-{args.part}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
