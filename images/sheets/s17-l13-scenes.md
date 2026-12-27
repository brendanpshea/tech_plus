# Sheet s17: Lecture 13 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 13, "Building a Small
Wireless Network": the title (G1 in the plan), the career spotlight (G2), and two spares: a
player piano for slide 16 until the 1942 patent drawing (P37) is found, and an open window
at night for the ethics slide. None exists yet. Until they do, the title slide shows the
stock router (`props/router.webp`), and slides 16, 26, and 35 have no art; the lecture
carries a `<!-- TODO ... -->` comment for the title and slides 16 and 35. Every fixed block
is pasted verbatim from the style guide (copied from sheet s15).

People: the specialist was drawn with `tools/draw_people.py 1 --adults`, seed 626786
(`images/people.yml`, id `s17-network-support`, appended by hand). The history tile has no
people: it shows the machine, not Lamarr or Antheil.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L13 title (G1) | A small office with a wireless router on a high shelf | `scenes/s17-tl-office-router.webp` |
| Top right | Literal | Diorama | L13 career (G2) | A network support specialist at a wiring cabinet with a laptop | `scenes/s17-tr-network-support.webp` |
| Bottom left | Literal | Relic | L13 history (spare) | A roll of player-piano paper with rows of holes | `scenes/s17-bl-piano-roll.webp` |
| Bottom right | Metaphor | Diorama | L13 ethics (spare) | Two houses at night, light from one window falling on the other's garden | `scenes/s17-br-window-light.webp` |

## What to check in the result

- **Top left:** the router is high, in the open, and between the two rooms, as slide 12 says.
- **Top right:** the woman matches the drawn description at slide size.
- **Bottom left:** the holes are plain and do not look like writing. If P37 is found, prefer it.
- **Bottom right:** no people, and no signal icons.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the lecture
at the new files (the title slide's `data-background-image`, slides 16, 26, and 35), remove
the TODO comments, add the file to `s17-network-support` in `images/people.yml`, and add a
Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a small two-room office on a cutaway section of wooden floor, with one low dividing wall: a slate-steel wireless router with three short antennas stands on a high oak shelf in the open near the middle, its small crystal-cyan status lights glowing in solid, stepped halos. Below it are three oak desks with open laptops whose screens glow a blank pale cyan, and a small printer in the far room. No people.

Top right: a floating diorama of an indoor wall on a cutaway section of floor. A computer network support specialist, a middle-aged East Asian woman with fair skin, in a crystal-cyan cardigan over a parchment-cream shirt and dark trousers, stands in front of an open slate-steel wiring cabinet full of neatly bundled gray cables and small glowing crystal-cyan lights. She holds an open laptop on one arm and touches a cable with the other hand. She is drawn as a chibi character about two and a half heads tall, in three-quarter front view.

Bottom left: an inventory relic of a roll of player-piano paper: a thick roll of parchment-cream paper on an oak-brown spool, partly unrolled, with many small round holes punched through it in uneven rows, floating above a small soft shadow. The paper is empty apart from the holes.

Bottom right: a floating diorama on a square chunk of earth at night: two small houses side by side with a low oak fence between them. One window of the left house glows hearth gold, and its light falls in a clear stepped patch across the fence onto a wooden bench in the right house's garden. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```
