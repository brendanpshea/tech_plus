# Sheet s02: First stock props (sprite sheet, test)

The first [Pixel Codex](../style-guide.md) sprite sheet: eight devices the course
draws again and again, plus the stock student. It tests the magenta key, the shared
industrial design for devices, and a character on a sprite sheet. Every description
is pasted verbatim from the stock tables in the style guide.

People: the student is from the stock cast (`tools/draw_people.py`, seed 527192).

| Position | Stock name | First used | File |
|---|---|---|---|
| Top left | `desktop-tower` | L01, L04 | `props/desktop-tower.webp` |
| Top center | `monitor` | L01, L05 | `props/monitor.webp` |
| Top right | `laptop` | L01 | `props/laptop.webp` |
| Middle left | `smartphone` | L01 | `props/smartphone.webp` |
| Middle center | `tablet` | L01 | `props/tablet.webp` |
| Middle right | `server-rack` | L01, L14 | `props/server-rack.webp` |
| Bottom left | `router` | L11, L13 | `props/router.webp` |
| Bottom center | `printer` | L06 | `props/printer.webp` |
| Bottom right | `student` (redone on s04) | Scenarios throughout | - |

## What to check in the result

- **Clean key:** the background is one flat magenta, with no gradient, texture, or
  shadows; no subject contains pink or magenta; every outline is closed.
- **Spacing:** no subject touches another or the edge, so the tiles can be found by
  their contents.
- **One product line:** all eight devices look like they came from the same unbranded
  manufacturer, with blank screens and no logos or lettering.
- **Scale:** the subjects don't need to be to scale with each other, but each should
  fill its cell about equally.

## Prompt

```text
A single square sprite sheet on a perfectly flat, pure, fully saturated magenta background that fills the entire image, like the transparency key of a classic game sprite sheet. No gutters, borders, frames, or panel lines. Nine separate subjects sit on an invisible 3×3 grid, each centered in its cell with wide empty magenta space around it; no subject touches another subject or the edge of the image. Objects are shown in three-quarter view like game inventory items. Characters are chibi, about two and a half heads tall (a big head on a small body), in three-quarter front view, and no taller than the largest object; the whole figure is visible from the top of the head down to the shoes, with magenta space below the feet. Every subject has a crisp one-pixel near-black plum outline all the way around, with no cast shadow, no ground, and any glow kept inside the outline. No pink or magenta anywhere in any subject. All nine subjects share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Top left: a desktop computer tower standing upright, with a round power button and a small crystal-cyan status light on its front panel and vent slots along its side.

Top center: a flat widescreen monitor on a slim stand, its screen glowing blank pale cyan.

Top right: an open laptop seen at a slight angle, its screen glowing blank pale cyan above a keyboard of plain, unmarked keys.

Middle left: a smartphone standing upright, its screen glowing blank pale cyan inside a thin bezel.

Middle center: a tablet propped on its long edge, its screen glowing blank pale cyan.

Middle right: a tall server rack with its mesh door open, showing stacked flat servers with rows of small crystal-cyan and moss-green lights.

Bottom left: a home wireless router with three short antennas and a row of small crystal-cyan lights.

Bottom center: an office printer with a sheet of blank paper in its output tray.

Bottom right: a young woman with very dark brown skin, short hair, round glasses, a mustard-yellow hoodie with the hood down, and a backpack over one shoulder.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_l9qf9hl9qf9hl9qf.jpeg`
(2048×2048 JPEG, not tracked), from the first version of this prompt. Processed with
`tools/process_sheet.py`: 81 KB of WebP for all nine tiles.

| Tile | Verdict |
|---|---|
| `desktop-tower`, `monitor`, `laptop`, `smartphone`, `tablet`, `router`, `printer` | Keep. One consistent, unbranded product line; blank screens; no text. |
| `server-rack` | Keep. The mesh door shows through after keying, which reads correctly. |
| `student` | Redo. Drawn waist-up at portrait proportions instead of full body, and cut off by the image's bottom edge. The sprite block now insists on the whole figure, no taller than the largest object. Retried on s04. |

The background came out as (253, 3, 225) rather than pure magenta, and JPEG left a
thin tinted fringe on the outlines; the pipeline handles both.
