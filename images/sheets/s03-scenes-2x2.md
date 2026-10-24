# Sheet s03: 2×2 scene test

A 2×2 scene sheet in the [Pixel Codex](../style-guide.md) style. It tests whether
four larger panels (about 1000 px each, vs. about 640 px on a 3×3 sheet) give more
accurate, more teachable scenes, and whether the model follows chibi, full-body
proportions better. It retries three tiles from s01 that didn't work and adds one
new career portrait.

People: the support specialist's age, skin tone, and gender come from
`tools/draw_people.py --adults`, seed 170009. The technician is from the stock cast.

| Position | Mode | Register | Lecture | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L01 | IoT: five everyday devices, each a networked computer | `scenes/s03-tl-smart-home.webp` |
| Top right | Metaphor | Diorama | L03 | Throughput as channel width (retry) | `scenes/s03-tr-throughput-aqueducts.webp` |
| Bottom left | Literal | Hero | L06 | Career: computer support specialist | `scenes/s03-bl-support-specialist.webp` |
| Bottom right | Metaphor | Encounter | L06 | A bug climbs out of a printer; the technician responds (retry) | `scenes/s03-br-printer-bug.webp` |

## What to check in the result

- **Teachable at slide size:** shrink the smart home to about 500 px. Can you point
  to the doorbell, lock, camera, thermostat, and speaker, and see that each connects
  to the router?
- **The metaphor lands:** the three channels should be obviously different widths.
- **Proportions:** are the two people chibi, and is each visible from head to shoes?
  Compare with s01's half-length portraits.
- **Gutters:** nothing crosses them (the s01 moth did).
- **Text leaks:** the laptop screen, the lock's keypad, the badge.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of the front corner of a modern home, cut away to show both the front porch and the living room behind it, seen from close enough that each device is large and easy to pick out. On the porch: a video doorbell beside the front door, a smart lock with a keypad of plain, unmarked buttons on the door, and a small security camera under the eave. Inside: a round smart thermostat on the wall and a short cylindrical smart speaker on a side table. Thin crystal-cyan signal arcs rise from every device toward a home wireless router on a shelf. Plain, uncluttered furniture.

Top right: a floating diorama of three stone aqueduct channels running side by side from a mountain spring, with dramatically different widths: the narrowest is barely wider than one small boat, the middle one is three boats wide, and the widest is eight boats wide. Small wooden boats carrying glowing crystal-cyan cargo crowd the narrow channel in a slow single-file queue and glide freely, many abreast, along the wide one.

Bottom left: a hero portrait of a computer support specialist: a young woman with deep brown skin, wearing a moss-green cardigan over a collared shirt and a headset with a small microphone. She holds an open laptop on one forearm, its screen glowing blank pale cyan, and gives a reassuring thumbs-up with her other hand. A small toolkit sits beside her shoes.

Bottom right: a side-view encounter. On the left, a giant moth monster with slate-and-gold wings folded close to its body and glowing ember-red eyes climbs out of an office printer, trailing crumpled blank paper. On the right, an older person with tan skin, cropped gray hair, a moss-green work polo, a lanyard with a blank badge, and a tool bag over one shoulder raises a flashlight that casts a short, plain beam of moss-green light.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_lipfealipfealipf.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four tiles of
about 940 px, 159 KB of WebP in all, no pipeline warnings.

| Tile | Verdict |
|---|---|
| `smart-home` | Keep as an atmospheric hook only. The signal arcs to the router are a real improvement, but the model kept the whole-house framing, so at slide size the doorbell and camera are still tiny, and the lock's keypad sits on the wall rather than the door. Teach the devices themselves with stock sprites around a router in a code-drawn diagram. |
| `throughput-aqueducts` | Keep. The widths now differ dramatically, so the metaphor works. |
| `support-specialist` | Keep. Full body, headset, blank laptop screen, toolkit beside her shoes. About five heads tall rather than chibi. |
| `printer-bug` | Keep. Everything stays inside the panel and the technician is full-body. The flying papers still carry faint, illegible scribble lines. |

Compared with the 3×3 sheet (s01), 2×2 followed instructions much better: full-body
figures, nothing crossing gutters, dramatic proportions when asked. It still ignored
"chibi," and it still fakes writing on paper.

**2026-10-24:** `support-specialist` and `printer-bug` redrawn on [s09](s09-redraws.md) with new people, for an even cast across the course; the lectures now use the s09 files. The files from this sheet stay on disk, unused.
