"""Cut a generated 2x2 or 3x3 sheet into tiles and export them as WebP.

    python tools/process_sheet.py images/sheets/s02-stock-props.md gemini-web/sheet.jpeg

The sheet file (images/sheets/*.md) supplies each tile's output path (the Position
and File columns of its table; 4 rows make a 2x2 sheet, 9 a 3x3) and the sheet kind:
a prompt that opens with the sprite-sheet block is a sprite sheet; anything else is a
scene sheet. A File of "-" skips that tile, e.g. once a later sheet has redone it.

  Scene sheets are cut along their parchment gutters.
  Sprite sheets have their magenta background keyed out to transparency, and each
  subject is found by its contents and assigned to the grid cell its center is in.

Tiles are saved under images/ as lossy WebP (or, with --lossless, palette + lossless
WebP). Sprites are also saved as palette PNG, for graphviz and matplotlib.
A contact sheet for checking the results goes to build/preview/. Problems are
printed as warnings: subjects cut off at the image edge, empty cells, content
spilling into gutters, and leftover key color.
"""

from __future__ import annotations

import argparse
import io
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / "images"
PREVIEWS = ROOT / "build" / "preview"

ROW_NAMES = {2: ("top", "bottom"), 3: ("top", "middle", "bottom")}
COL_NAMES = {2: ("left", "right"), 3: ("left", "center", "right")}
OUTLINE = (18, 14, 31)          # plum ink: the fill for transparent pixels before quantizing
warnings: list[str] = []


def warn(message):
    warnings.append(message)


# --- Sheet file --------------------------------------------------------------

def positions(grid):
    """{"top left": (0, 0), ...} for a grid x grid sheet."""
    return {f"{row} {col}": (r, c)
            for r, row in enumerate(ROW_NAMES[grid])
            for c, col in enumerate(COL_NAMES[grid])}


def name(r, c, grid):
    return f"{ROW_NAMES[grid][r]} {COL_NAMES[grid][c]}"


def read_sheet(md_path):
    """Return the sheet kind, grid size, and {(row, col): output path} from a sheet file."""
    text = md_path.read_text(encoding="utf-8")
    prompt = re.search(r"```text\n(.*?)\n```", text, re.S)
    if not prompt:
        sys.exit(f"{md_path}: no ```text prompt block")
    kind = "sprite" if prompt.group(1).startswith("A single square sprite sheet") else "scene"

    lines = text.splitlines()
    header = next((i for i, line in enumerate(lines)
                   if line.startswith("| Position") and "File" in line), None)
    if header is None:
        sys.exit(f"{md_path}: no table with Position and File columns")
    columns = [cell.strip() for cell in lines[header].strip("|").split("|")]
    pos_col, file_col = columns.index("Position"), columns.index("File")
    rows = []
    for line in lines[header + 2:]:
        if not line.startswith("|"):
            break
        cells = [cell.strip() for cell in line.strip("|").split("|")]
        rows.append((cells[pos_col].lower(), cells[file_col].strip("`")))
    grid = {4: 2, 9: 3}.get(len(rows))
    if grid is None:
        sys.exit(f"{md_path}: expected 4 or 9 tiles in the table, found {len(rows)}")
    try:
        tiles = {positions(grid)[position]: path for position, path in rows}
    except KeyError as missing:
        sys.exit(f"{md_path}: {missing} is not a position on a {grid}x{grid} sheet")
    return kind, grid, tiles


# --- Scene sheets ------------------------------------------------------------

def runs(flags):
    """(start, end) pairs, end exclusive, for each run of True values."""
    padded = np.concatenate([[False], flags, [False]])
    edges = np.flatnonzero(padded[1:] != padded[:-1])
    return list(zip(edges[::2], edges[1::2]))


def between(gutters, length, minimum):
    """Spans between gutter runs that are at least `minimum` long."""
    cuts = [0] + [x for run in gutters for x in run] + [length]
    spans = list(zip(cuts[::2], cuts[1::2]))
    return [(a, b) for a, b in spans if b - a >= minimum]


