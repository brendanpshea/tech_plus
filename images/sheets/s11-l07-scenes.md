# Sheet s11: Lecture 7 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 7, "What an
Operating System Does": the title (G1 in the plan), the history slide (G2), the career
spotlight (G3), and a spare literal tile of the office's shared front-desk computer for
the game slide. Before they existed, the title slide shows the Steward sprite
(`cast/steward.webp`) and slides 23 and 32 have no art; each carries a
`<!-- TODO image G… -->` comment in `lectures/07-operating-systems.qmd`. Every fixed
block is pasted verbatim from the style guide.

People: the software developer was drawn with
`tools/draw_people.py 1 --adults --record s11`, seed 258754 (`images/people.yml`,
id `s11-developer`). The title tile uses the Steward, the recurring operating-system
figure, pasted verbatim from the stock cast. The history tile has no people, as the
style guide requires.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L07 title (G1) | The Steward in a control room, directing lanes of light between machines and app windows | `scenes/s11-tl-os-control-room.webp` |
| Top right | Literal | Diorama | L07 history (G2) | A student's desk in 1991: a beige PC with a CRT monitor, books, a mug; no people | `scenes/s11-tr-1991-desk.webp` |
| Bottom left | Literal | Hero | L07 career (G3) | A software developer at a desk with two monitors | `scenes/s11-bl-software-developer.webp` |
| Bottom right | Literal | Diorama | L07 game slide (optional) | The office's shared front-desk computer, no people | `scenes/s11-br-front-desk.webp` |

## What to check in the result

- **Top left:** the Steward reads as the same young man as `cast/steward.webp` (violet
  tunic, brass keys, one hand raised). The "app windows" are blank glowing panels with
  no marks; the lanes of light are cyan, not text-like dashes.
- **Top right:** period-correct: a beige tower or desktop case, a deep CRT monitor, a
  keyboard with plain keys. The monitor screen is blank or shows only blocks of color.
  The books' spines and pages are blank. No person, no hands.
- **Bottom left:** the developer matches the drawn description (a middle-aged South
  Asian woman with medium brown skin) at slide size. Both monitors show only colored
  blocks, never code-like lines of text.
- **Bottom right:** a reception desk with one computer, a small printer, and a bell;
  no people; the screen is blank.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the
lecture at the new files (the title slide's `data-background-image`, slide 23, slide
32), remove the TODO comments, add the developer's file to `s11-developer` in
`images/people.yml`, and add a Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a castle control room on a cutaway section of stone floor. At a raised oak desk in the middle stands the castle's steward, a young Southeast Asian man with light tan skin, in a plain royal-violet tunic over a parchment-cream shirt, with a ring of brass keys on his belt, one hand raised as if directing workers. Behind him, a row of three slate-steel machines with crystal-cyan lights; in front of him, a row of three blank glowing pale-cyan panels. Smooth lanes of crystal-cyan light run between the machines and the panels, passing through his desk.

Top right: a floating diorama of a student's desk from the early 1990s on a cutaway section of wooden floor: a beige desktop computer case lying flat under a deep, boxy beige monitor whose screen glows blank pale cyan, a beige keyboard with plain unmarked keys, a stack of thick closed books with blank spines, a coffee mug, and a desk lamp. No people.

Bottom left: a hero portrait of a software developer: a middle-aged South Asian woman with medium brown skin, in a teal sweater, seated at a desk on a rolling chair, turned three-quarters toward the viewer, with two monitors on the desk that show only simple blocks of crystal cyan, hearth gold, and royal violet, and a keyboard with plain unmarked keys.

Bottom right: a floating diorama of a small office reception desk on a cutaway section of floor: an oak counter with one desktop computer and monitor whose screen glows blank pale cyan, a small office printer, a brass service bell, and a potted plant. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5457.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. Three of the four are in Lecture 7 (title, slide 23, slide 32).

| Tile | Verdict |
|---|---|
| `os-control-room` | Keep. The Steward has the violet tunic, brass keys, and a raised hand; the panels are blank. |
| `1991-desk` | Keep. Beige case, deep monitor, blank books. |
| `software-developer` | Keep. Matches the drawn description; both monitors show only blocks of color. |
| `front-desk` | Keep as a spare: the game slide has no room for it. |
