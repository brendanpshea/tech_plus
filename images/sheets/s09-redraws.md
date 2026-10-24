# Sheet s09: Redraws for an even cast (2×2)

Four tiles in the [Pixel Codex](../style-guide.md) style that redraw earlier ones
with new people, so the slides move toward an even spread of ancestry, gender, and
age (see `images/people.yml` and `python tools/draw_people.py --report`). Before this
sheet, the slides showed 4 Black women, 2 white men, and an ambiguous technician, and
nobody East Asian, Hispanic, Middle Eastern, or Native American.

Which tiles to redraw: the four characters behind that skew. Three of the four Black
women's tiles are redrawn; the earliest, s01's hardware engineer, stays, so the
lectures keep one. The technician is redrawn because its "older person" description
came out a man in one image and a woman in the next, on two slides. Everything except
the person is the original tile's prompt, word for word.

People: drawn with `tools/draw_people.py 4 --adults --recurring --record s09`, seed
749111, and assigned in the order drawn. The technician's description is also the
stock cast's (s10 draws the same person as a sprite).

| Position | Mode | Register | Slide | Shows | Replaces | File |
|---|---|---|---|---|---|---|
| Top left | Literal | Hero | L06 career | Computer support specialist | `s03-bl-support-specialist` | `scenes/s09-tl-support-specialist.webp` |
| Top right | Literal | Diorama | L01 title | A city street corner full of hidden computers | `s06-tl-city-street` | `scenes/s09-tr-city-street.webp` |
| Bottom left | Literal | Hero | L03 career | Broadcast, sound, and video technician | `s07-bl-broadcast-technician` | `scenes/s09-bl-broadcast-technician.webp` |
| Bottom right | Metaphor | Encounter | L05 next, L06 title | A bug climbs out of a printer; the technician responds | `s03-br-printer-bug` | `scenes/s09-br-printer-bug.webp` |

## What to check in the result

- **Each person matches the drawn description**: ancestry, gender, and age should
  read clearly at slide size. If one doesn't, regenerate that tile rather than
  accepting a different person.
- **The poses and props match the tiles they replace,** so the slides keep their
  look: the thumbs-up and laptop, the bus stop and smartphone, the camera on its
  tripod, the flashlight facing the moth.
- **The moth** stays inside its panel, wings included (s03 needed a retry for this).
- **The technician** looks like the same man as s10's sprite.
- **No text,** and nothing crosses a gutter.

When the tiles are in: point the lectures at the new files, and list each file under
its person's `images` in `images/people.yml`.

## Prompt

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.

Top left: a hero portrait of a computer support specialist: a young Middle Eastern woman with light olive skin, wearing a moss-green cardigan over a collared shirt and a headset with a small microphone. She holds an open laptop on one forearm, its screen glowing blank pale cyan, and gives a reassuring thumbs-up with her other hand. A small toolkit sits beside her shoes.

Top right: a floating diorama of a city street corner on a cutaway chunk of sidewalk and road, seen from close enough that each device is easy to pick out: a traffic signal, a bus-stop shelter with a blank glowing information screen, a parking pay station with a card reader, and a car waiting at the light. At the bus stop, an older Hispanic woman with tan skin, in a rust-red coat with a tote bag, looks at a smartphone. Every device that holds a computer shows a small crystal-cyan light.

Bottom left: a hero portrait of a broadcast, sound, and video technician: a young East Asian woman with fair skin, wearing a charcoal work shirt, with over-ear headphones around her neck. She adjusts a professional video camera on a tripod beside her, and at her feet sits a small audio mixing board with plain, unmarked sliders and knobs.

Bottom right: a side-view encounter. On the left, a giant moth monster with slate-and-gold wings folded close to its body and glowing ember-red eyes climbs out of an office printer, trailing crumpled blank paper. On the right, an older Native American man with tan skin, cropped gray hair, a moss-green work polo, a lanyard with a blank badge, and a tool bag over one shoulder raises a flashlight that casts a short, plain beam of moss-green light.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-24, Gemini web app:** `Gemini_Generated_Image_7vyw617vyw617vyw.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four tiles of
about 972 px, 132 KB of WebP in all, no warnings. The lectures now use all four
(Lecture 1's title, Lecture 3's and Lecture 6's careers, Lecture 5's "Coming up next",
and Lecture 6's title), and `images/people.yml` lists them.

| Tile | Verdict |
|---|---|
| `support-specialist` | Keep. Same pose as s03 (laptop on one arm, thumbs up, toolkit); reads as a young Middle Eastern woman. |
| `city-street` | Keep. An older Hispanic woman with gray hair, in the rust-red coat with a tote bag, at the bus stop. The pay station's screen and the car's plate carry tiny marks, too small to read as text at slide size. |
| `broadcast-technician` | Keep. A young East Asian woman at the camera and tripod, with the mixing board at her feet. |
| `printer-bug` | Keep. The moth stays inside its panel this time, wings and all; the technician reads as an older Native American man and matches s10's sprite. A few scribbles on the paper coming out of the printer, as in s03. |