def cut_scenes(rgb, grid, inset=4):
    h, w, _ = rgb.shape
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    gutter_color = np.median(border, axis=0)
    gutter = np.sqrt(((rgb - gutter_color) ** 2).sum(-1)) < 40

    rows = between(runs(gutter.mean(axis=1) > 0.75), h, h // (2 * grid))
    if len(rows) != grid:
        sys.exit(f"Found {len(rows)} rows of panels, not {grid}; are the gutters straight?")
    tiles = {}
    for r, (y0, y1) in enumerate(rows):
        cols = between(runs(gutter[y0:y1].mean(axis=0) > 0.75), w, w // (2 * grid))
        if len(cols) != grid:
            sys.exit(f"Found {len(cols)} panels in row {r + 1}, not {grid}.")
        for c, (x0, x1) in enumerate(cols):
            tiles[r, c] = Image.fromarray(rgb[y0 + inset:y1 - inset, x0 + inset:x1 - inset])
        spill_check(gutter, rows, cols, r, grid)
    return tiles


def spill_check(gutter, rows, cols, r, grid):
    """Warn when a panel's content runs out into the gutter around it."""
    y0, y1 = rows[r]
    for c in range(1, grid):
        strip = ~gutter[y0:y1, cols[c - 1][1]:cols[c][0]]
        if strip.mean() > 0.02:
            warn(f"Content spills into the gutter between {name(r, c - 1, grid)} "
                 f"and {name(r, c, grid)}.")
    if r > 0:
        strip = ~gutter[rows[r - 1][1]:y0, :]
        for c, (x0, x1) in enumerate(cols):
            if strip[:, x0:x1].mean() > 0.02:
                warn(f"Content spills into the gutter above {name(r, c, grid)}.")


# --- Sprite sheets -----------------------------------------------------------

def key_out(rgb, band=3):
    """Remove the key color; return the cleaned image, its alpha mask, and leftovers.

    The key is measured from the image border, since generators drift: one sheet's
    "magenta" was (253, 3, 225), another's a hot pink (238, 38, 181). The background is
    every pixel whose color balance (its color with brightness divided out) matches
    the key's, which also catches darker shades such as stray cast shadows, while
    reds, browns, violets, and dark outlines survive. Matching by hue alone failed
    here: next to a pink key, red-brown clothing shares the hue.

    Within `band` pixels of the removed background, pixels still tinted toward the
    key's hue (blends with the subject, JPEG color bleed) are despilled: light ones
    are removed and dark ones become outline color. Leftovers are pixels deeper inside
    a subject whose color balance is close to the key's: a see-through part, or pink
    in the subject itself.
    """
    border = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]])
    key = np.median(border, axis=0)
    total = rgb.astype(float).sum(axis=-1)
    balance = rgb / np.maximum(total, 1)[..., None]
    key_gap = np.sqrt(((balance - key / key.sum()) ** 2).sum(axis=-1))
    lit = total > 120                           # balance is unreliable in near-black pixels
    background = (key_gap < 0.07) & lit

    # Soft glows drawn outside an outline blend into pink halos. Grow the background
    # through connected pixels whose red and blue both clearly exceed green; royal
    # violet, red-browns, skin, and gold all fall short of that.
    signed = rgb.astype(int)
    pinkish = ((signed[..., 0] - signed[..., 1] > 60) & (signed[..., 2] - signed[..., 1] > 60)
               & ~background)
    for _ in range(40):
        grown = np.asarray(Image.fromarray(background.astype(np.uint8) * 255).filter(
            ImageFilter.MaxFilter(3))) > 0
        added = grown & pinkish & ~background
        if not added.any():
            break
        background |= added

    hsv = np.asarray(Image.fromarray(rgb).convert("HSV")).astype(int)
    key_hue = int(np.asarray(Image.fromarray(
        key.astype(np.uint8).reshape(1, 1, 3)).convert("HSV"))[0, 0, 0])
    hue_gap = np.abs(hsv[..., 0] - key_hue)
    hue_gap = np.minimum(hue_gap, 256 - hue_gap)
    near = np.asarray(Image.fromarray(background.astype(np.uint8) * 255).filter(
        ImageFilter.MaxFilter(2 * band + 1))) > 0
    spill = near & ~background & (hue_gap < 30) & (hsv[..., 1] > 40)
    light = spill & (hsv[..., 2] > 110)
    rgb = rgb.copy()
    rgb[spill & ~light] = OUTLINE
    alpha = ~background & ~light
    return rgb, alpha, (key_gap < 0.10) & lit & ~background & ~near


