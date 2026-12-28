# Pixel Codex: style guide for generated images

What if the pixel artists of a late-1990s console RPG had been hired to illustrate
tech documentation? Every generated image in the course shares that look: rich color,
crisp sprites, hand-placed shading, and **no text, ever**.

**The style is constant; the fantasy is optional.** Most images show real things (a
router, a technician, a 1940s computer room) drawn in this style. Some use a metaphor
(RAM as a workbench, malware as a slime) when that makes an invisible idea visible.
Ordinary things we draw again and again (a desktop tower, a laptop, a padlock) come
from a **stock library**: each is generated once as a cut-out sprite and reused.

This guide is the shared vocabulary for every generated image. Prompts are assembled
from the fixed blocks below plus one short description per subject, so images made
months apart still look like they belong to the same game.

## When to generate, and when not to

Generated images are for **illustration and atmosphere**: bell ringers, concept
illustrations, section dividers, career portraits, history scenes, and reusable
sprites for slides and diagrams.

Use something else when precision matters:

- **Things students must recognize exactly** (specific ports, connectors, UI):
  photos (e.g. Wikimedia Commons) or code-drawn SVG. Generators garble the details.
- **Anything with numbers, labels, or structure** (binary tables, flowcharts, network
  diagrams, schemas, scale comparisons): matplotlib, graphviz, or SVG, in the same
  palette. Diagrams can use stock sprites as their icons; `diagrams/codex.py` has
  the palette, sprite loading, labels, and link styles, and each diagram is a short
  script beside it that writes to `images/diagrams/`. Size diagram text for the
  slide, not the canvas: a wide strip is often shown at half its width or less
  (Quarto shrinks a lone image to the space the bullets leave), so labels need to be
  about 40–70 px on a 1,200–1,600 px canvas, with little empty margin.
- **Real people, historical or living: never generated.** History images show the
  machines, objects, and places. For the people themselves, use archival photos
  (e.g. public-domain images on Wikimedia Commons) and record the source and license.

## Literal or metaphor?

Each subject is one or the other. **Default to literal.**

**Literal** shows the real thing in the pixel style: devices, cables, rooms, people
at work, historical scenes. Use it whenever the subject can be seen in real life and
students should connect the image to the world they will work in. Careers and history
are always literal, and history scenes contain no people.

**Metaphor** shows a concept as something else, in an RPG world. Use it when:

- the idea is **invisible** (packets, encryption, volatility, virtualization,
  permissions);
- a **comparison** is the point (RAM vs. storage, compiled vs. interpreted, IaaS vs.
  SaaS); or
- the image is meant as a **memorable hook** (phishing as a hook baited with a gem).

Test every metaphor: does it make the idea clearer, or just more decorated? If it's
decoration, go literal.

Literal images can still borrow the game's flourishes: palette meanings, glows, the
inventory-item presentation. A real router radiating amber, cyan, and violet rings for
its three Wi-Fi bands is literal, but it plays by the same visual rules as the
metaphors. That is what lets both kinds share a sheet.

## Two kinds of sheet

Every prompt asks for a sheet of subjects, cut apart afterward: a 3×3 sheet of nine
or a 2×2 sheet of four. Use 2×2 for detailed scenes and portraits. Its tiles are
about 940 px instead of 640, and in testing the model followed instructions much
better at that size (full-body figures, nothing crossing gutters, proportions as
asked). Use 3×3 for simple subjects and for all sprite sheets. The sheet kind decides
the background.

| | Scene sheet | Sprite sheet |
|---|---|---|
| For | Illustrations that stand alone: dioramas, portraits, history, encounters | Reusable cut-outs: stock props, stock cast, diagram icons |
| Background | Flat midnight indigo in each panel, parchment-cream gutters | Flat magenta everywhere, no gutters |
| Shadows | Small soft shadow under each subject | None; slides and diagrams add their own |
| After cutting | Used as-is, a dark "card" | Magenta keyed out to transparency |

