# Sheet s08: Lectures 3–5 scenes (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style: Lecture 3's title, plus
ride-alongs for Lecture 4's ethics segment and Lecture 5's title and career.

People: the installer is drawn with `tools/draw_people.py 1 --adults`, seed 185945.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Metaphor | Diorama | L03 title | Cargo boats on an aqueduct sailing into a vault of crates: throughput into storage | `scenes/s08-tl-aqueduct-vault.webp` |
| Top right | Literal | Diorama | L04 ethics | A repair bench with an opened phone and its tools (right to repair) | `scenes/s08-tr-repair-bench.webp` |
| Bottom left | Literal | Hero | L05 career | Audiovisual equipment installer mounting a display | `scenes/s08-bl-av-installer.webp` |
| Bottom right | Literal | Diorama | L05 title | A laptop joined by single cables to a monitor, a drive, and a charger | `scenes/s08-br-laptop-connections.webp` |

## What to check in the result

- **The aqueduct** reuses the throughput motif (channel and cargo boats, as in s03)
  and visibly feeds the vault; the crates inside read as many identical units.
- **The repair bench** has no people and no brand marks; the phone is recognizably a
  phone, opened, with its battery out.
- **The installer** is full-body and matches the drawn description.
- **The desk** shows each cable going to its own device; connectors needn't be
  accurate (Lecture 5 teaches them with photos), but nothing should look like a
  real brand's port.
- **No text,** and nothing crosses a gutter.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama on a chunk of earth, with no people in it. A stone aqueduct channel carries a line of small wooden cargo boats, each loaded with crates, and flows straight into the open arched doorway of a tall stone vault bound with iron bands. One wall of the vault is cut away, showing shelves of identical wooden crates stacked from floor to ceiling inside.

Top right: a floating diorama of a repair workbench on a cutaway section of floor, with no people in it. On the oak bench lies a smartphone opened from the back, its battery lifted out beside it, next to a small tray of tiny screws, a set of precision screwdrivers, a plastic prying tool, a magnifying lamp, and a replacement battery in a plain box. The phone's screen is dark.

Bottom left: a hero portrait of an audiovisual equipment installer: an older man with fair skin, wearing a slate-gray work shirt with rolled sleeves and a tool belt. He holds a wall-mount bracket in one hand and a cordless drill in the other. Beside his shoes, a flat-screen display leans against a small step ladder, its screen blank pale cyan, next to a coil of neutral gray cable.

Bottom right: a floating diorama of a tidy desk on a cutaway section of floor, with no people in it. An open laptop sits in the center, joined by single neutral gray cables to an external monitor, a small external storage drive, and a compact power charger plugged into a wall outlet. Each cable runs cleanly from the side of the laptop to its device. Both screens glow blank pale cyan.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_221t7e221t7e221t.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four tiles of
about 942 px, 150 KB of WebP in all, no warnings.

| Tile | Verdict |
|---|---|
| `aqueduct-vault` | Keep. The channel and cargo boats match s03's throughput motif and run straight into the iron-banded vault, with shelves of crates visible through the cut-away wall. |
| `repair-bench` | Keep for Lecture 4, with a caveat: the phone is opened with tools, a screw tray, a lamp, and a boxed battery, but a standing screen and the box's contents show faint line marks that read as text. Fine at slide size; regenerate if it bothers anyone. |
| `av-installer` | Keep. Matches the drawn description: full body, bracket and drill, a display leaning on a step ladder, a coil of cable. |
| `laptop-connections` | Keep. One laptop cabled to a monitor, a drive, and a charger at the wall outlet; connectors are generic, as intended. |