def label(mask):
    """Connected components (4-neighbor) of a small boolean mask."""
    h, w = mask.shape
    grid = mask.tolist()
    labels = [[0] * w for _ in range(h)]
    count = 0
    for y in range(h):
        for x in range(w):
            if not grid[y][x] or labels[y][x]:
                continue
            count += 1
            labels[y][x] = count
            stack = [(y, x)]
            while stack:
                cy, cx = stack.pop()
                for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                    if 0 <= ny < h and 0 <= nx < w and grid[ny][nx] and not labels[ny][nx]:
                        labels[ny][nx] = count
                        stack.append((ny, nx))
    return np.array(labels, dtype=np.int32), count


def cut_sprites(rgb, grid, given_alpha=None, pad=8, scale=4):
    h, w, _ = rgb.shape
    if given_alpha is None:
        rgb, alpha, leftovers = key_out(rgb)
    else:                                       # generated with a transparent background
        alpha, leftovers = given_alpha, np.zeros_like(given_alpha)

    # Label on a reduced, slightly dilated mask so a subject's loose parts (sparkles,
    # antennas) join it, then map each component to the grid cell its center is in.
    small = Image.fromarray(alpha.astype(np.uint8) * 255).reduce(scale)
    small = small.point(lambda v: 255 if v > 64 else 0).filter(ImageFilter.MaxFilter(5))
    labels, count = label(np.asarray(small) > 0)
    labels = labels.repeat(scale, axis=0).repeat(scale, axis=1)[:h, :w]

    cells = {}
    for n in range(1, count + 1):
        ys, xs = np.nonzero(labels == n)
        if len(ys) < 64:                       # specks of noise
            continue
        cell = (min(int(ys.mean() * grid / h), grid - 1), min(int(xs.mean() * grid / w), grid - 1))
        cells.setdefault(cell, []).append(n)

    tiles = {}
    cell_h, cell_w = h / grid, w / grid
    for r in range(grid):
        for c in range(grid):
            where = name(r, c, grid)
            if (r, c) not in cells:
                warn(f"No subject found in {where}.")
                continue
            member = np.isin(labels, cells[r, c]) & alpha
            ys, xs = np.nonzero(member)
            y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
            if y0 == 0 or x0 == 0 or y1 == h or x1 == w:
                warn(f"{where} touches the edge of the image; it is probably cut off.")
            if (y0 < r * cell_h - 0.1 * cell_h or y1 > (r + 1) * cell_h + 0.1 * cell_h or
                    x0 < c * cell_w - 0.1 * cell_w or x1 > (c + 1) * cell_w + 0.1 * cell_w):
                warn(f"{where} extends well beyond its grid cell.")
            leftover = (member & leftovers).sum()
            if leftover > 0.002 * member.sum():
                warn(f"{where} keeps {leftover} key-tinted pixels inside the subject "
                     "(a see-through part, or pink in the subject?).")
            rgba = np.dstack([rgb, member.astype(np.uint8) * 255])
            y0, x0 = max(y0 - pad, 0), max(x0 - pad, 0)
            tiles[r, c] = Image.fromarray(rgba[y0:y1 + pad, x0:x1 + pad], "RGBA")
    return tiles


# --- Export ------------------------------------------------------------------

