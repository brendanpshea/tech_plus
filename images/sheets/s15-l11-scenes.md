# Sheet s15: Lecture 11 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 11, "Network Hardware
and Internet Service": the title (G1 in the plan), the career spotlight (G2), a spare
history tile for slide 23 until a freely licensed photo of an Atlantic telegraph cable
(P32) is found, and a spare tile of the game's server cupboard. Before
they existed, the title slide shows the stock router (`props/router.webp`), and slides 23 and
33 have no art; the lecture carries a `<!-- TODO ... -->` comment for each. Every fixed
block is pasted verbatim from the style guide (copied from sheet s13).

People: the technician was drawn with `tools/draw_people.py 1 --adults`, seed 908469
(`images/people.yml`, id `s15-installer`, appended by hand). The history tile has no
people: it shows a cable's layers in general, not a copy of one real cable.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L11 title (G1) | A home shelf with one internet box, its lights glowing, two cables leaving | `scenes/s15-tl-internet-box.webp` |
| Top right | Literal | Diorama | L11 career (G2) | A telecommunications technician at an open wall cabinet with a cable tester | `scenes/s15-tr-telecom-technician.webp` |
| Bottom left | Literal | Relic | L11 history (spare) | A cut section of an old undersea telegraph cable | `scenes/s15-bl-undersea-cable.webp` |
| Bottom right | Literal | Diorama | L11 game slide (optional) | A small server cupboard with a switch, a small box, and an internet box | `scenes/s15-br-server-cupboard.webp` |

## What to check in the result

- **Top left:** the lights are the brightest thing in the tile, with no marks beside them.
- **Top right:** the man matches the drawn description at slide size, and the thing in his
  hand reads as a tester, not a phone.
- **Bottom left:** the layers are clear steps. If the photo (P32) is found, prefer it.
- **Bottom right:** the switch's ports are empty squares, not letters or icons.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the lecture
at the new files (the title slide's `data-background-image`, slides 23 and 33), remove the
TODO comments, add the file to `s15-installer` in `images/people.yml`, and add a Results
section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a home shelf on a cutaway section of wall and wooden floor: one small slate-steel internet box with three short antennas stands on an oak shelf, its row of small crystal-cyan status lights glowing in solid, stepped halos. Two neutral gray cables leave the back of the box: one runs to a plain wall socket and one hangs down past the edge of the shelf toward a small oak table. A potted plant and a parchment-cream mug stand beside the box. No people.

Top right: a floating diorama of an indoor wall panel on a cutaway section of floor. A telecommunications technician, a middle-aged Hispanic man with fair skin, in a moss-green work shirt, dark work trousers, and a hearth-gold hard hat, with an oak-brown tool belt, kneels in front of an open slate-steel wall cabinet full of neatly bundled gray cables. He holds one cable end in one hand and a small handheld tester with a row of crystal-cyan lights in the other. He is drawn as a chibi character about two and a half heads tall, in three-quarter front view.

Bottom left: an inventory relic of a short section of an old undersea telegraph cable, cut open in steps at one end to show its layers: a thin hearth-gold copper core, a thick dark layer around it, a layer of oak-brown fiber, and an outer coat of twisted slate-steel wires, floating above a small soft shadow.

Bottom right: a floating diorama of a small server cupboard on a cutaway section of office floor: an open slate-steel cupboard with three shelves holding a network switch with a row of empty square ports, a small box with a blank face, and an internet box with short antennas, all with small glowing crystal-cyan lights, and neutral gray cables leaving through the side of the cupboard toward two empty desks. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5461.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. Three of the four are in Lecture 11 (title, slides 23 and 33).

| Tile | Verdict |
|---|---|
| `internet-box` | Keep. The lights stand out and carry no marks. |
| `telecom-technician` | Keep. The tester reads as a tester, with a cable end in the other hand. |
| `undersea-cable` | Keep. Four clear layers. It stands in for photo P32. |
| `server-cupboard` | Keep as a spare: the game slide has no room for it. |
