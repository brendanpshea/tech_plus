# Sheet s14: Lecture 10 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 10, "How Networks
Communicate": the title (G1 in the plan), the career spotlight (G2), a spare history tile
for slide 9 until a freely licensed photo of an Interface Message Processor (P27) is found,
and a spare tile for the game slide. Before they existed, the title slide shows
the city street scene (`scenes/s09-tr-city-street.webp`), and slides 9 and 33 have no art;
each carries a `<!-- TODO ... -->` comment in `lectures/10-network-fundamentals.qmd`. The
fixed blocks are pasted from the style guide (copied from sheet s13).

People: the network architect was drawn with `tools/draw_people.py 1 --adults --record s14`,
seed 458322 (`images/people.yml`, id `s14-architect`). The other tiles have no people. The
history tile shows a generic cabinet of its time, not a copy of a real machine.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L10 title (G1) | A town at night with lit lines joining houses, a school, and a tower | `scenes/s14-tl-town-network.webp` |
| Top right | Literal | Diorama | L10 career (G2) | A network architect at a desk, with a wall map of linked sites | `scenes/s14-tr-network-architect.webp` |
| Bottom left | Literal | Relic | L10 history (spare) | A generic 1960s computer cabinet with lights and switches | `scenes/s14-bl-1960s-cabinet.webp` |
| Bottom right | Literal | Diorama | L10 game slide (optional) | A small office network with an envelope stopped halfway | `scenes/s14-br-lost-message.webp` |

## What to check in the result

- **Top left:** the lines join the buildings, and one gold point is easy to see at slide size.
- **Top right:** the architect matches the drawn description. The wall board has only round
  lights and lines: no letters, numbers, or real map outlines with labels.
- **Bottom left:** no lettering on the panel or the cabinet.
- **Bottom right:** the envelope is large enough to see, and it is clearly between devices.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the lecture at
the new files (the title slide's `data-background-image`, slides 9 and 33), remove the TODO
comments, add the career tile's file to `s14-architect` in `images/people.yml`, and add a
Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a small town at night on a chunk of earth: two houses with glowing windows, a school with a wide front door, and a tall lattice cell tower with panel antennas near the top. Smooth lines of crystal-cyan light run along the ground between the buildings and join at the tower. One small hearth-gold point of light travels along a line toward one house. No people.

Top right: a floating diorama of a network architect at work on a cutaway section of office floor. The architect, a young Black man with medium brown skin, in a slate-gray blazer over a moss-green shirt, stands at an oak desk with an open laptop whose screen glows blank pale cyan. On the wall behind him, a large plain dark board shows five round lights in different colors joined by crystal-cyan lines. He is drawn as a chibi character about two and a half heads tall, in three-quarter front view.

Bottom left: an inventory relic: a tall 1960s computer cabinet the size of a refrigerator, in slate-steel gray with a rugged frame, four lifting eyes on its top corners, a panel of small round lights and plain unmarked switches at eye level, and one thick cable leaving its side.

Bottom right: a floating diorama of a small office on a cutaway section of floor: a laptop on an oak desk, a desktop computer on a second desk, an office printer, and a tall server rack with its mesh door open in the corner, all joined by thin crystal-cyan lines on the floor. A sealed parchment-colored envelope lies on the floor, halfway along one line. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5460.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. Three of the four are in Lecture 10 (title, slides 9 and 33).

| Tile | Verdict |
|---|---|
| `town-network` | Keep. Lines join the houses, the school, and the tower; the gold point is easy to see. |
| `network-architect` | Keep. Matches the drawn description; the board has only lights and lines. |
| `1960s-cabinet` | Keep. No lettering. It stands in for photo P27. |
| `lost-message` | Keep as a spare: the game slide has no room for it. |
