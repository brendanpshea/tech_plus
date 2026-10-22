# Sheet s04: IoT devices and lanterns (sprite sheet)

Parts for two diagrams that will be assembled in code, plus one redo, in the
[Pixel Codex](../style-guide.md) style. Every description is pasted verbatim from the
stock tables in the style guide.

- **Bytes from lanterns (L02):** `lantern-lit` and `lantern-dark` will be placed in
  rows to show exact bit patterns, so the two must match in shape, size, and angle and
  differ only in light. They are drawn straight from the front so they line up.
- **The smart home network (L01):** six IoT devices to place around the `router`
  sprite from s02, so students can name each device and see that each is networked.
- **The student (redo):** s02 drew her waist-up and cut off at the image edge. This
  tests the strengthened full-body wording in the sprite block.

People: the student is from the stock cast (`tools/draw_people.py`, seed 527192).

| Position | Stock name | First used | File |
|---|---|---|---|
| Top left | `lantern-lit` | L02 | `props/lantern-lit.webp` |
| Top center | `lantern-dark` | L02 | `props/lantern-dark.webp` |
| Top right | `smartwatch` | L01 | `props/smartwatch.webp` |
| Middle left | `thermostat` | L01 | `props/thermostat.webp` |
| Middle center | `video-doorbell` | L01 | `props/video-doorbell.webp` |
| Middle right | `smart-lock` | L01 | `props/smart-lock.webp` |
| Bottom left | `ip-camera` | L01 | `props/ip-camera.webp` |
| Bottom center | `smart-speaker` | L01 | `props/smart-speaker.webp` |
| Bottom right | `student` (redo) | Scenarios throughout | `cast/student.webp` |

## What to check in the result

- **The lanterns match:** same outline, size, and angle; the dark one has no glow at
  all (s01's "unlit" lanterns glowed amber and green). Overlay one on the other to
  check.
- **One product line:** the six devices should look like they belong with s02's
  router, monitor, and laptop: slate steel, cyan lights, blank screens, no logos.
- **Recognizable at icon size:** shrink each to about 120 px. Can students still tell
  the doorbell from the camera, and the thermostat from the speaker?
- **The student:** full body from head to shoes, not touching the image edge, no
  taller than the largest object. Chibi proportions would be a bonus.
- **Clean key:** no pink in any subject, every outline closed.

## Prompt

```text
A single square sprite sheet on a perfectly flat, pure, fully saturated magenta background that fills the entire image, like the transparency key of a classic game sprite sheet. No gutters, borders, frames, or panel lines. Nine separate subjects sit on an invisible 3×3 grid, each centered in its cell with wide empty magenta space around it; no subject touches another subject or the edge of the image. Objects are shown in three-quarter view like game inventory items. Characters are chibi, about two and a half heads tall (a big head on a small body), in three-quarter front view, and no taller than the largest object; the whole figure is visible from the top of the head down to the shoes, with magenta space below the feet. Every subject has a crisp one-pixel near-black plum outline all the way around, with no cast shadow, no ground, and any glow kept inside the outline. No pink or magenta anywhere in any subject. All nine subjects share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.

Top left: a small brass lantern glowing bright crystal cyan. Unlike the other objects, it is shown straight from the front, upright, with a small ring on top for hanging.

Top center: the same lantern as top left, identical in shape, size, and angle, straight from the front with the same ring on top, but dark: a small brass lantern, unlit, with black glass and no light inside.

Top right: a smartwatch with a square face glowing blank pale cyan and a charcoal band.

Middle left: a round smart thermostat on a small wall plate, its face glowing blank pale cyan.

Middle center: a slim video doorbell with a round camera lens above a single glowing crystal-cyan button.

Middle right: a smart door lock: a slate-steel keypad of plain, unmarked buttons above a lever handle.

Bottom left: a small security camera on a wall bracket, with a round lens and a tiny crystal-cyan light.

Bottom center: a short cylindrical smart speaker with fabric sides and a thin ring of crystal-cyan light on top.

Bottom right: a young woman with very dark brown skin, short hair, round glasses, a mustard-yellow hoodie with the hood down, and a backpack over one shoulder.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-22, Gemini web app:** `Gemini_Generated_Image_iyousjiyousjiyou.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: 62 KB of WebP
for all nine tiles, no warnings.

| Tile | Verdict |
|---|---|
| `lantern-lit`, `lantern-dark` | Keep. Same shape and size within 2%, so they swap cleanly in a row (tested by assembling 01000001). The dark one has no glow, though both keep a small cyan gem at the base. Gemini drew a soft glow outside the lit lantern's outline; the pipeline removes the pink halo it leaves. |
| `smartwatch`, `thermostat`, `video-doorbell`, `smart-lock`, `ip-camera`, `smart-speaker` | Keep. They match s02's product line, read clearly at icon size, and carry no text. The doorbell has a stray cable hanging below it. |
| `student` | Keep. Full body from head to shoes, about 3.5 heads tall (closer to chibi than any earlier figure), clear of the image edge. Replaces the s02 tile, which is now marked `-`. |

The background came out hot pink, (238, 38, 181), rather than magenta. Keying by hue
cut holes in the student's red-brown trousers, so the pipeline now matches the key
by color balance instead.
