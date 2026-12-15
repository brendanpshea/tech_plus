# Lecture 5 plan: Making Connections

Outline entry: `ports-and-connectors` · teaches Tech+ **2.5** peripheral interfaces
(USB A/B/C, Thunderbolt, Bluetooth, RF, Lightning), display ports (VGA, DVI, HDMI,
DisplayPort, USB-C), and display technology (mirroring, casting) · reinforces 2.2 GPU
· acronyms USB, USB-A, USB-C, VGA, DVI, HDMI, eSATA, RF, IR · ethics: the EU's
common-charger law, and who should set technical standards · career: audiovisual
equipment installers and repairers (O*NET). Networking connectors (RJ45, SFP) and
Bluetooth as a network wait for Lectures 11 and 13.

The driving question, "How can one USB-C port charge a laptop, drive a monitor, and
connect a drive?", is posed on slide 5 and answered on slide 9: USB-C is a shape, and
what travels through it (data, power, video) depends on the standard behind it. That
idea, **a port, a connector, and a standard are three different things**, is the
lecture's spine; it explains why two identical-looking ports can do different jobs.

Connectors are things students must recognize exactly, so they are drawn in code
(front views, roughly to scale) and shown in photos, never generated.

One procedure gets the method → worked example → "Your turn" treatment: choosing a
display connection (match the ports at both ends, prefer a digital match, then use an
adapter if you must).

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **T** a Markdown table on the slide. A dash means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Making Connections** | Title slide | E s08 laptop connections |
| 2 | Bell ringer | "What's the most annoying cable or charger you own? What would you change about it?" | - |
| 3 | Where we left off | Recap: parts and storage. Quick check: which keeps your files with the power off, RAM or the SSD? Where does a graphics card plug in? (SSD; a PCIe x16 slot) | - |
| 4 | Learning outcomes | Distinguish port, connector, and standard (2.5); compare USB-A/B/C, Thunderbolt, and Lightning (2.5); compare Bluetooth, RF, and IR peripherals (2.5); identify display connectors and choose one for a job (2.5); explain mirroring vs. casting (2.5) | - |
| 5 | Think about it | One USB-C port charges a laptop, drives a monitor, and connects a drive. How can one hole do three jobs? Write a guess; answered on slide 9 | - |
| 6 | **Part 1: USB and Its Relatives** | Section slide | - |
| 7 | A port, a connector, and a standard are different things | Port: the socket. Connector: the plug's shape. Standard: the rules for what travels through (speed, power, video). Same shape, different standard, different abilities | - |
| 8 | USB connects almost everything | USB-A (the classic rectangle), USB-B (printers and older drives), micro-USB, USB-C (small, reversible) | D1 `connector_faces.py --group usb` · P16 USB plugs side by side |
| 9 | USB-C is a shape, not a speed | Through one USB-C port: data (USB versions up to USB4), power (USB Power Delivery, up to 240 W), and video (DisplayPort over USB-C), if the device supports them; answers slide 5 | D2 `usb_c_jobs.py`: a laptop's USB-C port fanning out to a charger, a monitor, and a drive |
| 10 | USB speeds keep doubling | USB 2.0 480 Mbps → 5, 10, 20 Gbps → USB4 40 and 80 Gbps; Thunderbolt alongside; same connector, very different speeds (Lecture 3's units) | T speed table from the research file |
| 11 | Thunderbolt: the fastest lane through USB-C | Intel's standard on the USB-C connector since Thunderbolt 3: 40 Gbps (Thunderbolt 5: 80, with 120 boost); carries PCIe, DisplayPort, and USB; daisy-chains; marked with a lightning-bolt icon | P19 a Thunderbolt port with its icon (optional) |
| 12 | Lightning was Apple's own connector | iPhone 5 (2012) to iPhone 14; iPhone 15 (2023) switched to USB-C. Proprietary connectors vs. shared standards (sets up the ethics slide) | P18 Lightning and USB-C plugs |
| 13 | Check your understanding | Two laptops both have USB-C ports, but only one can drive a monitor. Why? (the standard behind the port differs) | - |
| 14 | Wireless peripherals: Bluetooth, RF, and IR | Bluetooth (pairs directly, short range, headphones and keyboards); RF (2.4 GHz with its own USB receiver, many wireless mice); IR (infrared light, needs line of sight, TV remotes) | T · D3 `sprite_row.py` with mouse, keyboard, headset |
| 15 | Discuss | "Think of a time when two things you owned wouldn't work together: a charger, a file, a controller. What did it cost you? Who gains when things don't fit together?" | - |
| 16 | **Part 2: Displays** | Section slide | - |
| 17 | Four display connectors, oldest to newest | VGA (1987, analog, 15 pins, often blue), DVI (1999, digital and analog versions), HDMI (2002, video and audio, TVs), DisplayPort (2006, computers, one corner cut) | D1 `connector_faces.py --group display` · P17 a graphics card's or monitor's ports |
| 18 | VGA is analog; the rest are digital | Analog video is a smooth voltage that blurs over long cables and through adapters; digital sends bits (Lecture 2's analog vs. digital) | E `analog-digital-16x3` |
| 19 | USB-C can carry video too | DisplayPort Alt Mode: one USB-C cable to a monitor, sometimes charging the laptop at the same time | D2 highlighted (display) |
| 20 | How to choose a display connection | 1. List the ports on both devices. 2. Prefer a digital match: HDMI to HDMI, DisplayPort to DisplayPort, or USB-C with video. 3. No match? Use an adapter or adapter cable (digital to VGA needs an active converter). 4. Then choose mirror or extend | - |
| 21 | Worked examples: connecting a display | Laptop (USB-C, HDMI) to monitor (DisplayPort, HDMI): HDMI cable, or USB-C to DisplayPort. Laptop (USB-C only) to an old projector (VGA only): a USB-C to VGA adapter, and expect a softer picture | T `.steps` tables |
| 22 | Your turn | Desktop graphics card (DisplayPort, HDMI) to a TV (HDMI only): an HDMI cable; and why not DisplayPort | - |
| 23 | Check your understanding | Which connector has one cut corner and is common on computer monitors? (DisplayPort) | - |
| 24 | Mirroring copies your screen; casting hands off the stream | Mirroring: the device sends what's on its screen. Casting: it tells the TV or streaming device to fetch the video itself, and becomes a remote | D4 `mirror_cast.py` (phone, TV, internet) |
| 25 | Two monitors: duplicate or extend | Duplicate (mirror) shows the same image; extend makes one wide desktop; on Windows, Windows key + P | - |
| 26 | Check your understanding | A scenario: a phone keeps playing a movie on the TV even after you lock it. Mirroring or casting? (casting) | - |
| 27 | One charger for everything? *(ethics)* | Directive (EU) 2022/2380: a USB-C port on phones, tablets, cameras, headphones, and more from 28 December 2024, laptops from 28 April 2026; the option to buy without a charger. The EU's estimates: about 11,000 tonnes of discarded chargers a year, €250 million a year in savings. Apple: one mandated connector "stifles innovation." The iPhone 15 switched to USB-C (September 2023); USB-C itself came from an industry group Apple belongs to | P20 a tangle of old chargers (optional) |
| 28 | Discuss | "Who should decide which plug your phone uses: its maker, an industry group, or the government? Think of another rule that makes everyone do something the same way. What does it cost, and is it worth it?" | - |
| 29 | Career spotlight: audiovisual equipment installers and repairers | O*NET tasks, education, pay and outlook, with scope noted (research file) | E s08 AV installer |
| 30 | Ports at a glance | Summary table: connector, carries, where you'll see it; includes eSATA (external SATA, older external drives) and the legacy ports | T |
| 31 | Exit ticket | One thing learned; one thing still muddy | - |
| 32 | Coming up next | Lecture 6: Setting up peripherals, and fixing them when they break | E s03 printer bug |
| 33 | **Review** | Section slide | - |
| 34–37 | Glossary | Port, connector, standard, adapter · USB (A, B, C), USB Power Delivery, Thunderbolt, Lightning, eSATA · VGA, DVI, HDMI, DisplayPort · Bluetooth, RF, IR · mirroring, casting, extend | - |
| 38 | References | | - |
| 39 | Image credits | | - |

39 slides.

Reading-version `.more` blocks: why USB replaced a drawer full of older ports (serial,
parallel, PS/2), if the research supports it; USB's confusing version names; why
cables matter too (a cheap USB-C cable may carry only USB 2.0 data or limited power);
HDMI ARC for sound bars (only if the research confirms it); casting protocols
(Google Cast, AirPlay, Miracast) by name.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.5 peripheral: USB (A/B/C) | 7–10, 13 |
| 2.5 peripheral: Thunderbolt | 10–11 |
| 2.5 peripheral: Lightning | 12 |
| 2.5 peripheral: Bluetooth, RF | 14 |
| 2.5 display ports: VGA, DVI, HDMI, DisplayPort | 17–18, 20–23 |
| 2.5 display ports: USB-C | 9, 19, 21 |
| 2.5 display tech: mirroring, casting | 24–26 |
| Reinforces 2.2 GPU | 17, 22 (the graphics card's ports) |

Acronyms by slide: USB, USB-A, USB-C 8; HDMI, DVI, VGA 17; RF, IR 14; eSATA 30.

## Image work

**Existing (E):** `scenes/s08-br-laptop-connections` (1), `scenes/s08-bl-av-installer`
(29), `scenes/s03-br-printer-bug` (32), `diagrams/analog-digital-16x3` (18); props
`mouse`, `keyboard`, `headset`, `smartphone`, `monitor`, `laptop`, `ssd`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | Connector faces, front view and roughly to scale: USB-A, USB-B, micro-USB, USB-C, Lightning; VGA, DVI, HDMI, DisplayPort; labeled, with analog marked | new `connector_faces.py --group usb|display` |
| D2 | One USB-C port, three jobs: a laptop's port branching to a charger (power), a monitor (video), and a drive (data); a `--highlight` option | new `usb_c_jobs.py` (stock sprites, a drawn charger icon) |
| D3 | Wireless peripherals: mouse and keyboard (RF), headset (Bluetooth) | existing `sprite_row.py` |
| D4 | Mirroring vs. casting: phone → TV directly vs. phone → TV ← internet, with the phone as a remote | new `mirror_cast.py` (smartphone, monitor, router sprites) |

**Photos (P), for sub-agents, after the plan is approved:**

| ID | Slide | Looking for |
|---|---|---|
| P16 | 8 | USB plugs side by side: USB-A, USB-B, micro-USB, USB-C |
| P17 | 17 | A graphics card's rear bracket or a monitor's back panel showing HDMI, DisplayPort, DVI, and VGA |
| P18 | 12 | A Lightning plug beside a USB-C plug |
| P19 | 11 | A laptop's Thunderbolt port with its lightning-bolt icon (optional) |
| P20 | 27 | A tangle or pile of assorted old chargers and cables (optional) |

**Data (research files, in progress):** `curriculum/data/connectors.yml` (USB, Thunderbolt,
Lightning, display connectors, eSATA, wireless, mirroring vs. casting),
`common-charger.yml` (the EU law, its reasons, objections, outcomes),
`onet-av-installers.yml` (career). Any figure the research can't confirm stays off
the slides.

**Generated (G):** none needed; title and career art exist (s08).

## Problem set

These slides supply the first half of set 3, `techplus_03_ports_peripherals_troubleshooting.json`
(25 questions), written when Lecture 6 is done: identifying connectors from
descriptions, matching ports to uses, port vs. connector vs. standard, choosing a
display connection, speed comparisons across USB versions (`dynamic_numeric`: how
long a file copy takes at a given USB speed, reusing Lecture 3), wireless peripheral
types, and mirroring vs. casting scenarios. A scene walks through choosing a display
cable before a paired question.

## As built

`lectures/05-ports-and-connectors.qmd`, 43 slides. Changes from the plan:

- **The display section is rebuilt around a calculator** (slides 20–26). "How to
  choose a display connection" teaches three checks in order: shape, signal, speed.
  "A picture is a lot of bits" gives the formula (pixels × 24 × frames per second), a
  link-speed table, and a rule of thumb: over two-thirds of a link is a close call.
  "Try it" hands over the calculator. Two worked examples follow: shape and signal (a
  USB-C laptop to a VGA projector, plus an audio cable, since VGA carries no sound)
  and speed (a console at 4K and 120 Hz needs the TV's HDMI 2.1 port). "Your turn" is
  a monitor listing with distractors plus the calculator, and its answer has its own
  slide. These replace the plan's single method slide and its graphics-card-to-TV
  problem. In "Your turn" the calculator is free: the challenge is choosing the inputs
  and judging the result.
- **The calculator:** `::: {.calc kind="bandwidth"}` (`theme/calc.js`,
  `theme/calc.css`, wired in by `filters/codex.lua`; tests:
  `node --test tests/calc.test.js`). Attributes preset the inputs, and
  `steps="closed"` folds the steps. A slide that holds a calculator scrolls once its
  steps are opened, because they run past the bottom of slides 24 and 25. A
  `.listing` style sets off product listings.
- **P17** (a graphics card's bracket) carries the "one cut corner" check (slide 27),
  with no caption so the revealed answer fits, and D1 alone illustrates "Four display
  connectors."
- **Wireless peripherals** is a table only; the D3 sprite row wasn't needed.
- **Drawn but unused:** D2's `usb-c-jobs-power` and `usb-c-jobs-data` highlights,
  left for Lecture 6 or the problem set.
- **Reading-version extras** as planned, except HDMI ARC, which was left out.
- **Display figures** come from `curriculum/data/display-bandwidth.yml`: VGA has no
  sound (Elo); 1080p (ITU-R BT.709) and 4K (CTA); HDMI 1.4, 2.0, and 2.1 (hdmi.org
  and the HDMI Forum); DisplayPort 1.4 (VESA); timing and encoding overhead (TI,
  Lattice); Thunderbolt 4 and two 4K 60 Hz monitors (Intel).
- Wording the research corrected: overhead makes the real need "up to about" one and
  a half times the estimate (reduced-blanking monitors need less); the table's
  source line says "hdmi.org," since the HDMI 2.0 and 2.1 figures come from the HDMI
  Forum, not the licensing body; the "Your turn" answer cites Intel for two 4K 60 Hz
  monitors on one Thunderbolt 4 port. With TV timing, two 4K screens need about 28.5
  Gbps, 71% of 40, past the close-call line, so the 60% estimate alone wouldn't make
  "yes" safe.

**Check before teaching:**
- No source in `display-bandwidth.yml` could be opened in the session that wrote it;
  its quotes come from search-result summaries (`read_via: websearch_summary`). The
  figures agree across searches and with the arithmetic, and no slide quotes these
  sources word for word, but open each cited page once to confirm.
- HDMI 1.4's 10.2 Gbps is an inference (hdmi.org gives 10.2 Gbps for HDMI 1.3 and
  High Speed cables, and 1.4 kept that rate); see the file's note.
- "Current" versions (HDMI 2.2, DisplayPort 2.1b) are as of 2026-10-23; see
  `connectors.yml`.

**Since:** Lectures 2–4 have calculators too (bit flipper, number systems, hex
colors; storage units, how many fit, download time; how many discs), and
`calculators.qmd` collects them all on one page (`calculators.html`).

**Template fix, done:** the menu button and slide number used to sit on top of the
slides' last lines (credits slides, figure captions in a column). They're now smaller
and placed in the empty band reveal leaves beside and below each slide, which
`margin: 0.08` in `_quarto.yml` keeps at least 4% of the window wide
(`theme/slides.scss`).
- **Rebuilt around "does each student have their own answer to find?"** (`docs/games.md`).
  - **Practice** (`::: {.game kind="practice" problem="bandwidth"}`, `theme/games/practice.js`;
    `node --test tests/game-practice-l05.test.js`): the bits per second a picture needs, with
    generated sizes, refresh rates, and one or two screens. It replaces the fixed monitor-listing
    "Your turn" on the slides; that problem and its answer are now `{.check .reading-only}`.
  - **Game** (one added slide, "Play: The Cable Drawer", before the closing discussion):
    `::: {.game kind="cables"}` (`theme/games/cables.js`; `node --test tests/game-cables.test.js`).
    Six generated puzzles: a computer's ports, a device's ports, a job, and a drawer of four
    cables, some told apart only by their labels. Every outcome is computed from this lecture's
    USB speed table, its link speed table, the bandwidth method, and the two-thirds rule. For a
    picture, the student also picks the highest refresh rate on the device's list that fits.
  - The three multiple-choice checks and "Try it: how much does a picture need?" are
    reading-only: off the slides, still in the reading. The speed worked example keeps its
    calculator. The table above keeps its old numbering.
  - Slides, not counting the glossary: 39 before, 35 after.
