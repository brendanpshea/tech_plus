# Sheet s10: The recast stock cast (sprite sheet, 2×2)

Four recurring characters as sprites, in the [Pixel Codex](../style-guide.md) style,
to paste into scenes and diagrams: the Steward (the operating-system metaphor from
Lecture 7 on) and three of the stock cast. All four were redrawn on 2026-10-24 for an
even spread (see `images/people.yml`); none had an image before, except the
technician, whom s09 redraws in the printer-bug scene. Every description is pasted
verbatim from the style guide.

People: the Steward, owner, and office worker were drawn with
`tools/draw_people.py 3 --adults --recurring --record cast`, seed 74705; the technician
is s09's (seed 749111). All four were drawn with `--recurring`, so each has a stated
gender and should look the same every time.

| Position | Stock name | First used | File |
|---|---|---|---|
| Top left | `steward` | L07 (operating systems) | `cast/steward.webp` |
| Top right | `owner` | Scenarios throughout | `cast/owner.webp` |
| Bottom left | `office-worker` | Scenarios throughout | `cast/office-worker.webp` |
| Bottom right | `technician` | L05, L06, and scenarios | `cast/technician.webp` |

## What to check in the result

- **Each person matches the drawn description**: ancestry, gender, and age read
  clearly at sprite size.
- **Full body**, head to shoes, with magenta below the feet (the student needed a redo
  for this on s04).
- **The technician** matches s09's printer-bug tile.
- **The Steward** reads as a steward, not a king or a wizard: keys on his belt, plain
  tunic, one hand raised to direct.
- **Clean key:** no pink in any subject, every outline closed. (s04's background came
  out hot pink; the pipeline handles that.)

When the sprites are in: list each file under its person's `images` in
`images/people.yml`.

## Prompt

```text
A single square sprite sheet on a perfectly flat, pure, fully saturated magenta background that fills the entire image, like the transparency key of a classic game sprite sheet. No gutters, borders, frames, or panel lines. Four separate subjects sit on an invisible 2×2 grid, each centered in its cell with wide empty magenta space around it; no subject touches another subject or the edge of the image. Characters are chibi, about two and a half heads tall (a big head on a small body), in three-quarter front view; the whole figure is visible from the top of the head down to the shoes, with magenta space below the feet. Every subject has a crisp one-pixel near-black plum outline all the way around, with no cast shadow, no ground, and any glow kept inside the outline. No pink or magenta anywhere in any subject. All four subjects share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. The image contains no text of any kind.

Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.

Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.

Top left: the castle's steward, a young Southeast Asian man with light tan skin, in a plain royal-violet tunic over a parchment-cream shirt, with a ring of brass keys on his belt, one hand raised as if directing workers.

Top right: a middle-aged Pacific Islander man with medium brown skin, a short salt-and-pepper beard, rolled-up blue shirt sleeves, and a flour-dusted baker's apron.

Bottom left: a middle-aged South Asian woman with light brown skin, hair in a low bun, a burnt-orange blazer, and a coffee mug in one hand.

Bottom right: an older Native American man with tan skin, cropped gray hair, a moss-green work polo, a lanyard with a blank badge, and a tool bag over one shoulder.

Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

## Results

**2026-10-24, Gemini web app:** `Gemini_Generated_Image_pj6ebhpj6ebhpj6e.jpeg`
(2048×2048 JPEG, not tracked). Processed with `tools/process_sheet.py`: four sprites,
83 KB of WebP in all, no warnings; the magenta keyed out cleanly.

| Tile | Verdict |
|---|---|
| `steward` | Keep. A young man in a plain violet tunic over a cream shirt, one hand raised to direct; he holds the brass keys at his belt rather than wearing them. |
| `owner` | Keep. Salt-and-pepper beard, rolled blue sleeves, baker's apron (only lightly floured). |
| `office-worker` | **Retry before first use.** The blazer, bun, and mug are right, but light skin and light-brown hair read as white rather than South Asian. Recorded in `images/people.yml` as "unclear" until redone. |
| `technician` | Keep. Matches s09's printer-bug technician: gray hair, green polo, lanyard, tool bag. |
