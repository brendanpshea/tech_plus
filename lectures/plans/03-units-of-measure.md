# Lecture 3 plan: How Big? How Fast?

Outline entry: `units-of-measure` · teaches Tech+ **1.3** (storage, throughput, and
processing-speed units) · reinforces 1.2 binary · acronyms Kb, KB, Mb, MB, Gb, GB, TB,
PB, BPS, Kbps, Mbps, Gbps, Tbps, MHz, GHz · history: Moore's law, and a phone vs. a
1990s supercomputer · ethics: decimal vs. binary gigabytes and the drive-capacity
lawsuits · career: broadcast, sound, and video technicians (BLS).

The objective's verb is *compare and contrast*, so the lecture keeps returning to one
question: is this unit measuring **how much** (bytes), **how fast data moves** (bits
per second), or **how fast the processor ticks** (hertz)? The driving question, "Your
plan says 500 Mbps. Why does a 5 GB game take more than a minute?", is posed on slide
5 and solved as the first worked example in Part 2.

Two calculations get the full method, worked example, and "Your turn" treatment from
Lecture 2: converting between storage units, and working out a download time.

**Units convention (decision needed):** the lecture teaches **decimal** prefixes as the
rule (1 KB = 1,000 bytes, as drive makers, network speeds, and the SI and IEC
standards use), and teaches the **binary** reading (1,024, properly KiB, MiB, GiB) in
the ethics segment, where it explains why a "1 TB" drive shows 931 GB in Windows.
Problem-set questions would say which convention they mean whenever it changes the
answer.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **G** generated
(new sheet), **P** photo found by a sub-agent, **T** a Markdown table on the slide.
A dash means the slide is deliberately text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **How Big? How Fast?** | Title slide | G1 cargo boats on an aqueduct sailing into a towering vault of crates (throughput into storage) |
| 2 | Bell ringer | "Your phone says storage is almost full. What's taking up the space, and what would you delete first?" | - |
| 3 | Where we left off | Recap: computers count in binary; hex is shorthand. Quick check: binary 1100 in decimal? How many bits in a byte? (12; 8) | - |
| 4 | Learning outcomes | Compare storage units from bit to petabyte (1.3); convert between storage units (1.3); tell bits from bytes, and throughput units from Kbps to Tbps (1.3); calculate a download time (1.3); explain what MHz and GHz measure, and what they leave out (1.3) | - |
| 5 | Predict: how long will the download take? | Your plan says 500 Mbps; the game is 5 GB. Seconds? A minute? Write a guess; we solve it in Part 2 | - |
| 6 | **Part 1: How Big? Storage** | Section slide | - |
| 7 | Storage is counted in bytes, and each unit is 1,000 times the last | Bit, byte (8 bits), KB, MB, GB, TB, PB, each with its number of bytes and power of ten | T unit ladder · E byte lanterns as the "byte" row's picture |
| 8 | How big is that? | Typical sizes on a log scale: a page of text (KB), a phone photo (MB), a song (MB), an HD movie (GB), a big game (tens of GB), a laptop drive (TB), a data center (PB). "Typical, and rounded" | D1 `storage_ladder.py` with stock sprites |
| 9 | How to convert storage units | 1. Count the steps between the units (KB → MB → GB → TB). 2. To a bigger unit, divide by 1,000 per step; to a smaller one, multiply. 3. Sanity check: bigger unit, smaller number | - |
| 10 | Worked examples: storage | 2.5 GB in MB (2,500); 750,000 KB in GB (0.75); how many 4 MB songs fit in 32 GB (8,000), as step tables | T `.steps` tables |
| 11 | Your turn: your own numbers | Two practice problems with generated numbers: convert storage units, and how many files fit in a phone's free space | `practice` widgets (`convert`, `fit`) |
| 12 | Check your understanding *(reading only)* | Which is largest: 2,000 MB, 0.5 TB, 3 GB, 900,000 KB? (0.5 TB) | - |
| 13 | Why does a "1 TB" drive show 931 GB? *(ethics)* | Drive makers count 1 TB = 1,000,000,000,000 bytes. Windows divides by 1,024 three times (binary, from Lecture 2: 2^10^ = 1,024) and still writes "GB". Nothing is missing; two meanings share one name | D2 `drive_capacity.py`: the same bytes measured both ways |
| 14 | The lawsuits, and the fix | Class actions against Western Digital (settled 2006) and Seagate (settled 2007) [details from the research file]; the IEC's binary names KiB, MiB, GiB (1998); macOS switched to decimal in 2009 | - |
| 15 | Discuss | "Was the drive lying? Think of another number, on a label or in an ad, that was true but still misled you. What made it misleading, and who should set the rule?" | - |
| 16 | **Part 2: How Fast? Throughput** | Section slide | - |
| 17 | Throughput is how much data moves per second | Measured in **bits** per second: bps, Kbps, Mbps, Gbps, Tbps, each 1,000 times the last; bandwidth is the width of the channel | E aqueduct scene (s03) |
| 18 | Small b is bits; big B is bytes | Speeds come in bits (Mbps), sizes in bytes (MB). 8 bits = 1 byte, so 500 Mbps moves 62.5 MB each second. Exam tip: CompTIA's list says "Terabytes per second (Tbps)"; Tbps means terabits per second | T Mbps vs. MB/s · exam-tip box |
| 19 | From Kbps to Tbps | Where each unit shows up: dial-up modems (56 Kbps), home plans (Mbps), network ports and fiber plans (Gbps), internet backbones and undersea cables (Tbps) | T |
| 20 | How to work out a download time | 1. Put the size in bits: × 8, and match the prefix to the speed's. 2. Divide by the speed. 3. Expect longer: shared connections, busy servers, and overhead | - |
| 21 | Worked examples: download time | **The 5 GB game at 500 Mbps:** 5 GB × 8 = 40 Gb = 40,000 Mb; ÷ 500 = 80 s, the answer to slide 5. **A 300 MB video uploaded at 20 Mbps:** 2,400 Mb ÷ 20 = 120 s | T `.steps` tables |
| 22 | Your turn: your own numbers | A practice problem with a generated file and speed: how long is the download? | `practice` widget (`download`) |
| 23 | Check your understanding *(reading only)* | Which is faster: a 1 Gbps connection or a 100 MB/s copy? (1 Gbps = 125 MB/s) | - |
| 24 | Career spotlight: broadcast, sound, and video technicians | "Set up, operate, and maintain the electrical equipment for media programs"; four specialties (audio and video, broadcast, sound engineering, lighting); broadcast technicians typically need an associate's degree; median pay $60,150 (May 2025); 136,600 jobs; growth 1% for 2025–35, slower than average, though audio and video technicians grow 4%. Why here: video is the heaviest user of storage and bandwidth | E s07 broadcast technician |
| 25 | **Part 3: How Fast? Processing** | Section slide | - |
| 26 | A processor keeps time with a clock | Each tick is a cycle; hertz = cycles per second; MHz = millions, GHz = billions. In one tick of a 3 GHz chip, light travels about 10 cm | D3 `clock_wave.py`: square wave with ticks |
| 27 | GHz isn't the whole story | Cores (several processors on one chip), work done per tick, and memory and storage speed all matter; compare chips by real tasks, not GHz alone (more in Lecture 4) | - |
| 28 | Moore's law: twice the transistors about every two years *(history)* | Moore's 1965 prediction and 1975 revision; transistor counts from the Intel 4004 (1971) to today, on a log scale | D4 `moores_law.py` from the research file |
| 29 | The phone in your pocket vs. a 1990s supercomputer | TOP500 figures for a 1990s No. 1 machine vs. a phone, with the caveats from the research file | P8 a 1990s supercomputer |
| 30 | Check your understanding *(reading only)* | Which unit measures processing speed? GHz vs. GB, Gbps, MB | - |
| 31 | Three kinds of "how much," at a glance | Measures, base unit, example: storage (bytes, B: 512 GB), throughput (bits per second, bps: 500 Mbps), processing speed (hertz, Hz: 3.2 GHz). Tell them apart by the ending | T |
| 32 | Discuss | "Think of a device you gave up because it felt too slow. Did the device change, or did what you asked of it? If computers stopped getting faster, what would we do differently?" | - |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 4: Inside the Box | E s07 PC cutaway |
| 35 | **Review** | Section slide | - |
| 36–39 | Glossary | Bit, byte, kilobit (Kb) and kilobyte (KB), megabit (Mb) and megabyte (MB), gigabit (Gb) and gigabyte (GB) · terabyte (TB), petabyte (PB), throughput, bandwidth · bps, Kbps, Mbps, Gbps, Tbps · hertz, MHz, GHz, clock speed, core · binary prefixes (KiB, MiB, GiB), Moore's law | - |
| 40 | References | IEC/NIST, lawsuits, Moore 1965 and 1975, TOP500, BLS | - |
| 41 | Image credits | | - |

