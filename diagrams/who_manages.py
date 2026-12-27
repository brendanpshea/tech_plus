"""Who manages what: six layers, for on premises, IaaS, PaaS, and SaaS.

    python diagrams/who_manages.py                  # all four columns
    python diagrams/who_manages.py --model onprem   # one column

A cell says "you" (gold) or "provider" (blue-gray), in words as well as color. The
division follows NIST SP 800-145 and Microsoft's shared responsibility table (see
curriculum/data/cloud-models.yml). With SaaS some settings stay yours; the slide says so.

Writes images/diagrams/who-manages.webp, or who-manages-<model>.webp.
"""

import argparse

from PIL import ImageDraw

import codex

RAISED = (59, 58, 85)
LAYERS = ["Your data", "Application", "Platform", "Operating system", "Virtualization", "Building, hardware"]
MODELS = [  # (key, heading, how many layers from the top are yours)
    ("onprem", "On premises", 6),
    ("iaas", "IaaS", 4),
    ("paas", "PaaS", 2),
    ("saas", "SaaS", 1),
]
NAME_W, COL_W, ROW_H, TOP = 500, 330, 142, 120


def draw(model=None):
    columns = [m for m in MODELS if model in (None, m[0])]
    col_w = COL_W if model is None else 560
    width = NAME_W + col_w * len(columns) + 40
    canvas = codex.card(width, TOP + ROW_H * len(LAYERS) + 30)
    d = ImageDraw.Draw(canvas)
    for c, (_, heading, yours) in enumerate(columns):
        left = NAME_W + c * col_w
        d.text((left + col_w // 2, 62), heading, font=codex.font(54), anchor="mm", fill=codex.PARCHMENT)
        for r in range(len(LAYERS)):
            mine = r < yours
            box = [left + 8, TOP + r * ROW_H + 7, left + col_w - 8, TOP + (r + 1) * ROW_H - 7]
            d.rounded_rectangle(box, radius=16, fill=codex.GOLD if mine else RAISED,
                                outline=codex.GOLD if mine else codex.SLATE, width=5)
            d.text(((box[0] + box[2]) // 2, (box[1] + box[3]) // 2), "you" if mine else "provider",
                   font=codex.font(54), anchor="mm", fill=codex.PLUM if mine else codex.PARCHMENT)
    for r, name in enumerate(LAYERS):
        d.text((NAME_W - 24, TOP + r * ROW_H + ROW_H // 2), name, font=codex.font(48), anchor="rm", fill=codex.PARCHMENT)
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--model", choices=[key for key, _, _ in MODELS])
    args = parser.parse_args()
    name = "who-manages" + (f"-{args.model}" if args.model else "")
    print(codex.save(draw(args.model), name).relative_to(codex.ROOT))


if __name__ == "__main__":
    main()
