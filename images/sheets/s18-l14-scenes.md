# Sheet s18: Lecture 14 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 14, "Network
Storage, Virtualization, and the Cloud": the title (G1 in the plan), the history slide
(G2), the career spotlight (G3), and a spare literal tile of a small NAS for slide 8
until a freely licensed photo (P38) is found. None exists yet. Until they do, the title
slide shows the stock server rack (`props/server-rack.webp`), slide 8 shows a diagram, and
slides 21 and 33 have no art; each carries a `<!-- TODO image ... -->` comment in
`lectures/14-network-storage-and-cloud.qmd`. Every fixed block is pasted verbatim from the
style guide (copied from sheet s11).

People: the cloud engineer was drawn with `tools/draw_people.py 1 --adults`, seed 18580
(`images/people.yml`, id `s18-cloud-engineer`, appended by hand). The history tile has no
people, as the style guide requires.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L14 title (G1) | A data hall with rows of server racks | `scenes/s18-tl-data-hall.webp` |
| Top right | Literal | Diorama | L14 history (G2) | A 1960s computer room: one large computer and four typewriter terminals; no people | `scenes/s18-tr-time-sharing-room.webp` |
| Bottom left | Literal | Hero | L14 career (G3) | A cloud engineer at a console in a data hall | `scenes/s18-bl-cloud-engineer.webp` |
| Bottom right | Literal | Relic | L14 slide 8 (spare) | A small NAS with two drive bays, one drive half out | `scenes/s18-br-small-nas.webp` |

## What to check in the result

- **Top left:** the racks match the stock server rack. No signs or rack labels.
- **Top right:** the terminals are typewriter-like, with paper and no screens (the 1961
  system used Flexowriters). Keys and paper are blank. No person, no hands.
- **Bottom left:** a young South Asian man with medium brown skin at slide size. The
  console shows only blocks of color, never code-like lines.
- **Bottom right:** clearly a small desktop box, not a full rack, with a network cable.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the lecture
at the new files (the title slide's `data-background-image`, slides 21 and 33), remove the
TODO comments, add the engineer's file to `s18-cloud-engineer` in `images/people.yml`, and
add a Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a data center hall on a cutaway section of pale tiled floor: two long rows of tall slate-steel server racks facing each other across a clean aisle, each with rows of small crystal-cyan status lights, and neutral gray cables running in trays above them. No people.

Top right: a floating diorama of a computer room from the early 1960s on a cutaway section of raised floor: one large computer made of several tall slate-gray cabinets with plain panels and two reel-to-reel tape units, and in front of it four small desks, each with a bulky typewriter-style terminal holding a sheet of completely blank paper, with plain unmarked keys. A cable runs from each terminal to the large computer. No screens. No people.

Bottom left: a hero portrait of a cloud engineer: a young South Asian man with medium brown skin, in a moss-green zip jacket over a parchment-cream shirt, standing at a waist-high console cart with an open laptop that shows only simple blocks of crystal cyan and hearth gold, one hand on the keyboard, with a single tall slate-steel server rack with crystal-cyan lights just behind him.

Bottom right: an inventory relic: a small slate-steel network storage box about the size of a toaster, with two drive bays on its front, one drive tray pulled halfway out, small crystal-cyan status lights, and one neutral gray network cable plugged in and curling beside it.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```