41 slides: the two worked-example sequences push it past 40, as in Lecture 2. Easy
cuts if needed: slide 19 (fold its examples into slide 17) or slide 27 (fold into 26).

Reading-version `.more` blocks: the 1956 IBM 350 disk (3.75 MB, the size of two
refrigerators); why networks count in bits (they send one bit at a time); why the
1,024 convention arose (memory comes in powers of two); the speed of light per clock
tick; Dennard scaling and why clock speeds stopped climbing around 2005 (only if
the research supports it).

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 1.3 storage: bit, byte | 7, 18 |
| 1.3 storage: KB, MB, GB, TB, PB | 7–14 |
| 1.3 throughput: bps, Kbps, Mbps, Gbps, Tbps | 17–23 |
| 1.3 speed: MHz, GHz | 26–30 |
| Compare across the three | 31 |
| Reinforces 1.2 binary | 13 (1,024 = 2^10^) |

## Image work

**Existing (E):** `scenes/s03-tr-throughput-aqueducts` (17), `scenes/s07-bl-broadcast-technician`
(24), `scenes/s07-br-pc-cutaway` (34), `diagrams/byte-10110010` (7, optional).

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | Typical file and device sizes on a log scale, byte to petabyte, each with a stock sprite | new `storage_ladder.py`; sprites exist (e-reader, smartphone, headset, monitor, game-console, laptop, server-rack) |
| D2 | One drive's bytes counted two ways: 1,000 GB on the box, 931 GB in Windows | new `drive_capacity.py` (any capacity) |
| D3 | A clock signal: a square wave with numbered ticks, one cycle marked | new `clock_wave.py` |
| D4 | Transistors per chip, 1971 to today, on a log scale, with Moore's two-year doubling line | new `moores_law.py`, from `curriculum/data/moores-law.yml` |

