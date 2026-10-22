"""Shared helpers for code-drawn diagrams in the Pixel Codex style.

Palette values match images/style-guide.md. Sprites come from images/props and
images/cast; finished diagrams go to images/diagrams as WebP. Text uses Pillow's
built-in scalable font, so diagrams render the same on any machine.
"""

from math import hypot
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
OUT = IMAGES / "diagrams"

INDIGO = (45, 44, 66)      # what Gemini renders for "midnight indigo"; matches the tiles
SHADOW = (33, 32, 50)
PARCHMENT = (241, 228, 195)
GOLD = (242, 181, 68)
CYAN = (76, 211, 230)
MOSS = (107, 191, 89)
EMBER = (226, 83, 63)
VIOLET = (142, 99, 232)
SLATE = (122, 138, 163)
OAK = (139, 90, 60)
PLUM = (18, 14, 31)


def sprite(name):
    """A stock sprite (from props/ or cast/), trimmed to its contents."""
    for folder in ("props", "cast"):
        path = IMAGES / folder / f"{name}.webp"
        if path.exists():
            image = Image.open(path).convert("RGBA")
            return image.crop(image.getchannel("A").getbbox())
    raise FileNotFoundError(f"no stock sprite named {name!r}")


def fit(image, width, height):
    """Scale an image to fit inside width x height, keeping its proportions."""
    scale = min(width / image.width, height / image.height)
    return image.resize((round(image.width * scale), round(image.height * scale)), Image.LANCZOS)


def card(width, height):
    """A blank midnight-indigo diagram, matching the scene tiles."""
    return Image.new("RGBA", (width, height), INDIGO + (255,))


def font(size):
    return ImageFont.load_default(size=size)


def place(canvas, image, center, shadow=True):
    """Paste a sprite centered on `center`, over a flat oval shadow like the scene tiles'."""
    x, y = center
    left, top = x - image.width // 2, y - image.height // 2
    if shadow:
        draw = ImageDraw.Draw(canvas)
        bottom = top + image.height
        half = image.width * 0.42
        draw.ellipse([x - half, bottom - 10, x + half, bottom + 12], fill=SHADOW)
    canvas.alpha_composite(image, (left, top))


def label(canvas, text, center, size=30, fill=PARCHMENT):
    """Text centered on `center`, on an indigo pill so lines behind it don't cross it."""
    draw = ImageDraw.Draw(canvas)
    left, top, right, bottom = draw.textbbox(center, text, font=font(size), anchor="mm")
    draw.rounded_rectangle([left - 12, top - 8, right + 12, bottom + 8], radius=10, fill=INDIGO)
    draw.text(center, text, font=font(size), fill=fill, anchor="mm")


def dashed(draw, start, end, fill, width=5, dash=16, gap=11):
    """A dashed line, for wireless links."""
    (x0, y0), (x1, y1) = start, end
    length = hypot(x1 - x0, y1 - y0)
    step = dash + gap
    for i in range(int(length // step) + 1):
        a, b = i * step / length, min((i * step + dash) / length, 1)
        draw.line([x0 + (x1 - x0) * a, y0 + (y1 - y0) * a,
                   x0 + (x1 - x0) * b, y0 + (y1 - y0) * b], fill=fill, width=width)


def dotted(draw, start, end, fill, radius=4, gap=16):
    """A dotted line, for short-range links such as Bluetooth."""
    (x0, y0), (x1, y1) = start, end
    length = hypot(x1 - x0, y1 - y0)
    for i in range(int(length // gap) + 1):
        t = i * gap / length
        x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
        draw.ellipse([x - radius, y - radius, x + radius, y + radius], fill=fill)


def times(draw, center, half, fill=SLATE, width=4):
    """A multiplication sign, drawn because the built-in font has no glyph for it."""
    x, y = center
    draw.line([x - half, y - half, x + half, y + half], fill=fill, width=width)
    draw.line([x - half, y + half, x + half, y - half], fill=fill, width=width)


def times_text(draw, center, text, size, fill=SLATE):
    """A multiplication sign followed by text, such as "x1,000", centered on `center`."""
    face = font(size)
    half, gap = size * 0.2, size * 0.15
    left = center[0] - (2 * half + gap + draw.textlength(text, font=face)) / 2
    times(draw, (left + half, center[1] + size * 0.04), half, fill, max(2, size // 12))
    draw.text((left + 2 * half + gap, center[1]), text, font=face, anchor="lm", fill=fill)


def save(image, name):
    """Write images/diagrams/<name>.webp. Quality 85 keeps label edges clean."""
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{name}.webp"
    image.convert("RGB").save(path, "WEBP", quality=85, method=6)
    return path
