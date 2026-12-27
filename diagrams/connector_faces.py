"""Ports as you see them on a device: front views of common connectors, labeled.

    python diagrams/connector_faces.py --group usb       # USB-A, USB-B, micro-USB, USB-C, Lightning
    python diagrams/connector_faces.py --group display   # VGA, DVI, HDMI, DisplayPort
    python diagrams/connector_faces.py --group network   # RJ45 plug, RJ11 plug, SFP module

Each port is drawn from the front, roughly to scale within its chart (the display
chart uses a smaller scale, since a DVI port is about four times as wide as a USB-C
port). Metal shells are slate, the openings dark, the plastic tongues pale, and the
contacts gold. Shapes are simplified, but each keeps the feature that identifies it:
USB-B's beveled top, USB-C's rounded ends, HDMI's tapered bottom, DisplayPort's one
cut corner, VGA's three rows of pins. The network group shows plugs, not ports: the ends
of an RJ45 and an RJ11 cable, and the face of an SFP module with its two fiber openings.

Writes images/diagrams/connectors-<group>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

METAL = (176, 184, 196)
HOLE = (20, 20, 30)
TONGUE = (226, 222, 210)
CONTACT = codex.GOLD
VGA_BLUE = (52, 92, 170)


def rect(cx, cy, w, h):
    return [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]


def usb_a(d, cx, cy, s):
    w, h = 12.0 * s, 4.5 * s
    d.rectangle(rect(cx, cy, w, h), fill=METAL)
    d.rectangle(rect(cx, cy, w - 0.6 * s, h - 0.6 * s), fill=HOLE)
    d.rectangle(rect(cx, cy - 0.8 * s, w - 2.0 * s, 1.9 * s), fill=TONGUE)
    for i in range(4):
        x = cx - 3.4 * s + i * 2.27 * s
        d.rectangle(rect(x, cy + 0.0 * s, 1.0 * s, 0.35 * s), fill=CONTACT)


def usb_b(d, cx, cy, s):
    w, h, cut = 8.45 * s, 7.78 * s, 1.6 * s
    l, t, r, b = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    shell = [(l + cut, t), (r - cut, t), (r, t + cut), (r, b), (l, b), (l, t + cut)]
    d.polygon(shell, fill=METAL)
    inset = 0.4 * s
    inner = [(l + cut + inset * 0.4, t + inset), (r - cut - inset * 0.4, t + inset), (r - inset, t + cut + inset * 0.4),
             (r - inset, b - inset), (l + inset, b - inset), (l + inset, t + cut + inset * 0.4)]
    d.polygon(inner, fill=HOLE)
    d.rectangle(rect(cx, cy + 0.3 * s, 5.0 * s, 4.0 * s), fill=TONGUE)
    for dx in (-1.25, 1.25):
        for dy in (-1.5, 2.1):
            d.rectangle(rect(cx + dx * s, cy + dy * s, 0.9 * s, 0.3 * s), fill=CONTACT)


def micro_usb(d, cx, cy, s):
    w_top, w_bottom, h = 6.85 * s, 5.4 * s, 1.8 * s
    t, b = cy - h / 2, cy + h / 2
    d.polygon([(cx - w_top / 2, t), (cx + w_top / 2, t), (cx + w_bottom / 2, b), (cx - w_bottom / 2, b)], fill=METAL)
    i = 0.3 * s
    d.polygon([(cx - w_top / 2 + i, t + i), (cx + w_top / 2 - i, t + i),
               (cx + w_bottom / 2 - i * 0.6, b - i), (cx - w_bottom / 2 + i * 0.6, b - i)], fill=HOLE)
    d.rectangle(rect(cx, t + 0.65 * s, 3.9 * s, 0.6 * s), fill=TONGUE)
    for k in range(5):
        d.rectangle(rect(cx - 1.4 * s + k * 0.7 * s, t + 0.85 * s, 0.35 * s, 0.18 * s), fill=CONTACT)


def usb_c(d, cx, cy, s):
    w, h = 8.34 * s, 2.56 * s
    d.rounded_rectangle(rect(cx, cy, w, h), radius=h / 2, fill=METAL)
    d.rounded_rectangle(rect(cx, cy, w - 0.5 * s, h - 0.5 * s), radius=(h - 0.5 * s) / 2, fill=HOLE)
    d.rectangle(rect(cx, cy, 6.6 * s, 0.7 * s), fill=TONGUE)
    for k in range(12):
        x = cx - 2.9 * s + k * 0.53 * s
        d.rectangle(rect(x, cy - 0.3 * s, 0.28 * s, 0.14 * s), fill=CONTACT)
        d.rectangle(rect(x, cy + 0.3 * s, 0.28 * s, 0.14 * s), fill=CONTACT)


def lightning(d, cx, cy, s):
    w, h = 7.7 * s, 1.5 * s
    d.rounded_rectangle(rect(cx, cy, w + 0.6 * s, h + 0.6 * s), radius=(h + 0.6 * s) / 2, fill=METAL)
    d.rounded_rectangle(rect(cx, cy, w, h), radius=h / 2, fill=HOLE)


def screws(d, cx, cy, half_span, s):
    for x in (cx - half_span, cx + half_span):
        r = 2.4 * s
        d.regular_polygon((x, cy, r), 6, fill=METAL)
        d.ellipse([x - 1.1 * s, cy - 1.1 * s, x + 1.1 * s, cy + 1.1 * s], fill=HOLE)


def d_sub(d, cx, cy, w_top, w_bottom, h, s, insulator):
    t, b = cy - h / 2, cy + h / 2
    d.polygon([(cx - w_top / 2, t), (cx + w_top / 2, t), (cx + w_bottom / 2, b), (cx - w_bottom / 2, b)], fill=METAL)
    i = 0.9 * s
    d.polygon([(cx - w_top / 2 + i, t + i), (cx + w_top / 2 - i, t + i),
               (cx + w_bottom / 2 - i * 0.8, b - i), (cx - w_bottom / 2 + i * 0.8, b - i)], fill=insulator)


def hole(d, x, y, s, r=0.55):
    d.ellipse([x - r * s, y - r * s, x + r * s, y + r * s], fill=HOLE)


def vga(d, cx, cy, s):
    screws(d, cx, cy, 12.5 * s, s)
    d_sub(d, cx, cy, 16.9 * s, 14.0 * s, 8.4 * s, s, VGA_BLUE)
    for row, (n, dx) in enumerate([(5, 0), (5, 1.15), (5, 0)]):
        y = cy - 2.3 * s + row * 2.3 * s
        width = [2.29 * 4, 2.29 * 4, 2.29 * 4][row]
        for k in range(n):
            x = cx - width / 2 * s + k * 2.29 * s + (dx - 0.6) * s * (row == 1)
            hole(d, x, y, s)


def dvi(d, cx, cy, s):
    screws(d, cx, cy, 20.5 * s, s)
    d_sub(d, cx, cy, 34.0 * s, 31.0 * s, 10.5 * s, s, TONGUE)
    for row in range(3):
        for col in range(8):
            hole(d, cx - 12.0 * s + col * 1.9 * s, cy - 2.6 * s + row * 2.6 * s, s, 0.5)
    fx = cx + 9.5 * s                       # the flat blade slot, with four holes around it
    d.rectangle(rect(fx, cy, 3.8 * s, 0.8 * s), fill=HOLE)
    for dx, dy in [(-1.2, -1.7), (1.2, -1.7), (-1.2, 1.7), (1.2, 1.7)]:
        hole(d, fx + dx * s, cy + dy * s, s, 0.45)


def hdmi(d, cx, cy, s):
    w, h, cut = 13.9 * s, 4.45 * s, 1.3 * s
    l, t, r, b = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    d.polygon([(l, t), (r, t), (r, b - cut), (r - cut, b), (l + cut, b), (l, b - cut)], fill=METAL)
    i = 0.4 * s
    d.polygon([(l + i, t + i), (r - i, t + i), (r - i, b - cut), (r - cut, b - i), (l + cut, b - i), (l + i, b - cut)],
              fill=HOLE)
    d.rectangle(rect(cx, cy - 0.3 * s, 10.0 * s, 1.0 * s), fill=TONGUE)
    for k in range(10):
        d.rectangle(rect(cx - 4.4 * s + k * 0.98 * s, cy + 0.08 * s, 0.45 * s, 0.22 * s), fill=CONTACT)


def displayport(d, cx, cy, s):
    w, h, cut = 16.1 * s, 4.76 * s, 1.6 * s
    l, t, r, b = cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2
    d.polygon([(l, t), (r, t), (r, b), (l + cut, b), (l, b - cut)], fill=METAL)
    i = 0.4 * s
    d.polygon([(l + i, t + i), (r - i, t + i), (r - i, b - i), (l + cut, b - i), (l + i, b - cut)], fill=HOLE)
    d.rectangle(rect(cx + 0.3 * s, cy - 0.3 * s, 11.5 * s, 1.0 * s), fill=TONGUE)
    for k in range(10):
        d.rectangle(rect(cx - 4.7 * s + k * 1.1 * s, cy + 0.08 * s, 0.5 * s, 0.22 * s), fill=CONTACT)


def rj_plug(d, cx, cy, w, h, positions, contacts, s):
    """A modular plug from the front: clear body, gold contacts on top, clip below."""
    d.rounded_rectangle(rect(cx, cy, w * s, h * s), radius=0.5 * s, fill=TONGUE)
    d.rectangle(rect(cx, cy + (h / 2 + 0.7) * s, 3.2 * s, 1.4 * s), fill=METAL)
    d.rectangle(rect(cx, cy + 0.9 * s, (w - 2.2) * s, (h - 4.0) * s), fill=METAL)
    pitch = 1.02 * s
    first = (positions - contacts) // 2
    for k in range(positions):
        x = cx + (k - (positions - 1) / 2) * pitch
        top = cy - h / 2 * s + 0.5 * s
        d.rectangle([x - 0.32 * s, top, x + 0.32 * s, top + 2.0 * s], fill=CONTACT if first <= k < first + contacts else HOLE)


def rj45(d, cx, cy, s):
    rj_plug(d, cx, cy, 11.7, 8.3, 8, 8, s)


def rj11(d, cx, cy, s):
    rj_plug(d, cx, cy, 9.65, 6.6, 6, 4, s)


def sfp(d, cx, cy, s):
    d.rounded_rectangle(rect(cx, cy, 13.4 * s, 8.5 * s), radius=0.5 * s, fill=METAL)
    for dx in (-3.1, 3.1):
        d.rectangle(rect(cx + dx * s, cy + 0.2 * s, 5.0 * s, 5.4 * s), fill=HOLE)
        d.ellipse(rect(cx + dx * s, cy + 0.2 * s, 2.0 * s, 2.0 * s), fill=codex.CYAN)


GROUPS = {
    "usb": (22, [
        (usb_a, "USB-A", "the classic rectangle"),
        (usb_b, "USB-B", "printers and older drives"),
        (micro_usb, "Micro-USB", "older phones"),
        (usb_c, "USB-C", "small, and reversible"),
        (lightning, "Lightning", "Apple, 2012 to 2023"),
    ]),
    "display": (14, [
        (vga, "VGA", "analog"),
        (dvi, "DVI", "digital (some also analog)"),
        (hdmi, "HDMI", "digital video and sound"),
        (displayport, "DisplayPort", "digital; one corner cut"),
    ]),
    "network": (24, [
        (rj45, "RJ45", "Ethernet cable"),
        (rj11, "RJ11", "phone line, DSL"),
        (sfp, "SFP module", "takes a fiber cable"),
    ]),
}


def draw(group):
    scale, items = GROUPS[group]
    widths = [{"usb_a": 12, "usb_b": 8.45, "micro_usb": 6.85, "usb_c": 8.34, "lightning": 8.3,
               "vga": 30, "dvi": 46, "hdmi": 13.9, "displayport": 16.1,
               "rj45": 11.7, "rj11": 9.65, "sfp": 13.4}[f.__name__] * scale for f, _, _ in items]
    gap = 90
    width = int(sum(max(w, 260) for w in widths) + gap * (len(items) + 1))
    height = 470
    canvas = codex.card(width, height)
    d = ImageDraw.Draw(canvas)
    x = gap
    for (fn, name, note), w in zip(items, widths):
        slot = max(w, 260)
        cx = x + slot / 2
        fn(d, cx, 150 if group == "network" else 170, scale)
        d.text((cx, 330), name, font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
        d.text((cx, 392), note, font=codex.font(32), anchor="mm", fill=codex.SLATE)
        x += slot + gap
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--group", choices=list(GROUPS), default="usb")
    args = parser.parse_args()
    print(codex.save(draw(args.group), f"connectors-{args.group}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
