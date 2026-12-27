"""One host as a stack: the hardware, the hypervisor, and three virtual machines on top.

    python diagrams/vm_stack.py

Each virtual machine has its own guest operating system and its own app. The three
guests match the worked example in Lecture 14 (a web server, a file server, and a test
machine).

Writes images/diagrams/vm-stack.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 1060
RAISED = (59, 58, 85)
GUESTS = [("Web server", "Linux"), ("File server", "Windows"), ("Test machine", "Linux")]


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle([40, 800, 1560, 1010], radius=22, fill=RAISED, outline=codex.SLATE, width=6)
    d.text((90, 868), "The host: the real computer", font=codex.font(52), anchor="lm", fill=codex.PARCHMENT)
    d.text((90, 944), "processor, memory, storage", font=codex.font(44), anchor="lm", fill=(176, 188, 206))
    codex.place(canvas, codex.fit(codex.sprite("server-rack"), 180, 180), (1440, 905), shadow=False)

    d.rounded_rectangle([40, 640, 1560, 770], radius=22, fill=RAISED, outline=codex.GOLD, width=8)
    d.text((800, 705), "Hypervisor: divides the hardware", font=codex.font(56), anchor="mm", fill=codex.GOLD)

    for i, (app, system) in enumerate(GUESTS):
        left = 40 + i * 520
        right = left + 480
        mid = (left + right) // 2
        d.rounded_rectangle([left, 110, right, 610], radius=22, outline=codex.VIOLET, width=8)
        d.text((mid, 62), f"Virtual machine {i + 1}", font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
        d.rounded_rectangle([left + 30, 140, right - 30, 340], radius=16, fill=RAISED)
        d.text((mid, 206), app, font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
        d.text((mid, 276), "its job", font=codex.font(42), anchor="mm", fill=(176, 188, 206))
        d.rounded_rectangle([left + 30, 370, right - 30, 580], radius=16, fill=RAISED, outline=codex.CYAN, width=5)
        d.text((mid, 436), "Guest OS", font=codex.font(52), anchor="mm", fill=codex.CYAN)
        d.text((mid, 510), system, font=codex.font(46), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "vm-stack").relative_to(codex.ROOT))
