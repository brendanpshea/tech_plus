"""CPU vs. GPU: a few large, flexible cores beside a grid of many small ones.

    python diagrams/cpu_gpu.py

Not to scale or count: real GPUs have thousands of cores. The picture shows the
trade: a CPU's cores each handle hard, varied work quickly; a GPU's many simple cores
do the same small job on lots of data at once (pixels, or the math behind AI).

Writes images/diagrams/cpu-gpu.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 720
RAISED = (59, 58, 85)


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    panels = ((60, 760, "CPU", "a few powerful cores"), (840, 1540, "GPU", "many small cores"))
    for left, right, title, note in panels:
        d.rounded_rectangle([left, 40, right, 680], radius=22, fill=RAISED)
        middle = (left + right) // 2
        d.text((middle, 100), title, font=codex.font(64), anchor="mm", fill=codex.PARCHMENT)
        d.text((middle, 620), note, font=codex.font(40), anchor="mm", fill=codex.SLATE)

    size, gap = 130, 30                          # CPU: 8 large cores, 2 rows of 4
    x0 = 410 - (4 * size + 3 * gap) // 2
    for row in range(2):
        for col in range(4):
            x, y = x0 + col * (size + gap), 215 + row * (size + gap)
            d.rounded_rectangle([x, y, x + size, y + size], radius=14, fill=codex.GOLD)

    size, gap = 14, 6                             # GPU: a 32 x 20 grid of small cores
    cols, rows = 32, 20
    x0 = 1190 - (cols * size + (cols - 1) * gap) // 2
    for row in range(rows):
        for col in range(cols):
            x, y = x0 + col * (size + gap), 170 + row * (size + gap)
            d.rectangle([x, y, x + size, y + size], fill=codex.CYAN)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "cpu-gpu").relative_to(codex.ROOT))
