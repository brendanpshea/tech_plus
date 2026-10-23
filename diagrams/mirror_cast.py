"""Mirroring vs. casting: who sends the video to the TV.

    python diagrams/mirror_cast.py

Two panels. Mirroring: the phone sends its own screen to the TV, frame by frame, so
the phone stays busy and whatever it shows, the TV shows. Casting: the phone tells
the TV (or a streaming device) what to play, the TV fetches the video from the
internet itself, and the phone becomes a remote.

Writes images/diagrams/mirror-cast.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1700, 760
RAISED = (59, 58, 85)


def arrow(d, start, end, fill, width=10, head=28, dashed=False):
    (x0, y0), (x1, y1) = start, end
    length = ((x1 - x0) ** 2 + (y1 - y0) ** 2) ** 0.5
    ux, uy = (x1 - x0) / length, (y1 - y0) / length
    bx, by = x1 - ux * head, y1 - uy * head
    if dashed:
        codex.dashed(d, (x0, y0), (bx, by), fill, width=width - 4)
    else:
        d.line([x0, y0, bx, by], fill=fill, width=width)
    d.polygon([(x1, y1), (bx - uy * head * 0.6, by + ux * head * 0.6),
               (bx + uy * head * 0.6, by - ux * head * 0.6)], fill=fill)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    for left, right, title in ((30, 830, "Mirroring"), (870, 1670, "Casting")):
        d.rounded_rectangle([left, 30, right, 730], radius=24, fill=RAISED)
        d.text(((left + right) // 2, 85), title, font=codex.font(56), anchor="mm", fill=codex.PARCHMENT)

    phone = codex.fit(codex.sprite("smartphone"), 120, 190)
    tv = codex.fit(codex.sprite("monitor"), 260, 210)
    router = codex.fit(codex.sprite("router"), 170, 130)

    # Mirroring: phone -> TV, the phone's whole screen
    codex.place(canvas, phone, (200, 450))
    codex.place(canvas, tv, (620, 440))
    arrow(d, (280, 450), (480, 450), codex.CYAN, width=14)
    d.multiline_text((380, 330), "the phone's screen,\nframe by frame", font=codex.font(32), anchor="mm",
                     align="center", fill=codex.PARCHMENT, spacing=6)
    d.text((200, 620), "stays busy sending", font=codex.font(30), anchor="mm", fill=codex.SLATE)

    # Casting: phone -> TV (a short instruction), internet -> TV (the stream)
    codex.place(canvas, phone, (1010, 520))
    codex.place(canvas, tv, (1450, 520))
    codex.place(canvas, router, (1450, 210))
    d.text((1450, 300), "the internet", font=codex.font(30), anchor="mm", fill=codex.SLATE)
    arrow(d, (1090, 520), (1310, 520), codex.GOLD, width=8, dashed=True)
    d.text((1200, 470), "“play this”", font=codex.font(32), anchor="mm", fill=codex.PARCHMENT)
    arrow(d, (1450, 330), (1450, 400), codex.CYAN, width=14, head=26)
    d.text((1425, 365), "the video", font=codex.font(32), anchor="rm", fill=codex.PARCHMENT)
    d.text((1010, 660), "now just a remote", font=codex.font(30), anchor="mm", fill=codex.SLATE)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "mirror-cast").relative_to(codex.ROOT))
