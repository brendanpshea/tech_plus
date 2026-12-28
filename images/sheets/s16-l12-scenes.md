# Sheet s16: Lecture 12 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 12, "The Web and Your
Browser": the title (G1 in the plan), the ethics slide (G2, optional), the career spotlight
(G3), and a spare history tile for slide 16 until a freely licensed photo of the first web
server (P34) is found. Before they existed, the title slide shows the stock
laptop (`props/laptop.webp`), and slides 16, 29, and 32 have no art; the lecture carries a
`<!-- TODO ... -->` comment for each. Every fixed block is pasted verbatim from the style
guide (copied from sheet s15).

People: the web developer was drawn with `tools/draw_people.py 1 --adults`, seed 491118
(`images/people.yml`, id `s16-web-developer`, appended by hand). The draw left the gender
unstated, so the prompt says "person". The shopkeeper is not described. The history tile
has no people, as the style guide requires.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L12 title (G1) | A browser window standing open like a doorway, with a lit path through it | `scenes/s16-tl-browser-doorway.webp` |
| Top right | Metaphor | Diorama | L12 ethics (G2, optional) | A stall with free goods, and a shopkeeper writing in a ledger | `scenes/s16-tr-free-stall.webp` |
| Bottom left | Literal | Hero | L12 career (G3) | A web developer comparing one page on a laptop and a phone | `scenes/s16-bl-web-developer.webp` |
| Bottom right | Literal | Diorama | L12 history (spare) | A 1990 office with a black cube-shaped computer | `scenes/s16-br-first-server.webp` |

## What to check in the result

- **Top left:** the frame reads as a window on a screen, not a wooden house door, and its
  bar is blank.
- **Top right:** the ledger's pages are empty. Use the tile only if it makes the idea
  clearer than the text does.
- **Bottom left:** the laptop and the phone show the same blocks of color, in two layouts.
- **Bottom right:** no logo on the cube, and nothing written on the sticker. It is a
  general scene, not a copy of the real machine. If the photo (P34) is found, prefer it.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the lecture
at the new files (the title slide's `data-background-image`, slides 16, 29, and 32), remove
the TODO comments, add the file to `s16-web-developer` in `images/people.yml`, and add a
Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a browser window standing open like a doorway on a square of oak floorboards: a tall, plain slate-steel window frame with a thick blank bar across its top, and inside the frame, in place of a page, an open passage with a crystal-cyan lit path leading away through it toward a small bright landscape of hills. The path's light falls in solid, stepped pixels on the floor in front of the frame. The bar has no buttons, icons, or marks. No people.

Top right: a floating diorama of a small wooden market stall on a square of cobbled ground. The oak table holds a few parchment-cream boxes, a loaf of bread, and a bowl of apples, free to take. Behind the table a shopkeeper with a plain moss-green apron looks at the viewer and writes with a quill in a large open ledger whose pages are completely blank. A small round mirror hangs from the stall's roof where a price sign would be. The shopkeeper is drawn as a chibi character about two and a half heads tall, seen from the waist up behind the table.

Bottom left: a hero portrait of a web developer, a young Pacific Islander person with medium brown skin, in a hearth-gold sweater and dark trousers, standing beside a small oak desk. On the desk an open slate-steel laptop shows a page made of a few simple blocks of color: one wide block across the top and three smaller blocks below. The developer holds up a smartphone that shows the same blocks of color, stacked in one column, and compares the two with a pleased look.

Bottom right: a floating diorama of a 1990 research office on a cutaway section of floor: an oak desk with a black cube-shaped computer beside a heavy black monitor with a blank, glowing pale-cyan screen, a black keyboard, a stack of blank papers, and a plain white sticker with no writing on the front of the cube. Metal bookshelves and a window with a view of low mountains stand behind it. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5462.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. All four are in Lecture 12 (title, slides 16 and 32, and the reading under slide 29).

| Tile | Verdict |
|---|---|
| `browser-doorway` | Keep. It reads more as a doorway than as a browser window, which still suits the title. |
| `free-stall` | Keep, in the reading. The ledger has scribbled lines, not letters. |
| `web-developer` | Keep. The same blocks of color in two layouts. |
| `first-server` | Keep. No logo. It stands in for photo P34. |
