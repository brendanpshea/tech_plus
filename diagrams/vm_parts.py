"""A virtual machine's parts beside the real ones: vCPU, vRAM, vHDD, and vNIC.

    python diagrams/vm_parts.py

Writes images/diagrams/vm-parts.webp.
"""

from PIL import ImageDraw

import codex

WIDTH, HEIGHT = 1600, 1060
RAISED = (59, 58, 85)
ROWS = [  # (real part, virtual part, what the guest really has)
    ("Processor cores", "vCPU", "a share of the cores"),
    ("Memory (RAM)", "vRAM", "a share of the memory"),
    ("Drive", "vHDD", "a file on the host's drive"),
    ("Network card (NIC)", "vNIC", "a card made of software"),
]


def draw():
    canvas = codex.card(WIDTH, HEIGHT)
    d = ImageDraw.Draw(canvas)
    d.text((310, 62), "The host has", font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
    d.text((1130, 62), "The guest sees", font=codex.font(52), anchor="mm", fill=codex.VIOLET)
    for i, (real, virtual, what) in enumerate(ROWS):
        top = 125 + i * 232
        mid = top + 100
        d.rounded_rectangle([40, top, 580, top + 200], radius=22, fill=RAISED, outline=codex.SLATE, width=6)
        d.text((310, mid), real, font=codex.font(52), anchor="mm", fill=codex.PARCHMENT)
        d.line([600, mid, 665, mid], fill=codex.CYAN, width=12)
        d.polygon([(694, mid), (660, mid - 22), (660, mid + 22)], fill=codex.CYAN)
        d.rounded_rectangle([710, top, 1560, top + 200], radius=22, fill=RAISED, outline=codex.VIOLET, width=6)
        d.text((1135, mid - 36), virtual, font=codex.font(66), anchor="mm", fill=codex.GOLD)
        d.text((1135, mid + 46), what, font=codex.font(48), anchor="mm", fill=codex.PARCHMENT)
    return canvas


if __name__ == "__main__":
    print(codex.save(draw(), "vm-parts").relative_to(codex.ROOT))
