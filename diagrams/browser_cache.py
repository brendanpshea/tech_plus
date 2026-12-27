"""A browser and a web server: one page request, and what the cache changes on a later visit.

    python diagrams/browser_cache.py --part request   # look up the name, ask, get the page
    python diagrams/browser_cache.py --part cache     # a second visit: saved copies and new parts
    python diagrams/browser_cache.py --part stale     # the site changed; the saved copy is old

Writes images/diagrams/browser-request.webp, browser-cache.webp, or browser-stale.webp.
"""

import argparse

from PIL import ImageDraw

import codex
from device_talk import RAISED, arrow, badge

SOFT = (176, 186, 204)
RED = (255, 150, 130)


def ends(canvas, d, y, server="web server"):
    codex.place(canvas, codex.fit(codex.sprite("laptop"), 300, 240), (190, y))
    codex.place(canvas, codex.fit(codex.sprite("server-rack"), 250, 250), (1280, y))
    d.text((190, y + 165), "your browser", font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)
    d.text((1280, y + 165), server, font=codex.font(50), anchor="mm", fill=codex.PARCHMENT)


def request():
    canvas = codex.card(1460, 860)
    d = ImageDraw.Draw(canvas)
    ends(canvas, d, 530)
    d.rounded_rectangle([540, 30, 930, 130], radius=20, fill=RAISED, outline=codex.VIOLET, width=6)
    d.text((735, 80), "DNS server", font=codex.font(54), anchor="mm", fill=codex.PARCHMENT)
    arrow(d, (250, 380), (525, 105), codex.CYAN, 11, 32)
    badge(d, (70, 225), 1, codex.CYAN)
    d.text((110, 225), "which IP", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    d.text((110, 280), "address?", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    badge(d, (420, 430), 2, codex.CYAN)
    d.text((465, 430), "HTTPS: send me the page", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    arrow(d, (390, 490), (1110, 490), codex.CYAN, 11, 32)
    badge(d, (420, 580), 3, codex.GOLD)
    d.text((465, 580), "words, pictures, styles", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    arrow(d, (1110, 640), (390, 640), codex.GOLD, 11, 32)
    badge(d, (300, 795), 4, codex.MOSS)
    d.text((345, 795), "the browser draws the page", font=codex.font(54), anchor="lm", fill=codex.PARCHMENT)
    return canvas


def cache(stale=False):
    canvas = codex.card(1460, 800)
    d = ImageDraw.Draw(canvas)
    ends(canvas, d, 200)
    edge = codex.EMBER if stale else codex.MOSS
    d.text((735, 125), "words: new today" if not stale else "new page", font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
    arrow(d, (1110, 200), (390, 200), codex.GOLD, 11, 32)
    d.text((735, 262), "crosses the network", font=codex.font(46), anchor="mm", fill=SOFT)
    d.rounded_rectangle([60, 530, 980, 765], radius=26, fill=RAISED, outline=edge, width=7)
    d.text((100, 590), "Cache, on your device", font=codex.font(54), anchor="lm", fill=edge if not stale else RED)
    d.text((100, 655), "pictures, styles", font=codex.font(50), anchor="lm", fill=codex.PARCHMENT)
    d.text((100, 717), "saved yesterday, now old" if stale else "saved on your last visit", font=codex.font(50), anchor="lm", fill=RED if stale else codex.PARCHMENT)
    arrow(d, (190, 520), (190, 410), edge, 11, 32)
    d.text((225, 462), "old styles + new page = looks wrong" if stale else "no need to fetch these again",
           font=codex.font(50), anchor="lm", fill=RED if stale else codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--part", choices=["request", "cache", "stale"], required=True)
    args = parser.parse_args()
    image = request() if args.part == "request" else cache(args.part == "stale")
    print(codex.save(image, f"browser-{args.part}").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
