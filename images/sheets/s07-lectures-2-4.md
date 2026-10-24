# Sheet s07: Lectures 2–4 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style: two for Lecture 2, plus two
ride-alongs so one generation also covers the next lectures' title art and career.

People: both are drawn with `tools/draw_people.py --adults`, seed 371308 (the
analyst is draw 1, the technician draw 2).

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L02 title | A hall of lanterns, some lit: bits on and off | `scenes/s07-tl-lantern-hall.webp` |
| Top right | Literal | Hero | L02 career | Digital forensics analyst examining a drive | `scenes/s07-tr-forensics-analyst.webp` |
| Bottom left | Literal | Hero | L03 career | Broadcast, sound, and video technician | `scenes/s07-bl-broadcast-technician.webp` |
| Bottom right | Literal | Diorama | L04 title | A desktop tower in cutaway, its parts visible | `scenes/s07-br-pc-cutaway.webp` |

## What to check in the result

- **The lantern hall** reads as lit vs. dark (no amber or green "dim" lanterns), and
  contains no people.
- **Both people** are full-body and match their drawn descriptions.
- **No text:** the laptop screen, the mixing board, and the computer's parts are
  blank and unlabeled.
- **The cutaway tower** shows distinct parts, large enough to point at.
- **Gutters:** nothing crosses them.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a long stone hall in cutaway, on a cutaway section of floor, with no people in it. Oak beams cross the ceiling, and rows of small brass lanterns hang from them. Some lanterns glow bright crystal cyan; the others are completely dark, with black glass and no light inside. Lit and dark lanterns alternate irregularly down the hall.

Top right: a hero portrait of a digital forensics analyst: a middle-aged man with light olive skin, wearing a gray cardigan over a collared shirt and blue nitrile gloves. He holds a small hard drive up to examine it. Beside his shoes, a laptop sits open on a small case, its screen glowing blank pale cyan, connected by a cable to a small slate-steel box with a single moss-green light.

Bottom left: a hero portrait of a broadcast, sound, and video technician: a young woman with medium brown skin, wearing a charcoal work shirt, with over-ear headphones around her neck. She adjusts a professional video camera on a tripod beside her, and at her feet sits a small audio mixing board with plain, unmarked sliders and knobs.

Bottom right: a floating diorama of a desktop computer tower in cutaway, standing on a section of wooden desk, its side panel removed so each part is large and easy to pick out: the motherboard, the processor under its cooling fan, two memory sticks, a graphics card, a power supply, and a storage drive, joined by neatly bundled cables. Small crystal-cyan lights glow on the motherboard.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_x4sxlsx4sxlsx4sx.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four tiles of
about 938 px, 131 KB of WebP in all, no warnings.

| Tile | Verdict |
|---|---|
| `lantern-hall` | Keep as title art. The hall, beams, and rows of lanterns read well, but several "dark" lanterns glow amber instead of being unlit (the same drift as s01's byte lanterns), so the picture can't stand for a bit pattern. Diagrams that teach bits use `byte_lanterns.py`. |
| `forensics-analyst` | Keep. Matches the drawn description, full body, gloves, drive in hand, laptop on a case cabled to a box with a green light (a write blocker, if you squint). |
| `broadcast-technician` | Keep. Matches the drawn description; camera on a tripod and an unmarked mixing board. |
| `pc-cutaway` | Keep. Side panel off; board, cooler, memory, graphics card, power supply, and drive are each distinct. |

**2026-10-24:** `broadcast-technician` redrawn on [s09](s09-redraws.md) with new people, for an even cast across the course; the lectures now use the s09 files. The files from this sheet stay on disk, unused.