Magenta is the classic sprite-sheet transparency key. It only works if no subject
contains pink or magenta and every subject has a hard outline, so the sprite block
insists on both.

## Registers

Every subject uses one of four framings. Relic, Diorama, and Hero work in either mode;
Encounter is metaphor only. On sprite sheets, subjects are Relics and Heroes without
the shadow. These are our names; in prompts they appear as plain descriptions.

| Register | Use for | Framing |
|---|---|---|
| **Relic** | An object or a small set of objects | Shown like a game inventory item: three-quarter view, floating above a small soft shadow |
| **Diorama** | A place, scene, or process | A small isometric scene on a floating square base: a chunk of earth outdoors, a cutaway section of floor indoors |
| **Hero** | People: careers, users, the stock cast, the guide | One chibi character about 2.5 heads tall, full body, three-quarter front view |
| **Encounter** | Threats, bugs, failures, and defenses (metaphor) | Side-view battle staging: creature on the left, defender on the right, narrow strip of ground |

## Palette

Colors carry meaning in both modes, and the same meanings hold in code-drawn diagrams
and the slide theme. Prompts use the names; the hex values are for matplotlib,
graphviz, and CSS.

| Name | Hex | Means |
|---|---|---|
| Midnight indigo | `#2D2C42` | Scene background, deep shadows. This is what Gemini renders for the name; slides and diagrams use it so tiles blend in |
| Parchment cream | `#F1E4C3` | Sheet gutters, paper, light surfaces |
| Hearth gold | `#F2B544` | Power, value, keys, things that matter |
| Crystal cyan | `#4CD3E6` | Data, signals, information in motion |
| Moss green | `#6BBF59` | Working, healthy, verified, help |
| Ember red | `#E2533F` | Danger, threats, errors |
| Royal violet | `#8E63E8` | The virtual: cloud, virtualization, AI, magic |
| Slate steel | `#7A8AA3` | Metal, devices, hardware |
| Oak brown | `#8B5A3C` | Wood and structure |
| Plum ink | `#120E1F` | Outlines |
| Key magenta | `#FF00FF` | Sprite-sheet background only; never in a subject |

Never let red vs. green carry meaning by color alone; pair it with shape or motif (a
cracked seal vs. an intact one, a monster vs. a healer).

## Fixed prompt blocks

Paste these verbatim. Only the subject descriptions change from sheet to sheet.

**Scene sheet** (opens a scene-sheet prompt)

```text
A single square image laid out as a 3×3 grid of nine equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All nine panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.
```

**Scene sheet, 2×2** (opens a 2×2 scene-sheet prompt)

```text
A single square image laid out as a 2×2 grid of four equal square panels, separated by thin, perfectly straight gutters of flat parchment-cream color. Every panel has the same flat midnight-indigo background. All four panels share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. Each panel shows a single subject, centered, filling about two-thirds of the panel with clear empty margin on every side. Everything in a panel, including wings, light beams, and effects, stays inside that panel; nothing crosses a gutter. The image contains no text of any kind.
```

**Sprite sheet** (opens a sprite-sheet prompt)

```text
A single square sprite sheet on a perfectly flat, pure, fully saturated magenta background that fills the entire image, like the transparency key of a classic game sprite sheet. No gutters, borders, frames, or panel lines. Nine separate subjects sit on an invisible 3×3 grid, each centered in its cell with wide empty magenta space around it; no subject touches another subject or the edge of the image. Objects are shown in three-quarter view like game inventory items. Characters are chibi, about two and a half heads tall (a big head on a small body), in three-quarter front view, and no taller than the largest object; the whole figure is visible from the top of the head down to the shoes, with magenta space below the feet. Every subject has a crisp one-pixel near-black plum outline all the way around, with no cast shadow, no ground, and any glow kept inside the outline. No pink or magenta anywhere in any subject. All nine subjects share one art style, palette, pixel size, outline weight, and light direction, as if drawn by the same artist for the same game. The image contains no text of any kind.
```

