"""The parts of one web address (URL), and how to read a host name from the right.

    python diagrams/url_parts.py                    # every part, named
    python diagrams/url_parts.py --highlight host   # the host only, with its last two parts marked
    python diagrams/url_parts.py --pair             # two hosts that look alike, and their owners

The names end in .example and .test, which are reserved (RFC 2606), so none is a real site.

Writes images/diagrams/url-parts.webp, url-parts-host.webp, or url-parts-pair.webp.
"""

import argparse

from PIL import ImageDraw

import codex

DIM = (104, 108, 134)
SOFT = (176, 186, 204)            # slate, lightened so small notes stay readable
PARTS = [  # text, name, color, which row its name sits on
    ("https", "scheme", codex.MOSS),
    ("://", None, SOFT),
    ("accounts.riverbank.example", "host name", codex.GOLD),
    ("/login", "path", codex.CYAN),
    ("?from=mail", "extras", (186, 156, 255)),
]
PAIR = [
    ("accounts.", "riverbank.example", "/login", codex.MOSS),
    ("riverbank.example.", "secure-pay.test", "/login", codex.EMBER),
]


def bracket(d, left, right, y, fill, drop=26):
    d.line([left, y, left, y + drop, right, y + drop, right, y], fill=fill, width=7, joint="curve")


def parts(highlight=False):
    canvas = codex.card(1600, 400 if highlight else 300)
    d = ImageDraw.Draw(canvas)
    face = codex.font(64)
    x = (1600 - sum(d.textlength(t, font=face) for t, _, _ in PARTS)) / 2
    y = 95
    for text, name, color in PARTS:
        width = d.textlength(text, font=face)
        on = not highlight or name == "host name"
        if highlight and name == "host name":
            left = d.textlength("accounts.", font=face)
            d.text((x, y), "accounts.", font=face, anchor="lm", fill=codex.PARCHMENT)
            d.text((x + left, y), "riverbank.example", font=face, anchor="lm", fill=color)
            bracket(d, x + left, x + width, y + 48, color)
            d.text((x + left + (width - left) / 2, y + 125), "the owner", font=codex.font(58), anchor="mm", fill=color)
            # Read from the right: an arrow under the whole host.
            ay = y + 215
            d.line([x + width, ay, x + 36, ay], fill=codex.PARCHMENT, width=8)
            d.polygon([(x, ay), (x + 38, ay - 22), (x + 38, ay + 22)], fill=codex.PARCHMENT)
            d.text((x + width / 2, ay + 50), "read the host from the right", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
        else:
            d.text((x, y), text, font=face, anchor="lm", fill=color if on else DIM)
        if name and not highlight:
            bracket(d, x + 3, x + width - 3, y + 48, color)
            d.text((x + width / 2, y + 125), name, font=codex.font(56), anchor="mm", fill=color)
        x += width
    return canvas


def pair():
    canvas = codex.card(1600, 440)
    d = ImageDraw.Draw(canvas)
    face = codex.font(60)
    for i, (chosen, owner, path, color) in enumerate(PAIR):
        y = 65 + i * 215
        x = 60
        d.text((x, y), "https://", font=face, anchor="lm", fill=DIM)
        x += d.textlength("https://", font=face)
        d.text((x, y), chosen, font=face, anchor="lm", fill=codex.PARCHMENT)
        x += d.textlength(chosen, font=face)
        width = d.textlength(owner, font=face)
        d.text((x, y), owner, font=face, anchor="lm", fill=color)
        bracket(d, x, x + width, y + 44, color, 20)
        d.text((x + width / 2, y + 108), "the owner", font=codex.font(48), anchor="mm", fill=color)
        d.text((x + width, y), path, font=face, anchor="lm", fill=DIM)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--highlight", choices=["host"])
    parser.add_argument("--pair", action="store_true")
    args = parser.parse_args()
    if args.pair:
        image, name = pair(), "url-parts-pair"
    else:
        image, name = parts(bool(args.highlight)), "url-parts" + ("-host" if args.highlight else "")
    print(codex.save(image, name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
