"""A website's certificate as a card, and the three common faults.

    python diagrams/certificate_card.py                  # a valid certificate
    python diagrams/certificate_card.py --fault expired  # or name, or issuer: one card, one line marked
    python diagrams/certificate_card.py --fault all      # the three faults side by side

The names are the ones the game "Set Up Their Browser" uses, under .example, which is
reserved (RFC 2606). "Today" in the drawing is the game's date, 14 October 2026.

Writes images/diagrams/certificate.webp, certificate-<fault>.webp, or certificate-faults.webp.
"""

import argparse

from PIL import ImageDraw

import codex

INK = codex.PLUM
FADED = (104, 88, 78)
RED = (176, 44, 28)
GOOD = {"Issued to": "www.boxroute.example", "Issued by": "Northgate Trust CA", "Valid from": "3 May 2026", "Valid to": "3 May 2027"}
FAULTS = {  # the line that is wrong, what it shows, and the fault in two or three words
    "expired": ("Valid to", "3 May 2026", "expired"),
    "name": ("Issued to", "www.townpost.example", "wrong name"),
    "issuer": ("Issued by", "Quickseal", "unknown issuer"),
}


def seal(d, center, ok):
    x, y = center
    fill = codex.GOLD if ok else codex.EMBER
    d.polygon([(x - 26, y + 26), (x - 40, y + 92), (x - 10, y + 74), (x, y + 40)], fill=fill)
    d.polygon([(x + 26, y + 26), (x + 40, y + 92), (x + 10, y + 74), (x, y + 40)], fill=fill)
    d.ellipse([x - 48, y - 48, x + 48, y + 48], fill=fill, outline=INK, width=5)
    if ok:
        d.line([x - 22, y + 2, x - 5, y + 20, x + 24, y - 18], fill=INK, width=10, joint="curve")
    else:
        codex.times(d, (x, y), 20, codex.PARCHMENT, 11)


def one(d, box, fault, label=54, value=60, gap=140):
    """One card inside `box`. The faulty line is outlined, and named at the foot."""
    left, top, right, bottom = box
    lines = dict(GOOD)
    if fault == "expired":
        lines["Valid from"] = "3 May 2025"
    if fault:
        lines[FAULTS[fault][0]] = FAULTS[fault][1]
    d.rounded_rectangle(box, radius=26, fill=codex.PARCHMENT, outline=codex.OAK, width=9)
    y = top + 34
    for name, text in lines.items():
        wrong = bool(fault) and name == FAULTS[fault][0]
        if wrong:
            d.rounded_rectangle([left + 20, y - 8, right - 20, y + gap - 14], radius=14, outline=RED, width=8)
        d.text((left + 42, y), name, font=codex.font(label), anchor="lt", fill=RED if wrong else FADED)
        d.text((left + 42, y + label + 2), text, font=codex.font(value), anchor="lt", fill=RED if wrong else INK)
        y += gap


def single(fault):
    canvas = codex.card(1000, 800)
    d = ImageDraw.Draw(canvas)
    one(d, (40, 30, 960, 640), fault, 50, 62, 145)
    seal(d, (860, 505), not fault)
    text = f"Fault: {FAULTS[fault][2]}" if fault else "In date, right name, known issuer"
    d.text((500, 718), text, font=codex.font(58), anchor="mm", fill=(255, 150, 130) if fault else codex.MOSS)
    return canvas


def trio():
    canvas = codex.card(1800, 640)
    d = ImageDraw.Draw(canvas)
    for i, fault in enumerate(FAULTS):
        left = 22 + i * 594
        one(d, (left, 20, left + 568, 540), fault, 42, 50, 124)
        d.text((left + 284, 592), FAULTS[fault][2], font=codex.font(56), anchor="mm", fill=(255, 150, 130))
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--fault", choices=[*FAULTS, "all"])
    args = parser.parse_args()
    if args.fault == "all":
        image, name = trio(), "certificate-faults"
    else:
        image, name = single(args.fault), "certificate" + (f"-{args.fault}" if args.fault else "")
    print(codex.save(image, name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
