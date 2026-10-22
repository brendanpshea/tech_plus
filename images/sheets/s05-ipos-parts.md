# Sheet s05: Parts for input, processing, output, storage (sprite sheet)

Stock props for Lecture 1's code-drawn diagrams, in the [Pixel Codex](../style-guide.md)
style: the input, processing, and storage parts of the IPOS cycle (the monitor and
printer for output come from s02), plus the e-reader and game console for the
device rows. All are reused in L04 and L06. Every description is pasted verbatim
from the stock tables in the style guide.

| Position | Stock name | First used | File |
|---|---|---|---|
| Top left | `keyboard` | L01 IPOS (input), L06 | `props/keyboard.webp` |
| Top center | `mouse` | L01 IPOS (input), L06 | `props/mouse.webp` |
| Top right | `webcam` | L01 IPOS (input), L06 | `props/webcam.webp` |
| Middle left | `headset` | L01 IPOS (input and output), L06 | `props/headset.webp` |
| Middle center | `cpu` | L01 IPOS (processing), L04 | `props/cpu.webp` |
| Middle right | `ssd` | L01 IPOS (storage), L04 | `props/ssd.webp` |
| Bottom left | `flash-drive` | L01 IPOS (storage), L04, L18 | `props/flash-drive.webp` |
| Bottom center | `e-reader` | L01 mobile devices | `props/e-reader.webp` |
| Bottom right | `game-console` | L01 game consoles | `props/game-console.webp` |

## What to check in the result

- **One product line** with s02 and s04: slate steel, cyan lights, no logos.
- **Text magnets:** the keyboard's keys and the controller's buttons must be blank.
- **The e-reader** must read as an e-reader, not a tablet: a matte gray screen with
  no glow.
- **Recognizable at icon size:** shrink each to about 120 px. The CPU, SSD, and flash
  drive are small objects; they should still be distinct.
- **Clean key:** no pink in any subject, every outline closed.

## Prompt

```text
A single square sprite sheet on a perfectly flat, pure, fully saturated magenta background that fills the entire image, like the transparency key of a classic game sprite sheet. No gutters, borders, frames, or panel lines. Nine separate subjects sit on an invisible 3×3 grid, each centered in its cell with wide empty magenta space around it; no subject touches another subject or the edge of the image. Objects are shown in three-quarter view like game inventory items. Characters are chibi, about two and a half heads tall (a big head on a small body), in three-quarter front view, and no taller than the largest object; the whole figure is visible from the top of the head down to the shoes, with magenta space below the feet. Every subject has a crisp one-pixel near-black plum outline all the way around, with no cast shadow, no ground, and any glow kept inside the outline. No pink or magenta anywhere in any subject. All nine subjects share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Top left: a computer keyboard with plain, unmarked keys.

Top center: a computer mouse with a short curled cable.

Top right: a small webcam with a round lens, perched on a little clip.

Middle left: an over-ear headset with a boom microphone.

Middle center: a square processor chip with a plain slate-steel lid and gold contact pads showing at its edges.

Middle right: a slim solid-state drive in a plain slate-steel case.

Bottom left: a USB flash drive with its cap off.

Bottom center: an e-reader with a matte, blank pale-gray screen that does not glow, in a slim charcoal frame.

Bottom right: a compact home game console standing on end beside a controller with plain colored buttons.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_5ndynn5ndynn5ndy.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: 75 KB of WebP
for all nine sprites, no warnings, clean edges.

| Tile | Verdict |
|---|---|
| All nine | Keep. One product line with s02 and s04; keys and controller buttons blank; the e-reader's matte gray screen reads clearly as e-ink, not a tablet. |

Used in `diagrams/ipos.py` (the IPOS cycle and its four highlight versions) and in
`diagrams/sprite_row.py` rows.
