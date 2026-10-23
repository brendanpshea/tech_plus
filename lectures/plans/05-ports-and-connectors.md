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
| 15 | Discuss | "Wired or wireless keyboard and mouse? What do you gain, and what do you give up?" | - |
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
| 28 | Discuss | "Who should decide which plug your phone uses: the company that makes it, an industry group, or the government?" | - |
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

## Status (2026-10-23): display section rebuilt around a calculator

The display section now teaches three checks (shape, signal, speed), with a
bandwidth calculator (`::: {.calc kind="bandwidth"}`: `theme/calc.js` and
`theme/calc.css`, wired in by `filters/codex.lua`; tests in `tests/calc.test.js`,
run with `node --test tests/calc.test.js`). New slides:
- "A picture is a lot of bits": the formula, a link-speed table, and a two-thirds close-call rule of thumb.
- "Try it": the calculator, with predict-then-check prompts.
- Worked examples, split in two: shape and signal (VGA projector, no sound); speed (console at 4K/120 Hz needs the HDMI 2.1 port).
- "Your turn": a monitor listing with distractors, plus the calculator; the answer is on "Your turn: check your setup".

The deck is now 43 slides. "Your turn" problems give students a free calculator;
the challenge is choosing the inputs (setup) and judging the result.

**To do before teaching:**
- Replace the `PENDING_*` citation keys with real refs.bib entries:
  - `PENDING_vga_audio`: VGA carries no sound.
  - `PENDING_cta_4k`: 4K = 3840 × 2160, 1080p = 1920 × 1080.
  - `PENDING_hdmi`: HDMI 1.4 = 10.2 Gbps, 2.0 = 18 Gbps, 2.1 = 48 Gbps.
  - `PENDING_dp14`: DisplayPort 1.4 = 32.4 Gbps.
  - `PENDING_overhead`: blanking and 8b/10b encoding, about 1.5 times the estimate.

  A fact-check producing `curriculum/data/display-bandwidth.yml` was started but may
  not have finished; rerun it if the file is missing. Also confirm Intel's wording for
  Thunderbolt 4 and two 4K displays (`intel_tb4`), which the "Your turn" answer relies on.
- Write the "As built" section, and a final screenshot pass of the whole deck.
- Later: the same treatment for other "Your turn" problems (Lecture 3 download time with
  unit menus; Lecture 2 bit flipper and hex colors), plus a Tools page that collects
  the calculators.