**Style**

```text
Art style: 2D pixel art in the manner of a late-1990s 32-bit console RPG. Hand-placed pixels in crisp, visible clusters; clean one-pixel outlines in near-black plum; chunky, readable silhouettes. Each material is shaded with three or four tones on hue-shifted ramps, warm in the highlights and cool in the shadows, lit from the upper left. Rich, saturated jewel tones. Glowing things glow with solid, stepped halos of pixels, never soft blur. Flat color areas, minimal dithering, no gradients, no texture noise. Modern technology and people are drawn as they really look, in this same style.
```

**Palette**

```text
Palette: hearth gold for power and value, crystal cyan for data and signals, moss green for things that work, ember red for danger, royal violet for the virtual and magical, slate-steel gray for metal and devices, oak brown for wood, parchment cream for paper and light surfaces, midnight indigo for deep shadows, near-black plum for outlines.
```

**Devices** (include whenever a modern device appears)

```text
Devices: every device is unbranded and shares one industrial design: slate-steel and charcoal bodies with softly rounded corners, small crystal-cyan status lights, screens that glow a blank pale cyan, and neutral gray cables. No logos, brand marks, or labels on any device.
```

**Framings** (scene sheets only; defines the registers for the model)

```text
Panel framings: an inventory relic is one object or a small set of objects shown like a game inventory item, in three-quarter view, floating above a small soft shadow. A floating diorama is a small isometric scene on a floating square base, seen from a three-quarter top-down angle: a chunk of earth for outdoor scenes, a cutaway section of floor for indoor ones. A hero portrait is one chibi character about two and a half heads tall (a big head on a small body), in three-quarter front view, with the whole figure visible from the top of the head down to the shoes, standing above a small round shadow. A side-view encounter is battle staging on a narrow strip of ground, with a creature on the left facing a defender on the right.
```

**No text** (closes every prompt)

```text
Absolutely no text anywhere: no letters, numbers, words, labels, captions, titles, logos, watermarks, signatures, runes, glyphs, or marks that resemble writing. No user-interface elements, menus, health bars, or speech bubbles. Screens, mirrors, books, scrolls, signs, banners, and buttons are blank or show only simple blocks of color. Pages and paper are completely empty, with no lines, scribbles, or squiggles. No photorealism, 3D rendering, smooth vector art, painterly brushwork, blur, depth of field, lens flare, film grain, or noise.
```

Assembly order:

- **Scene sheet:** Scene sheet (or Scene sheet, 2×2) → Style → Palette → Devices
  (if any) → Framings → nine (or four) panels → No text.
- **Sprite sheet:** Sprite sheet → Style → Palette → Devices (if any) → nine
  subjects → No text.

## Writing subjects

- **Locate by position, not number:** "Top left:", "Middle center:", "Bottom right:".
  Numbered subjects invite the model to print the numbers.
- **Describe what is visible; never name the concept.** Words in a prompt leak into
  images as text. Write "a row of eight lanterns, some lit," not "a byte."
- **Stock props and stock cast are pasted verbatim** from the tables below.
- **On scene sheets, name the register in the sentence:** "Top left: a floating
  diorama of…"
- **Make the mode obvious.** Literal subjects name real objects and modern settings
  ("a home router," "a modern electronics lab"); metaphor subjects name the RPG
  objects. Keep fantasy objects out of literal subjects.
- **One subject per position, 25–45 words**, concrete nouns, palette color names.
- **Make what students must see big.** If the point is to pick things out (the
  devices in a smart home), show at most five, each large and well apart, from a
  close camera. A charming scene full of tiny details fails at slide size.
- **Exact counts, orders, and states belong in code.** Image models can't be trusted
  to light exactly the third and eighth lanterns or to draw precisely four devices.
  When the teaching point depends on that, generate the parts as sprites and
  assemble them in code.