**Photos (P), for sub-agents:**

| ID | Slide | Looking for |
|---|---|---|
| P8 | 29 | A 1990s supercomputer (ASCI Red at Sandia, a Cray, or the Numerical Wind Tunnel), public domain or CC |
| P9 | `.more` | The IBM 350 disk unit (1956), for "3.75 MB in a cabinet the size of two refrigerators" |

**Data (research files, in progress):** `curriculum/data/bls-broadcast-sound-video-technicians.yml`,
`drive-capacity-units.yml` (IEC prefixes, Apple's switch, the lawsuits), `moores-law.yml`
(papers, transistor counts, TOP500 vs. phone). The slides above use them once they're
checked; any figure the research can't confirm stays off the slides.

**Generated (G), sheet s08 (2×2)**, shared with the next two lectures: G1 this
lecture's title (cargo boats on an aqueduct sailing into a vault of crates, reusing
the throughput motif), plus ride-alongs: a right-to-repair workbench for Lecture 4's
ethics segment (literal: an opened phone, tiny screwdrivers, spare parts), Lecture 5's
career (an audiovisual equipment installer, literal Hero, demographics from
`tools/draw_people.py --adults`), and a Lecture 5 title scene (a laptop on a desk
joined by single cables to a monitor, a drive, and a charger).

## Problem set

These slides supply the first half of set 2, `techplus_02_measuring_and_inside_the_box.json`
(25 questions), heavy on `dynamic_numeric`: unit conversions, how many files fit,
bits to bytes, download times, ticks per second, and what a "1 TB" drive shows in
Windows. A scene converts a download time step by step before a paired question.

## As built

`lectures/03-units-of-measure.qmd`, 43 slides, decimal units as the rule (1 KB =
1,000 bytes) with the binary reading taught on slides 13–14. Changes from the plan:

- **Slide 29 became "In 1997, a teraflop filled a room."** The research found no
  manufacturer or reliable figure for a phone's FLOPS, so the slide compares ASCI Red
  (1.068 teraflops on Linpack, TOP500) with chips that makers do rate: Apple's M1
  graphics (2.6 teraflops) and the PlayStation 5 (up to 10.3), and says these are peak
  ratings on a different test. The reading version says plainly that the lecture puts
  no number on a phone.
- **P8 is ASCI Red itself** (Sandia, 1997, public domain, 716×572), not the
  sub-agent's Intel Paragon photo: the slide's figures are about ASCI Red.
- **Slide 14** uses the confirmed cases only: Western Digital (settled 2006), Seagate
  (settled 2007), and Dinan v. SanDisk (2021, the court sided with the drive maker),
  plus the IEC binary prefixes (approved December 1998). Apple's 2009 switch to
  decimal is in the reading version.
- **P9** (the IBM 350, CC BY-SA 3.0) is in the reading version only, with facts from
  the Computer History Museum.
- **Career** figures are on the slide; the per-specialty growth moved to the reading
  version for space.
- **Calculators** (added 2026-10-23, after Lecture 5 introduced them): "Try it:
  storage units" (a unit converter and "how many fit") follows the storage "Your
  turn," and "Try it: download time" follows the download "Your turn," starting from
  the opening question's 5 GB at 500 Mbps. Each comes after its answer, since here
  the arithmetic is the skill being practiced. Their steps match the worked examples
  (`theme/calc.js`, kinds `storage`, `fit`, and `download`; `tests/calc.test.js`).

**Check before teaching:** a July 2026 Windows 11 update reportedly changed how File
Explorer shows file sizes. Confirm on a current Windows 11 machine that a 1 TB drive
still shows about 931 GB before teaching slide 13 as written.

- **Game** (one added slide, "Play: Bigger or Faster?", before the closing discussion):
  `::: {.game kind="bigger"}` (`theme/games/bigger.js`; `node --test tests/game-bigger.test.js`).
  Twelve generated rounds in three levels: units, bits against bytes, and download times. Every
  answer is computed from the lecture's decimal units, and each play has a game code. The design
  rules are in `docs/games.md`.
- **Rebuilt around "does each student have their own answer to find?"** (`docs/games.md`). The
  two fixed "Your turn" problems became `practice` widgets with generated numbers
  (`theme/games/practice.js`; `node --test tests/game-practice.test.js`). The three multiple-choice
  checks are `{.check .reading-only}`: off the slides, still in the reading. The slides now ask
  students to do seven things: the bell ringer, the download prediction, two practice slides, the
  game, and two discussions, plus the exit ticket. The table above keeps its old numbering; the
  slides also have the two "Try it" calculator slides and the game, which it doesn't list.
