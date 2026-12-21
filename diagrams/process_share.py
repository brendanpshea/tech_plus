"""Sharing the CPU and RAM: one CPU, four processes taking short turns, each with its own RAM.

    python diagrams/process_share.py

Top: a time line for one CPU core. The OS gives each process a short turn, over and
over, so all four seem to run at once (the Linux scheduler's documentation: on real
hardware a CPU runs one task at a time). Bottom: RAM as one bar, with a private block
for each process and one for the OS itself (Microsoft: each process gets its own
private address space). The sizes are illustrative.

Writes images/diagrams/process-share.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 880
LEFT, RIGHT = 250, 1540
PROCESSES = [  # (name, color, GB of RAM: illustrative)
    ("Music", codex.CYAN, 0.5),
    ("Browser", codex.GOLD, 2.0),
    ("Chat", codex.MOSS, 1.0),
    ("Backup", codex.VIOLET, 1.0),
]
OS_GB, RAM_GB = 2.0, 8.0
TURNS = [0, 1, 2, 1, 3, 0, 1, 2, 1, 0, 3, 1]   # whose turn, in order (the browser is busiest)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)

    # The CPU's time line: one turn after another, never two at once.
    d.text((LEFT - 30, 150), "CPU", font=codex.font(46), anchor="rm", fill=codex.PARCHMENT)
    d.text((LEFT, 60), "One CPU core: each process gets a short turn, many times a second",
           font=codex.font(38), anchor="lm", fill=codex.PARCHMENT)
    step = (RIGHT - LEFT) / len(TURNS)
    for i, who in enumerate(TURNS):
        x0 = LEFT + i * step
        d.rounded_rectangle([x0 + 3, 105, x0 + step - 3, 195], radius=10, fill=PROCESSES[who][1])
    d.line([LEFT, 222, RIGHT, 222], fill=codex.SLATE, width=4)
    d.polygon([(RIGHT + 22, 222), (RIGHT, 210), (RIGHT, 234)], fill=codex.SLATE)
    d.text((RIGHT, 258), "time", font=codex.font(34), anchor="rm", fill=codex.SLATE)

    # The key: one swatch and name per process.
    x = LEFT
    for name, color, _ in PROCESSES:
        d.rounded_rectangle([x, 310, x + 46, 356], radius=8, fill=color)
        d.text((x + 62, 333), name, font=codex.font(40), anchor="lm", fill=codex.PARCHMENT)
        x += 62 + d.textlength(name, font=codex.font(40)) + 80

    # RAM: one bar, a private block for each process and one for the OS.
    d.text((LEFT, 470), f"RAM ({RAM_GB:g} GB): each process gets its own share, and so does the OS",
           font=codex.font(38), anchor="lm", fill=codex.PARCHMENT)
    d.text((LEFT - 30, 590), "RAM", font=codex.font(46), anchor="rm", fill=codex.PARCHMENT)
    scale = (RIGHT - LEFT) / RAM_GB
    x = LEFT
    blocks = [("OS", codex.SLATE, OS_GB)] + PROCESSES
    for name, color, gb in blocks:
        w = gb * scale
        d.rounded_rectangle([x + 3, 530, x + w - 3, 650], radius=10, fill=color)
        if w > 150:
            d.text((x + w / 2, 590), name, font=codex.font(34), anchor="mm", fill=codex.INDIGO)
        d.text((x + w / 2, 690), f"{gb:g} GB", font=codex.font(32), anchor="mm", fill=codex.PARCHMENT)
        x += w
    free = RAM_GB - OS_GB - sum(gb for *_, gb in PROCESSES)
    d.rounded_rectangle([x + 3, 530, RIGHT - 3, 650], radius=10, outline=codex.SLATE, width=4)
    d.text(((x + RIGHT) / 2, 590), "free", font=codex.font(38), anchor="mm", fill=codex.SLATE)
    d.text(((x + RIGHT) / 2, 690), f"{free:g} GB", font=codex.font(32), anchor="mm", fill=codex.PARCHMENT)
    d.text((LEFT, 790), "One process cannot change another's block of RAM.",
           font=codex.font(38), anchor="lm", fill=codex.CYAN)
    return canvas


def main():
    print(codex.save(draw(), "process-share").relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