- **Disarm text magnets.** Screens, books, keyboards, controllers, signs, and banners
  all attract lettering. Say "blank glowing screen," "plain colored buttons,"
  "blank pages."
- **Avoid paper where you can.** Models fake writing on paper even when told the
  pages are empty. Small, illegible scribbles are tolerable; a page as the main
  subject is not.
- **Draw people's demographics with the tool; don't hand-pick them.** The course aims
  for an even spread of ancestry, gender, and age across everything the slides show.
  Run `python tools/draw_people.py <count> --record <sheet>` (add `--adults` for working
  roles, `--recurring` for a character who will appear again). Use each line it prints
  in the description, in the order drawn, and record the seed in the sheet file. Each
  draw takes whichever groups the slides show least so far, counted in appearances: a
  character on three slides counts three times. Once an image exists, add its file to
  that person's `images` list in `images/people.yml`; `--report` shows the running
  tally. Then add the role's clothing and tools by hand. Avoid tech stereotypes (no hoodie-in-the-dark
  hackers), and rotate who is the expert and who makes the mistake.
- **That includes every metaphor figure.** A role noun on its own ("a conjurer," "a
  blacksmith," "a guard") makes most models draw a man, usually light-skinned. Always
  follow the role with a drawn description: "a blacksmith, an older Hispanic woman with tan
  skin, mending a gap in armor." For a group, draw one person for each clearly
  visible figure (up to about three), and describe anyone beyond that as a crowd of
  mixed ages, skin tones, and genders.
- **No real people.** Never name or describe a real person, historical or living.
- **Describe the look, don't name franchises.** Naming specific games pulls in their
  characters, logos, and UI, and drifts toward imitation.

## Stock props

Ordinary things the course draws over and over. Generate each once on a sprite sheet,
key it, and reuse the file everywhere: slides, scene compositions, and diagram icons.
When a prop is the focus of a scene, paste its description so it still matches; in
the background, a short mention is enough. File names are `props/<name>.webp`.

### Computers and devices

| Name | Description (paste verbatim) |
|---|---|
| `desktop-tower` | a desktop computer tower standing upright, with a round power button and a small crystal-cyan status light on its front panel and vent slots along its side |
| `monitor` | a flat widescreen monitor on a slim stand, its screen glowing blank pale cyan |
| `laptop` | an open laptop seen at a slight angle, its screen glowing blank pale cyan above a keyboard of plain, unmarked keys |
| `smartphone` | a smartphone standing upright, its screen glowing blank pale cyan inside a thin bezel |
| `tablet` | a tablet propped on its long edge, its screen glowing blank pale cyan |
| `e-reader` | an e-reader with a matte, blank pale-gray screen that does not glow, in a slim charcoal frame |
| `smartwatch` | a smartwatch with a square face glowing blank pale cyan and a charcoal band |
| `game-console` | a compact home game console standing on end beside a controller with plain colored buttons |
| `smart-speaker` | a short cylindrical smart speaker with fabric sides and a thin ring of crystal-cyan light on top |
| `thermostat` | a round smart thermostat on a small wall plate, its face glowing blank pale cyan |
| `video-doorbell` | a slim video doorbell with a round camera lens above a single glowing crystal-cyan button |
| `smart-lock` | a smart door lock: a slate-steel keypad of plain, unmarked buttons above a lever handle |
| `ip-camera` | a small security camera on a wall bracket, with a round lens and a tiny crystal-cyan light |
| `server-rack` | a tall server rack with its mesh door open, showing stacked flat servers with rows of small crystal-cyan and moss-green lights |

### Peripherals

| Name | Description (paste verbatim) |
|---|---|
| `keyboard` | a computer keyboard with plain, unmarked keys |
| `mouse` | a computer mouse with a short curled cable |
| `printer` | an office printer with a sheet of blank paper in its output tray |
| `webcam` | a small webcam with a round lens, perched on a little clip |
| `headset` | an over-ear headset with a boom microphone |
| `external-drive` | a small rectangular external hard drive with a short cable |
| `flash-drive` | a USB flash drive with its cap off |
| `ups` | an uninterruptible power supply: a squat battery box with a single status light on its front |

### Components

| Name | Description (paste verbatim) |
|---|---|
| `motherboard` | a motherboard seen from above: a green circuit board with a square processor socket, four memory slots, and two long expansion slots |
| `cpu` | a square processor chip with a plain slate-steel lid and gold contact pads showing at its edges |
| `ram` | a long, thin memory stick with a row of black chips and gold contacts along its bottom edge |
| `gpu` | a graphics card with two round fans in a slate-steel shroud |
| `ssd` | a slim solid-state drive in a plain slate-steel case |
| `hdd` | a hard disk drive with its cover removed, showing a silver platter and the read arm resting across it |

### Networking

| Name | Description (paste verbatim) |
|---|---|
| `router` | a home wireless router with three short antennas and a row of small crystal-cyan lights |
| `modem` | a cable modem standing upright with a column of small status lights |
| `switch` | a flat network switch with a row of ports, each with a tiny moss-green light above it |
| `access-point` | a round wireless access point: a white disc with a single small crystal-cyan light |
| `cell-tower` | a tall lattice cell tower with panel antennas near the top |
| `satellite-dish` | a satellite dish on a short mount, angled toward the sky |

### Diagram icons

Simple symbolic objects for code-drawn diagrams, so diagrams and illustrations share
one look.

| Name | Description (paste verbatim) |
|---|---|
| `padlock` | a closed brass padlock |
| `padlock-open` | an open brass padlock with its shackle raised |
| `key` | a hearth-gold key with a round bow |
| `shield` | a slate-steel shield with a moss-green center |
| `folder` | a parchment-colored file folder |
| `document` | a sheet of parchment-colored paper with gray bars in place of lines of text |
| `envelope` | a sealed parchment-colored envelope |
| `gear` | a slate-steel gear |
| `magnifier` | a magnifying glass with a brass rim |
| `cloud` | a puffy white cloud with royal-violet shading |
| `database` | a database cylinder: a stack of three slate-steel discs with crystal-cyan seams |
| `globe` | a globe with crystal-cyan oceans and moss-green land |
| `warning` | a plain ember-red triangle with a thick border, empty inside |
| `person` | a plain slate-steel head-and-shoulders silhouette |
| `lantern-lit` | a small brass lantern glowing bright crystal cyan |
| `lantern-dark` | a small brass lantern, unlit, with black glass and no light inside |

## Stock cast

A small recurring cast for scenarios: the user with the broken printer, the target of
the phishing email, the person setting up the office Wi-Fi. Generate each as a sprite
and paste the description when they appear in a scene. Each was drawn with
`tools/draw_people.py` and is listed in `images/people.yml`; roles, clothes, and props
were added by hand. The student was drawn before the tool balanced ancestry (seed
527192). The owner and office worker, never generated in their first form, were
redrawn on 2026-10-24 with `--recurring` (seed 74705), and so was the technician (seed
749111), whose "older person" description had come out a man in one image and a woman
in the next. Sheets s09 and s10 draw them. Every
time a cast member's image goes on a slide, it counts toward the balance, so use the
cast where a scenario needs a familiar face, not by default. File names are
`cast/<name>.webp`.

| Name | Description (paste verbatim) |
|---|---|
| `student` | a young woman with very dark brown skin, short hair, round glasses, a mustard-yellow hoodie with the hood down, and a backpack over one shoulder |
| `owner` | a middle-aged Pacific Islander man with medium brown skin, a short salt-and-pepper beard, rolled-up blue shirt sleeves, and a flour-dusted baker's apron |
| `technician` | an older Native American man with tan skin, cropped gray hair, a moss-green work polo, a lanyard with a blank badge, and a tool bag over one shoulder |
| `steward` | the castle's steward, a young Southeast Asian man with light tan skin, in a plain royal-violet tunic over a parchment-cream shirt, with a ring of brass keys on his belt, one hand raised as if directing workers |
| `office-worker` | a middle-aged South Asian woman with light brown skin, hair in a low bun, a burnt-orange blazer, and a coffee mug in one hand |

## Metaphor lexicon

When a concept is drawn as a metaphor, use the motif listed here, and reuse it every
time, so students learn the visual language. Concepts that aren't listed are drawn
literally. Where a metaphor bends the truth, the note says how; that bend often makes
a good discussion question.

Many motifs include people (a courier, a scribe, a conjurer). Draw their demographics
with `tools/draw_people.py` each time, like any other person. The one recurring
figure, the Steward, keeps the same description: first drawn with seed 963178, it was
redrawn on 2026-10-24 (seed 74705, with `--recurring`) before any image of it existed.

### Foundations and hardware

| Concept | Motif | Note |
|---|---|---|
| Computer (IPOS) | **The Engine**: ore pours into a hopper, a glowing core turns gears, a mirror shines, a chest sits beneath | Input, processing, output, storage: the model behind every device |
| Bit / byte | A lantern, lit or dark / a row of eight lanterns on a beam | Assemble bytes in code from the `lantern-lit` and `lantern-dark` sprites, so the pattern is exact. The guide character is a lit bit |
| Throughput | Aqueduct channels of different widths, cargo boats on the water | Width is bandwidth |
| RAM vs. storage | A workbench swept clean each night / an iron-banded vault | Volatility vs. persistence |
| GPU | A crew of tiny identical golems, each painting one tile of a mosaic | Parallelism |
| Booting | The castle waking: a first spark at the foundation stone, then lights coming on room by room | Firmware starts everything else |

Storage units (KB to PB) are a scale comparison, so they belong in a code-drawn
log-scale chart, not a generated image.

### Software

| Concept | Motif | Note |
|---|---|---|
| Operating system | **The Steward**: a young Southeast Asian man with light tan skin, keys on his belt, directing the castle's workers | |
| Process / service | Workers busy in the great hall / night guards working while the castle sleeps | |
| Driver | An interpreter standing between the Steward and a foreign visitor | No speech bubbles; show it by stance |
| Permissions | A key ring; each key opens only certain doors | |
| Software license | A charter with a wax seal, pages blank | |
| Piracy | Pirates hauling away crates | |

### Networks and the cloud

| Concept | Motif | Note |
|---|---|---|
| Network / packet | Roads between towns / a courier bird carrying a sealed parcel | |
| IP address | Each house flies a banner of its own color | Color stands in for the number |
| MAC address | A maker's mark stamped into a device at the forge | Assigned at manufacture |
| Port | One building with many doors of different colors | |
| Router / switch | A crossroads waystone where couriers choose a road / the town's sorting hall, delivering inside the walls | |
| Modem | A river ferry moving cargo between road and river | Converts one kind of signal to another |
| Firewall | A gatehouse with a portcullis and guards inspecting parcels | |
| LAN / WAN | A walled town / the kingdom's highways | |
| Client/server / peer-to-peer | Tavern patrons and the kitchen / an open market where everyone trades directly | |
| Certificate | A wax seal on a courier's letter: intact gold (valid), cracked red (invalid) | |
| Cookies | A trail of crumbs behind a traveler | |
| Cloud | Floating sky islands with castles | |
| IaaS / PaaS / SaaS | Renting land / renting a furnished workshop / eating at the tavern | |
| Virtualization | Ships in bottles on a shelf: whole worlds under glass, one shelf holding them all | The shelf is the hypervisor |

### Software development

| Concept | Motif | Note |
|---|---|---|
| Program | A spell recipe card, its lines shown as colored bars | |
| Compiled vs. interpreted | A scribe handing over a fully translated book / an interpreter at a reader's side | |
| Variable / constant | A jar with a colored lid / a jar sealed with wax | |
| Data types | char: one bead; string: beads on a thread; integer: whole stones; float: liquid in a measuring vial; boolean: a two-way lever | |
| Array | A row of identical jars on one shelf | |
| Function | A mill: grain in, flour out, every time | |
| Object | A golem: its features are properties, its actions are methods | |
| Branching / loop | A fork in the path / a waterwheel | |
| Bug | A bug creature, for Encounters | The 1947 moth itself is literal history |

### Data, databases, and AI

| Concept | Motif | Note |
|---|---|---|
| Data → information | Raw ore → cut gems | |
| Big data | A vast mine | |
| Analytics / correlation | An astronomer joining stars into constellations | Correlation isn't causation; constellations aren't real either |
| Database | The grand library | The `database` icon is the literal shorthand |
| Table, row, column | A shelf of cubbies in rows and columns | |
| Primary / foreign key | A uniquely shaped tag on each cubby / a ribbon linking cubbies on different shelves | |
| Key/value / document database | A coat-check wall of lockers / a rack of scroll cases, each holding a complete scroll | |
| Flat file | One very long scroll | |
| Backup / restore | **The save crystal**; restoring is returning to it | |
| AI assistant / chatbot | A familiar spirit (an owl) / a mirror with glowing ripples | Chat screens are text magnets |
| Generative AI | A conjurer spinning new objects out of light | |
| Prediction | An oracle's crystal ball showing a faint path | |

### Security

| Concept | Motif | Note |
|---|---|---|
| CIA triad | A sealed letter, an unbroken seal, an open gate with its lantern lit | |
| Authentication / multifactor | A gate guard checking a traveler's emblem / a door with both a key lock and a seal press | |
| Single sign-on | A guild medallion that opens many doors | |
| Least privilege | A key ring holding only the keys you need | |
| Accounting / logs | The gatekeeper's ledger, pages blank, ribbon bookmarks | |
| Non-repudiation | A signet ring pressing its unique seal | |
| Password / reuse | A key / one key that opens every door in town | |
| Password manager | The keymaster's locked key cabinet | |
| Phishing | A fishing hook baited with a shiny gem | |
| Malicious content | **The mimic**: a treasure chest with teeth | |
| Malware | Slimes and creeping vines; trojan: the wooden horse; worm: a burrowing sand worm | |
| Ransomware | A dragon coiled around chained, locked chests | |
| Anti-malware / patching | A cleric's shimmering barrier / a blacksmith mending a gap in armor | |
| Plain vs. cipher text | A clear glass bottle / a sealed dark iron flask | |
| At rest / in transit | A locked vault / a courier carrying an iron strongbox | |
| VPN | A covered tunnel beneath the public road | |
| Privacy / PII | A hooded cloak / a personal heraldic crest | |

## Careers: show the real job

Career spotlight portraits are **literal** Hero subjects: a person doing the real job
in modern work clothes, with its real tools (a lab bench, a server aisle, a help-desk
headset). Draw each person's ancestry, gender, and age with
`tools/draw_people.py 1 --adults --record <sheet>`. Take the job details from the career's source
description, so the picture matches what students read about the job.

Optionally, careers also have RPG job classes, for an occasional title card or a
roster slide. Use them as a playful aside, never in place of the real picture.

| Lecture | Career | Job class |
|---|---|---|
| L02 | Digital forensics analyst | Tracker |
| L03 | Broadcast, sound, and video technician | Bard |
| L04 | Computer hardware engineer | Artificer |
| L05 | AV equipment installer | Rigger |
| L06 | Computer support specialist | Healer |
| L07 | Software developer | Archmage |
| L08 | Network and computer systems administrator | Castellan |
| L09 | Computer systems analyst | Tactician |
| L10 | Computer network architect | Cartographer |
| L11 | Telecom equipment installer | Lineworker |
| L12 | Web developer and digital designer | Illusionist |
| L13 | Computer network support specialist | Ranger |
| L14 | Cloud roles | Airship engineer |
| L15 | Computer and information research scientist | Alchemist |
| L16 | Computer programmer | Spellwright |
| L17 | Video game designer | Dungeon architect |
| L18 | Software QA analyst and tester | Hunter |
| L19 | Data scientist | Stargazer |
| L20 | Database administrator | Librarian |
| L21 | Database architect | Archive builder |
| L22 | Compliance officer | Magistrate |
| L23 | Information security analyst | Sentinel |
| L24 | Penetration tester | Rogue (licensed) |
| L25 | Information security engineer | Warden |

## The guide (optional)

One recurring character can appear across the course: at openings, at transitions,
and in the binary lecture. Use it sparingly. Paste this description whenever it
appears, so it stays consistent:

```text
a small floating lantern spirit: a round body of glowing crystal-cyan glass inside a brass cage with a little ring handle on top, two dark dot eyes, a tiny smile, and stubby brass arms
```

The guide is a lit bit. When it is "off," its glass is dark slate and its eyes are
closed.

## Sheet files

Each sheet gets a file in `images/sheets/` that records the prompt, what each
subject is for, and the file name each tile will get. That file is also our record of
where each image came from.

These blocks are written for models that follow long prompts closely (GPT Image,
Gemini). Midjourney needs a condensed version. Ask for the largest square size
available: at 2048 px each tile is about 640 px, plenty for a spot illustration.
Save PNG when the tool allows; Gemini's web app saves JPEG, which the pipeline
handles. Full-slide backgrounds should be generated singly instead.

Raw generator output stays out of the repository (`gemini-web/` is ignored); the
processed tiles are what we keep. After processing, add a **Results** section to the
sheet file: the tool, date, and raw file name, and a verdict for each tile. Tiles that
need another try can ride along on the next sheet with new subjects, rather than
regenerating a whole sheet.

## Processing a sheet

```text
python tools/process_sheet.py images/sheets/<sheet>.md gemini-web/<image>.jpeg
```

The script reads the sheet file for each tile's output path (relative to `images/`)
and for the sheet kind, then:

- **Scene sheets:** finds the gutters, cuts the nine panels, and warns if anything
  spills into a gutter.
- **Sprite sheets:** measures the key color from the image border, because it
  drifts: Gemini's "magenta" has come out as (253, 3, 225) and as a hot pink
  (238, 38, 181). It removes every pixel whose color balance (color with brightness
  divided out) matches the key, then grows that region through connected pink
  blends, which removes halos where a glow was drawn outside an outline. Matching
  by hue alone failed: next to a pink key, red-brown clothing shares the hue. In a
  thin band around each subject it despills: light key-tinted pixels are removed,
  dark ones become outline plum. Each subject is then found by its contents,
  assigned to the grid cell its center is in, and cropped. A sheet with a truly transparent
  background (GPT Image can make one) skips the keying; replace the first sentence of
  the sprite block with "A single square sprite sheet on a fully transparent
  background."
- **Warnings** flag empty cells, subjects touching the image edge (cut off), subjects
  straying outside their cell, and bright key color left inside a subject.
- **Redone tiles:** when a later sheet redoes a tile, change the File cell of the
  old one to `-` so reprocessing the old sheet can't overwrite the new tile.
- **Output:** lossy WebP at quality 80 under `images/` (sprites also as palette PNG,
  for graphviz and matplotlib), plus a contact sheet in `build/preview/` for
  checking.

Lossy WebP is the default because on generated art it came out 3–10× smaller than
palette + lossless: about 9 KB per sprite and 25 KB per scene tile. Generated "pixel
art" doesn't sit on a true pixel grid, so reducing its palette doesn't compress it the
way it would real pixel art. Use `--lossless` only for art drawn on a real grid.

Never upscale tiles with smoothing; display them at or below their native size.
