# Sheet s13: Lecture 9 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style for Lecture 9, "Software at
Work: Productivity, Collaboration, and Licensing": the title (G1 in the plan), the career
spotlight (G2), a spare history tile for slide 21 until a freely licensed photo of an
Altair 8800 (P25) is found, and a spare literal tile of the game's small office. Before
they existed, the title slide shows the office worker from the stock cast
(`cast/office-worker.webp`), and slides 21 and 33 have no art; each carries a
`<!-- TODO image ... -->` comment in `lectures/09-applications-and-licensing.qmd`. Every
fixed block is pasted verbatim from the style guide (copied from sheet s11). The sheet is
s13 because s12 was taken by Lecture 8's sheet while this one was being written.

People: the systems analyst and her colleague were drawn with
`tools/draw_people.py 2 --adults`, seed 266475 (`images/people.yml`, ids `s13-analyst`
and `s13-colleague`, appended by hand). The career tile shows two people because the
plan asks for the analyst talking with a colleague; it is a diorama, not a one-person
hero. The history tile has no people, as the style guide requires: it shows a generic,
unbranded hobby computer of the 1970s, not a copy of any real model's front panel.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L09 title (G1) | An office desk with a laptop and a second monitor showing blank app windows: a grid, a page, a slide, a call | `scenes/s13-tl-office-desk.webp` |
| Top right | Literal | Diorama | L09 career (G2) | A systems analyst at a whiteboard of boxes and arrows, with a colleague holding a tablet | `scenes/s13-tr-systems-analyst.webp` |
| Bottom left | Literal | Relic | L09 history (spare) | A generic 1970s hobby computer with toggle switches and lights | `scenes/s13-bl-hobby-computer.webp` |
| Bottom right | Literal | Diorama | L09 game slide (optional) | A small office with five desks, two people's chairs at one shared computer; no people | `scenes/s13-br-small-office.webp` |

## What to check in the result

- **Top left:** the app windows are blocks of color only: no letters, numbers, or
  icon-like marks; the call tiles are plain shapes, not faces of real people.
- **Top right:** both people match the drawn descriptions at slide size. The whiteboard
  has boxes and arrows and nothing that looks like writing. The tablet screen is blank.
- **Bottom left:** no letters or numbers on the panel. If it reads as a copy of the
  Altair 8800's front panel, prefer the real photo (P25) on the slide instead.
- **Bottom right:** one desk clearly has one computer and two chairs (the shared
  computer in the game); every screen is blank.
- **No text** anywhere, and nothing crosses a gutter.

When the tiles are in: process the sheet with `tools/process_sheet.py`, point the
lecture at the new files (the title slide's `data-background-image`, slides 21 and 33),
remove the TODO comments, add the career tile's file to `s13-analyst` and
`s13-colleague` in `images/people.yml`, and add a Results section here.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a small office desk on a cutaway section of wooden floor: an open laptop beside a second monitor on an oak desk, a keyboard with plain unmarked keys, a mug, and a potted plant. The two screens glow and show only blank app windows made of simple blocks of color: one window is a grid of pale cyan cells, one is a blank parchment-cream page, one is a single slide with a hearth-gold block on it, and one is a video call shown as four tiles, each holding a simple round head-and-shoulders shape in flat color. No people at the desk.

Top right: a floating diorama of a small office meeting corner on a cutaway section of floor. A computer systems analyst, a young Middle Eastern woman with olive skin, in a royal-violet blazer over a parchment-cream shirt, stands at a whiteboard and points at a drawing made only of plain boxes joined by arrows, with no writing in the boxes. Beside her, a colleague, a middle-aged Southeast Asian woman with light tan skin, in a moss-green cardigan, holds a slate-steel tablet whose screen glows blank pale cyan. Both are drawn as chibi characters about two and a half heads tall, in three-quarter front view.

Bottom left: an inventory relic of a 1970s hobby computer: a boxy slate-blue metal case seen in three-quarter view, its front panel lined with two rows of small toggle switches and a row of small red indicator lights, with no letters, numbers, or logos on it, floating above a small soft shadow.

Bottom right: a floating diorama of a small office with five desks on a cutaway section of floor: four desks each with one computer, and one desk with a single computer between two chairs, all screens glowing blank pale cyan; a small office printer and a potted plant. No people.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-12-28, supplied by the course author:** `5459.jpg` (2048×2048 JPEG, not tracked).
Processed with `tools/process_sheet.py`: four tiles, no warnings. Three of the four are in Lecture 9 (title, slides 21 and 33).

| Tile | Verdict |
|---|---|
| `office-desk` | Keep. The app windows are blocks of color; the call tiles are plain shapes. |
| `systems-analyst` | Keep. Empty boxes and arrows on the whiteboard. |
| `hobby-computer` | Keep. It is close to an Altair 8800's front panel; the course author chose to use it as it is. |
| `small-office` | Keep as a spare. It has four desks, not five; one desk has two chairs, as asked. |
