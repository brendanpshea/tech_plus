# Sheet s12: Lecture 8 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 8, "Files,
Processes, and the Command Line": the title (G1 in the plan), the career spotlight
(G2), a spare history tile for slide 25 until a photo of Engelbart's first mouse is
found, and a spare literal tile of the office's messy shared storage for the game
slide. Before they existed, the title slide shows the Technician sprite
(`cast/technician.webp`), the career slide shows the stock server rack
(`props/server-rack.webp`), and slide 25 has no art; each carries a
`<!-- TODO image ... -->` comment in `lectures/08-files-and-processes.qmd`. Every fixed
block is pasted verbatim from the style guide (copied from sheet s11).

People: the systems administrator was drawn with `tools/draw_people.py 1 --adults`,
seed 371903 (`images/people.yml`, id `s12-sysadmin`, appended by hand). The history
tile has no people, as the style guide requires; it shows a room and objects, not
Engelbart. The title tile is a metaphor (the file system as an archive whose shelves
branch like a folder tree).

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L08 title (G1) | An archive hall whose shelves branch like a tree, a clerk's desk at the entrance | `scenes/s12-tl-archive-hall.webp` |
| Top right | Literal | Diorama | L08 history (spare) | A 1960s research room: console, keyset, a wooden mouse; no people | `scenes/s12-tr-1960s-console.webp` |
| Bottom left | Literal | Hero | L08 career (G2) | A systems administrator at a server rack with a laptop | `scenes/s12-bl-systems-administrator.webp` |
| Bottom right | Literal | Diorama | L08 game slide (optional) | An office's overfull shared-storage shelf with a storage box | `scenes/s12-br-shared-storage.webp` |

## What to check in the result

- **Top left:** the shelves read as branching (a tree), not as a plain library. The
  scrolls, boxes, and ledger carry no marks.
- **Top right:** period-correct: a round CRT, no flat screens, no modern mouse shape;
  the mouse is a small wooden block. No person, no hands. If it looks like a specific
  real photo, prefer a real photo (P23) on the slide instead.
- **Bottom left:** the administrator matches the drawn description at slide size. The
  laptop screen and badge are blank.
- **Bottom right:** the note and folder labels are blank.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the
lecture at the new files (the title slide's `data-background-image`, slides 25 and
31), remove the TODO comments, add the administrator's file to `s12-sysadmin` in
`images/people.yml`, and add a Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a great archive hall on a cutaway section of stone floor. Tall oak shelves branch outward from a central aisle like the limbs of a tree, each branch splitting into smaller shelves that hold rows of blank parchment-cream scrolls and slate-steel boxes. At the entrance stands a small oak clerk's desk with a brass lamp glowing hearth gold and an open ledger whose pages are completely blank. Soft crystal-cyan light runs along the aisles. No people.

Top right: a floating diorama of a 1960s computer research room on a cutaway section of floor: a large slate-steel console with a round, deep, glowing pale-cyan screen that shows only simple blocks of color, a plain keyboard with unmarked keys, a small five-key chord keyset, and a small wooden block-shaped mouse with a single cable, resting on the desk. Reel-to-reel tape cabinets stand behind. No people, no hands.

Bottom left: a hero portrait of a network and computer systems administrator: a middle-aged Pacific Islander man with tan skin, in a moss-green work shirt and dark trousers, with a lanyard badge that is blank, standing beside an open slate-steel server rack with rows of small crystal-cyan status lights, holding an open laptop whose screen glows blank pale cyan.

Bottom right: a floating diorama of a small office's shared storage corner on a cutaway section of floor: an overstuffed oak shelf of folders and boxes, some neat and some spilling out, a slate-steel network storage box with crystal-cyan lights on top, and a parchment-cream note pinned to the shelf that is completely blank. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5458.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. Three of the four are in Lecture 8: the title, the career slide, and the reading
under the history slide, which has no room for art.

| Tile | Verdict |
|---|---|
| `archive-hall` | Keep. The shelves branch from a lit path; no marks. |
| `1960s-console` | Keep. Round screen and a wooden block of a mouse. It stands in for photo P23, with a caption that says it is a drawing. One tiny square mark on the console, unreadable at slide size. |
| `systems-administrator` | Keep. Matches the drawn description; badge blank. The laptop lid has a plain glowing dot. |
| `shared-storage` | Keep as a spare: the game slide has no room for it. |