def quantize(tile, colors):
    """Reduce to `colors` colors without dithering, keeping alpha as-is."""
    arr = np.asarray(tile.convert("RGBA")).copy()
    transparent = arr[..., 3] == 0
    arr[transparent, :3] = OUTLINE
    rgb = Image.fromarray(arr[..., :3]).quantize(
        colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    if tile.mode == "RGBA":
        rgb.putalpha(tile.getchannel("A"))
    return rgb


def palette_png(tile, path):
    """Save an RGBA tile as a 255-color palette PNG with one transparent index."""
    arr = np.asarray(tile)
    opaque = arr[..., 3] > 0
    rgb = arr[..., :3].copy()
    rgb[~opaque] = OUTLINE
    quantized = Image.fromarray(rgb).quantize(
        colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    indices = np.asarray(quantized).copy()
    indices[~opaque] = 255
    palette = quantized.getpalette()[:255 * 3]
    out = Image.fromarray(indices, "P")
    out.putpalette(palette + [0] * (768 - len(palette)))
    out.save(path, optimize=True, transparency=255)


def export(tile, path, colors, sprite, lossless):
    """Write the tile as WebP (and PNG for sprites); return the WebP size in bytes.

    Lossy WebP is the default: on generated art, which never sits on a true pixel
    grid, it came out 3-10x smaller than palette + lossless in testing.
    """
    buffer = io.BytesIO()
    if lossless:
        quantize(tile, colors).save(buffer, "WEBP", lossless=True, quality=50, method=4)
    else:
        tile.save(buffer, "WEBP", quality=80, alpha_quality=100, method=6)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(buffer.getvalue())
    if sprite:
        palette_png(tile, path.with_suffix(".png"))
    return buffer.tell()


def contact_sheet(tiles, names, sprite, grid, size=300):
    sheet = Image.new("RGB", (size * grid, (size + 20) * grid), (40, 40, 48))
    draw = ImageDraw.Draw(sheet)
    for (r, c), tile in tiles.items():
        x, y = c * size, r * (size + 20)
        if sprite:                              # checkerboard shows transparency
            for ty in range(0, size, 15):
                for tx in range(0, size, 15):
                    shade = 200 if (tx + ty) // 15 % 2 else 235
                    draw.rectangle([x + tx, y + ty, x + tx + 14, y + ty + 14], fill=(shade,) * 3)
        thumb = tile.copy()
        thumb.thumbnail((size - 10, size - 10))
        offset = (x + (size - thumb.width) // 2, y + (size - thumb.height) // 2)
        sheet.paste(thumb, offset, thumb if thumb.mode == "RGBA" else None)
        draw.text((x + 4, y + size + 4), names[r, c], fill=(230, 230, 230))
    return sheet


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("sheet", type=Path, help="the sheet file, e.g. images/sheets/s02-stock-props.md")
    parser.add_argument("image", type=Path, help="the generated sheet image")
    parser.add_argument("--lossless", action="store_true",
                        help="palette + lossless WebP, for art on a true pixel grid")
    parser.add_argument("--colors", type=int, default=48,
                        help="palette size with --lossless (default 48)")
    args = parser.parse_args()

    kind, grid, paths = read_sheet(args.sheet)
    image = Image.open(args.image)
    rgb = np.asarray(image.convert("RGB"))
    alpha = None
    if "A" in image.getbands() and image.getchannel("A").getextrema()[0] < 255:
        alpha = np.asarray(image.getchannel("A")) > 127
    print(f"{args.sheet.name}: {grid}x{grid} {kind} sheet, {rgb.shape[1]}x{rgb.shape[0]}"
          + (", transparent background" if alpha is not None else ""))
    tiles = cut_sprites(rgb, grid, alpha) if kind == "sprite" else cut_scenes(rgb, grid)

    total = 0
    for (r, c), tile in sorted(tiles.items()):
        if paths[r, c] in ("-", ""):
            print(f"  {name(r, c, grid):14} skipped")
            continue
        out = IMAGES / paths[r, c]
        size = export(tile, out, args.colors, kind == "sprite", args.lossless)
        total += size
        print(f"  {name(r, c, grid):14} {tile.width:4}x{tile.height:<4} {size / 1024:6.1f} KB"
              f"  {out.relative_to(ROOT)}")
    print(f"  total {total / 1024:.0f} KB")

    PREVIEWS.mkdir(parents=True, exist_ok=True)
    preview = PREVIEWS / f"{args.sheet.stem}.png"
    labels = {pos: Path(p).stem if p not in ("-", "") else "(skipped)" for pos, p in paths.items()}
    contact_sheet(tiles, labels, kind == "sprite", grid).save(preview)
    print(f"Preview: {preview.relative_to(ROOT)}")
    for message in warnings:
        print(f"WARNING: {message}")


if __name__ == "__main__":
    main()
