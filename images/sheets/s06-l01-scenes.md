# Sheet s06: Lecture 1 scenes (2×2)

Four literal scenes for Lecture 1 in the [Pixel Codex](../style-guide.md) style. In
every scene, a small cyan light marks each device that holds a computer, so students
can count the hidden computers.

People: the commuter's age, skin tone, and gender come from `tools/draw_people.py`,
seed 425548. The other scenes have no people.

| Position | Mode | Register | Slide | Shows | File |
|---|---|---|---|---|---|
| Top left | Literal | Diorama | L01 title | A city street corner full of hidden computers | `scenes/s06-tl-city-street.webp` |
| Top right | Literal | Diorama | L01 slide 26 | A car in cutaway: computer modules linked in one network | `scenes/s06-tr-car-network.webp` |
| Bottom left | Literal | Diorama | L01 slide 27 | A hospital bedside: medical devices and a wearable sensor | `scenes/s06-bl-medical-devices.webp` |
| Bottom right | Literal | Diorama | L01 slide 28 | A home gym and media corner: treadmill, streaming stick, camera | `scenes/s06-br-gym-media.webp` |

## What to check in the result

- **Countable computers:** each device carries a cyan light, and nothing else does.
- **The car's network** reads as many small modules joined by lines, not one box.
- **No text:** the bus-stop screen, the patient monitor, the treadmill console, and
  the TV must be blank.
- **No people** except the commuter; she is visible from head to shoes.
- **Gutters:** nothing crosses them.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a floating diorama of a city street corner on a cutaway chunk of sidewalk and road, seen from close enough that each device is easy to pick out: a traffic signal, a bus-stop shelter with a blank glowing information screen, a parking pay station with a card reader, and a car waiting at the light. At the bus stop, a middle-aged woman with very dark brown skin, in a rust-red coat with a tote bag, looks at a smartphone. Every device that holds a computer shows a small crystal-cyan light.

Top right: a floating diorama of a modern car shown in cutaway on a short stretch of road, seen from the side and slightly above. Small slate-steel computer modules sit behind the dashboard, under the hood, inside each door, and near the wheels, each with a tiny crystal-cyan light, and thin crystal-cyan lines link every module into one network. The dashboard screen glows blank pale cyan.

Bottom left: a floating diorama of a hospital bedside on a cutaway section of floor, with no people in it: an empty bed with a folded blanket, a patient monitor on a rolling stand with a blank glowing screen, an infusion pump on a pole with a single crystal-cyan light, and, on the side table, a small round wearable glucose sensor beside a smartphone with a blank glowing screen.

Bottom right: a floating diorama of a home gym and media corner on a cutaway section of floor: a treadmill whose console has a blank glowing screen, a television on the wall glowing blank pale cyan with a small streaming stick plugged into its side, and a small security camera high in one corner. Each device shows a small crystal-cyan status light.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_9opycu9opycu9opy.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four tiles of
about 955 px, 150 KB of WebP in all, no warnings.

| Tile | Verdict |
|---|---|
| `city-street` | Keep. Bus-stop screen, pay station, and car each show a cyan light; the commuter matches her drawn description and is full-body. The traffic signal shows its colored lamps but no cyan light, so a strict count of "lit" computers misses it (a nice discussion point: it holds a controller too). |
| `car-network` | Keep. Not a true cutaway: the modules sit on the body rather than inside it, but the linked network of small computers reads clearly. |
| `medical-devices` | Keep. Empty bed, monitor, infusion pump, and the sensor beside a phone; no people. |
| `gym-media` | Keep. Treadmill console, TV with a streaming stick, and a security camera, each with a cyan light. |

**2026-10-24:** `city-street` redrawn on [s09](s09-redraws.md) with new people, for an even cast across the course; the lectures now use the s09 files. The files from this sheet stay on disk, unused.
