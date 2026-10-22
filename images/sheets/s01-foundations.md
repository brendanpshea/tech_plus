# Sheet s01: Foundations and hardware scenes (test sheet)

A scene sheet in the [Pixel Codex](../style-guide.md) style, for lectures 1–6. It
also tests the vocabulary: literal and metaphor subjects side by side, all four
registers, a history scene with no people, and text magnets (a TV, dials, a logbook,
a mirror).

People: the hardware engineer's age, skin tone, and gender come from
`tools/draw_people.py --adults`, seed 345421, draw 4. The technician is from the
stock cast.

| Position | Mode | Register | Lecture | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L01 | The Engine: input, processing, output, storage | `scenes/s01-tl-ipos-engine.webp` |
| Top center | Literal | Diorama | L01 | A smart home cutaway: everyday computers | `scenes/s01-tc-smart-home.webp` |
| Top right | Metaphor | Relic | L02 | A byte: eight lanterns, some lit | `scenes/s01-tr-byte-lanterns.webp` |
| Middle left | Metaphor | Diorama | L03 | Throughput as channel width | `scenes/s01-ml-throughput-aqueducts.webp` |
| Middle center | Metaphor | Diorama | L04 | RAM (the workbench) vs. storage (the vault) | `scenes/s01-mc-workbench-vault.webp` |
| Middle right | Literal | Diorama | L04 | A 1940s computer room (history, no people) | `scenes/s01-mr-1940s-computer-room.webp` |
| Bottom left | Literal | Hero | L04 | Career: computer hardware engineer | `scenes/s01-bl-hardware-engineer.webp` |
| Bottom center | Literal | Relic | L06 | The 1947 logbook with the moth | `scenes/s01-bc-moth-logbook.webp` |
| Bottom right | Metaphor | Encounter | L06 | A bug bursts from a printer; the technician responds | `scenes/s01-br-printer-bug.webp` |

## What to check in the result

- **Text leaks:** any letters, numbers, or glyph-like marks, especially on the TV,
  the dials, the logbook, the mirror, and in the gutters.
- **Grid:** nine equal panels and straight gutters, so the sheet cuts cleanly.
- **One game, two modes:** literal subjects look real, with no fantasy creeping in
  (no armor, no magic), yet all nine share pixel size, outlines, and lighting.
- **No people** in the 1940s computer room.
- **Palette meaning:** cyan reads as data, red as danger, green as help.
- **Readability at slide size:** shrink a tile to about 300 px; the subject should
  still read at a glance.

If the style drifts, fix the fixed blocks in the style guide, not the panels, so the
fix carries into every future sheet.

## Prompt

```text
A single square image laid out as a 3×3 grid of nine equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All nine panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a brass-and-oak artificer's engine on a chunk of stone workshop floor. Rough gray ore tumbles into a funnel hopper on its left, a glowing crystal-cyan core spins small gears at its center, a round mirror on its right shines with blank light, and an iron-banded chest rests beneath it.

Top center: a floating diorama of a modern two-story house shown in cutaway, on a chunk of earth with a small lawn. Inside are a wall thermostat, a smart speaker on the kitchen counter, a television glowing blank pale cyan, and a video doorbell beside the front door, each with a small crystal-cyan light.

Top right: an inventory relic of eight small brass lanterns hanging in a straight row from a short oak beam. Some glow bright crystal cyan; the others are completely dark, with black glass and no light inside. Lit and dark lanterns alternate irregularly.

Middle left: a floating diorama of three stone aqueduct channels running side by side from a mountain spring, with dramatically different widths: the narrowest is barely wider than one small boat, the middle one is three boats wide, and the widest is eight boats wide. Small wooden boats carrying glowing crystal-cyan cargo crowd the narrow channel in a slow single-file queue and glide freely, many abreast, along the wide one.

Middle center: a floating diorama of a cozy workshop corner at dusk. In front, a wide oak workbench with tools and glowing crystal pieces laid out ready to use, a broom leaning against it; behind it, a tall closed vault door bound in slate-steel iron.

Middle right: a floating diorama of a 1940s computer room with no people in it, on a cutaway section of wooden floor: towering black cabinets covered in rows of plain unmarked dials, switches, and glowing vacuum tubes, thick patch cables looping between them, and an empty wooden chair.

Bottom left: a hero portrait of a hardware engineer: an older woman with medium brown skin, wearing safety glasses, a navy lab coat, and an anti-static wrist strap. She holds up a green circuit board to examine it, beside a small magnifier lamp on a stand.

Bottom center: an inventory relic of an open 1940s laboratory logbook with blank pages, a small gray moth taped flat in the middle of one page, and a pair of tweezers lying across the other.

Bottom right: a side-view encounter. On the left, a giant moth monster with slate-and-gold wings and glowing ember-red eyes bursts out of an office printer, trailing crumpled blank paper. On the right, an older person with tan skin, cropped gray hair, a moss-green work polo, a lanyard with a blank badge, and a tool bag over one shoulder raises a flashlight that casts a plain beam of moss-green light.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_zd8ri1zd8ri1zd8r.jpeg`
(2048×2048 JPEG, not tracked), from the first version of this prompt. Processed with
`tools/process_sheet.py`: 220 KB of WebP for all nine tiles.

| Tile | Verdict |
|---|---|
| `ipos-engine` | Keep. |
| `smart-home` | Redo. Charming, but the devices are too small to identify at slide size. Retried as a closer, five-device scene on s03. |
| `byte-lanterns` | Retire. Some unlit lanterns glow amber or green, and no prompt can guarantee an exact on/off pattern. Bytes will be assembled in code from `lantern-lit` and `lantern-dark` sprites. |
| `throughput-aqueducts` | Redo. The channels are nearly the same width, so the metaphor doesn't land. Retried on s03. |
| `workbench-vault` | Keep. |
| `1940s-computer-room` | Keep. Reads a little modern, but no people, as required. |
| `hardware-engineer` | Keep for now. A strong portrait, but half-length rather than chibi full body. |
| `moth-logbook` | Redo. Text-like scribble lines on the pages. |
| `printer-bug` | Redo. The wings and flashlight beam spill out of the panel and are clipped when cut; the technician is half-length. Retried on s03. |

The prompt above already includes the fixes: nothing crosses a gutter, the whole
figure is visible, pages are completely empty, unlit lanterns are fully dark, and
the channel widths differ dramatically.
