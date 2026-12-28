# Lecture 4 plan: Inside the Box

Outline entry: `components-and-storage` · teaches Tech+ **2.2** (motherboard, firmware,
RAM, CPU, GPU, storage, NIC: wired vs. wireless, onboard vs. expansion) and **2.3**
volatility and local storage (RAM, ROM, HDD, SSD, NVMe, optical, flash drives) ·
reinforces 1.1, 1.3 speed and storage · 25 acronyms (CPU, GPU, RAM, BIOS, DDR, DIMM,
PSU, PCI, PCIe, NIC, SATA, ARM, RISC, ESD, ROM, HDD, SSD, NVMe, CD, CD-ROM, CD-RW,
DVD, DVD-R, DVD-RW, BD-ROM) · history: ENIAC and the six women who programmed it ·
ethics: right to repair · career: computer hardware engineers (BLS). Network storage
(NAS, file servers, cloud) waits for Lecture 14.

The driving question, "Why does a computer forget what's in RAM at shutdown but keep
your photos?", opens Part 2 and is answered by its first slide. Part 1 tours the
parts in the order a computer uses them: power, firmware, processor, graphics,
expansion, network. Part 2 is memory and storage, compared on one scale (speed,
capacity, cost, and whether it forgets).

This lecture is mostly description, not calculation, so it has one worked-example
sequence, which reuses Lecture 3's units: how many discs (or drives) a backup needs.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **G** generated
(new sheet), **P** photo found by a sub-agent, **T** a Markdown table on the slide.
A dash means the slide is deliberately text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Inside the Box** | Title slide | E s07 PC cutaway |
| 2 | Bell ringer | "If you could upgrade one part of your phone or computer, what would it be, and why?" | - |
| 3 | Where we left off | Recap: storage in bytes, throughput in bits per second, processor speed in hertz. Quick check: which is faster, 500 Mbps or 50 MB/s? (500 Mbps = 62.5 MB/s); what does GHz measure? | - |
| 4 | Learning outcomes | Explain what each internal part does (2.2); compare onboard and expansion network cards, wired and wireless (2.2); distinguish volatile from non-volatile (2.3); compare RAM, ROM, HDD, SSD, NVMe, optical, and flash storage (2.3); choose storage for a job and estimate how much fits (2.3, 1.3) | - |
| 5 | **Part 1: The Parts** | Section slide | - |
| 6 | Before you open the case: unplug, and ground yourself | Electrostatic discharge (ESD): a spark you can't feel can damage chips. Unplug, touch bare metal on the case or wear an anti-static wrist strap, hold parts by their edges | - |
| 7 | Everything plugs into the motherboard | The motherboard (system board) connects every part: processor socket, memory slots, expansion slots, drive connectors, firmware chip, power, and the ports on the back | D1 `motherboard_map.py` (schematic) · P10 a real motherboard |
| 8 | The power supply turns wall power into what the parts need | The PSU converts the wall's alternating current to steady direct current at a few low voltages; rated in watts | P11 a power supply (optional) |
| 9 | Firmware wakes the computer up | Firmware (BIOS, or its modern successor UEFI) lives on a chip on the motherboard, stored in non-volatile memory (historically ROM). On power-up it checks the hardware (POST), then finds a drive and starts the operating system | T boot steps, revealed one by one |
| 10 | The CPU follows the program's instructions | Cores, clock speed (Lecture 3), cache. The CPU sits in a socket under a cooler | E `props/cpu` |
| 11 | Two families of processors: x86 and ARM | x86 (Intel, AMD) runs most PCs; ARM chips, built on RISC (a smaller set of simpler instructions), run phones, tablets, and now many laptops. Software is built for one family | - |
| 12 | The GPU does thousands of small jobs at once | A CPU has a few powerful cores; a GPU has thousands of small ones. Graphics, games, video, and AI. Built into the processor, or on an expansion card | D2 `cpu_gpu.py`: a few big cores vs. a grid of small ones |
| 13 | Expansion slots add abilities | PCIe slots (x1, x4, x16) take graphics cards, network cards, and fast drives; PCI was the older, slower standard | P10 detail, or D1 highlighted |
| 14 | A NIC connects the computer to a network | Onboard (built into the motherboard) vs. expansion card; wired (Ethernet port) vs. wireless (Wi-Fi antenna) | T 2×2 grid of examples |
| 15 | Check your understanding | Match a job to its part: e.g., "starts the computer and checks the hardware" (firmware) | - |
| 16 | ENIAC filled a room, and six women programmed it *(history)* | ENIAC, built at Penn for the U.S. Army's artillery firing tables and dedicated February 1946: about 18,000 vacuum tubes and about 30 tons (sources differ), programmed by setting switches and plugging cables; a trajectory that took a person with a desk calculator many hours took it about 30 seconds. Kay McNulty, Jean Jennings, Betty Snyder, Marlyn Wescoff, Fran Bilas, and Ruth Lichterman learned it from its diagrams, were not introduced at the unveiling, and were honored decades later (Women in Technology International Hall of Fame, 1997). Then: transistor (1947) → integrated circuit (1958–59) | P15 ENIAC with its programmers (U.S. Army, public domain) · E s01 1940s computer room as an alternative |
| 17 | Discuss | "The ENIAC programmers were left out of the story for fifty years. Pick something you use every day. Who built it, and how would you find out? Why are some builders remembered and others forgotten?" | - |
| 18 | **Part 2: Memory and Storage** | Section slide | - |
| 19 | Memory forgets when the power goes off; storage remembers | Volatile (RAM, cache) vs. non-volatile (ROM, SSDs, hard drives, discs, flash drives): answers the driving question | E s01 workbench vs. vault |
| 20 | RAM holds what you're working on now | Sticks called DIMMs; DDR (double data rate) generations such as DDR4 and DDR5 don't mix; more RAM means more open at once | P12 a DIMM |
| 21 | From fast and small to slow and huge | The memory ladder: cache, RAM, SSD, HDD, discs and flash; faster and pricier per GB at the top, bigger and cheaper at the bottom; the volatile line | D3 `memory_ladder.py` |
| 22 | Hard drives spin; solid-state drives don't | HDD: magnetic platters and a moving arm; SSD: flash memory chips, no moving parts, faster and tougher | P13 an opened hard drive · E `props/ssd` |
| 23 | SATA and NVMe: how drives connect | SATA cables (hard drives and 2.5-inch SSDs; SATA 3.0 is 6 Gb/s, about 600 MB/s at most) vs. NVMe drives in an M.2 slot over PCIe. Rated reads from makers' pages: a 7,200 rpm hard drive about 190 MB/s; a SATA SSD up to 560 MB/s; NVMe SSDs up to 7,450 MB/s (PCIe 4.0) and 14,800 MB/s (PCIe 5.0) | T HDD vs. SATA SSD vs. NVMe SSD · P14 an M.2 NVMe SSD |
| 24 | Discs and flash drives you can carry | CD 700 MB, DVD 4.7 GB (8.5 dual layer), Blu-ray 25 GB (50 dual layer); ROM (read-only), R (record once), RW (rewritable); USB flash drives | T disc table · E `props/flash-drive` |
| 25 | How to work out how many discs or drives you need | 1. Put both in the same unit. 2. Divide the data by one disc's capacity. 3. Round **up**: a partly full disc is still a disc | - |
| 26 | Worked examples: backups | 100 GB of photos on DVDs (4.7 GB): 21.3 → 22 discs; on Blu-ray (25 GB): 4 discs; a 2 TB drive holds it with room to spare | T `.steps` tables |
| 27 | Your turn | A 60 GB game library on 25 GB Blu-rays, or 8 GB flash drives? (3 discs; 8 drives) | - |
| 28 | Check your understanding | Which of these is volatile? RAM vs. ROM, SSD, DVD | - |
| 29 | Right to repair: who should be allowed to fix your device? *(ethics)* | Owners and independent shops getting parts, tools, manuals, and diagnostic software on fair terms. Eight states passed electronics repair laws from 2022 to 2025 (New York first; Oregon first to ban "parts pairing"); the FTC found "scant evidence" for makers' repair restrictions (2021); Apple, Samsung, and Google started self-repair programs in 2022; the EU's directive applies from July 2026. Against: battery safety, security, counterfeit parts, parts pairing as anti-theft | E s08 repair bench |
| 30 | Career spotlight: computer hardware engineers | "Research, design, develop, and test computers and related equipment"; bachelor's degree; median pay $161,740 (2025); 76,100 jobs; 9% growth for 2025–35, much faster than average (BLS) | E s01 hardware engineer |
| 31 | Choosing parts, at a glance | A summary table: part, job, what to compare when buying (cores and GHz; GB of RAM; SSD vs. HDD and capacity; Wi-Fi vs. Ethernet) | T |
| 32 | Discuss | "Think of something you own that broke. Did you fix it, pay someone, or replace it, and what decided that? Should its maker have a say in who can fix it?" | - |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 5: Making Connections | E s08 laptop connections |
| 35 | **Review** | Section slide | - |
| 36–40 | Glossary | Motherboard, PSU, firmware (BIOS, UEFI), ROM, ESD · CPU, core, cache, ARM, RISC · GPU, PCI, PCIe, NIC · RAM, DIMM, DDR, volatile, non-volatile · HDD, SSD, SATA, NVMe · CD, DVD, Blu-ray (BD-ROM), -ROM/-R/-RW, flash drive | - |
| 41 | References | | - |
| 42 | Image credits | | - |

42 slides, like Lectures 2 and 3. Easy cuts: slide 8 (fold the PSU into slide 7) or
slide 31 (the summary table).

Reading-version `.more` blocks: UEFI vs. BIOS and Secure Boot (briefly); why RAM is
volatile (it stores bits as tiny charges that leak away); why ARM chips save battery;
what an SSD's flash cells wear out from; the 1956 IBM 350 for contrast (from
Lecture 3's photo); the ENIAC programmers' later careers (from the research file).

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.2 motherboard | 7, 13 |
| 2.2 firmware (BIOS) | 9 |
| 2.2 RAM | 19–21 |
| 2.2 CPU | 10–11 |
| 2.2 GPU | 12 |
| 2.2 storage | 21–24 |
| 2.2 NIC: wired vs. wireless, onboard vs. expansion | 14 |
| 2.3 volatile vs. non-volatile | 19, 21, 28 |
| 2.3 local: RAM, ROM | 9, 19–21 |
| 2.3 local: HDD, SSD, NVMe | 22–23 |
| 2.3 local: optical, flash drives | 24–27 |
| Reinforces 1.1 (IPOS), 1.3 speed and storage | 10, 21, 25–27 |

Acronyms by slide: ESD 6; PSU 8; BIOS, ROM 9; CPU 10; ARM, RISC 11; GPU 12; PCI,
PCIe 13; NIC 14; RAM, DIMM, DDR 19–20; HDD, SSD 22; SATA, NVMe 23; CD, CD-ROM,
CD-RW, DVD, DVD-R, DVD-RW, BD-ROM 24. CompTIA writes "NvME"; the slides use NVMe.

## Image work

**Existing (E):** `scenes/s07-br-pc-cutaway` (1), `scenes/s01-mc-workbench-vault` (19),
`scenes/s08-tr-repair-bench` (29), `scenes/s01-bl-hardware-engineer` (30),
`scenes/s08-br-laptop-connections` (34), `scenes/s01-mr-1940s-computer-room`
(spare for 16), props `cpu`, `ssd`, `flash-drive`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | A motherboard schematic, labeled: CPU socket, DIMM slots, PCIe x16 and x1 slots, M.2 slot, SATA ports, firmware chip, power connectors, rear ports with the onboard NIC; with a `--highlight` option like `ipos.py` | new `motherboard_map.py` |
| D2 | CPU vs. GPU: a few large cores beside a grid of hundreds of small ones | new `cpu_gpu.py` |
| D3 | The memory ladder: cache, RAM, SSD, HDD, removable; speed and cost per GB rising toward the top, capacity toward the bottom; a line marking volatile vs. non-volatile | new `memory_ladder.py` |

**Photos (P), for sub-agents (after the plan is approved):**

| ID | Slide | Looking for |
|---|---|---|
| P10 | 7, 13 | A whole desktop motherboard from above, slots and sockets clearly visible, no case |
| P11 | 8 | An ATX power supply with its cables (optional) |
| P12 | 20 | One or two RAM sticks (DIMMs), DDR4 or DDR5, chips and gold contacts visible |
| P13 | 22 | An opened hard disk drive showing the platter and the read/write arm |
| P14 | 23 | An M.2 NVMe SSD, ideally beside a 2.5-inch SATA SSD for scale |
| P15 | 16 | ENIAC with its programmers at work (U.S. Army photographs are public domain; caption names only who the source names) |

**Data (research files, in progress):** `curriculum/data/eniac.yml`,
`right-to-repair.yml`, `hardware-specs.yml` (SATA, NVMe, HDD, and PCIe speeds; DDR;
disc capacities; BLS details for hardware engineers). Any figure the research can't
confirm stays off the slides.

**Generated (G), optional sheet s09 (2×2):** two of this lecture's metaphors from the
lexicon, plus ride-alongs for Lecture 7: the GPU as a crew of tiny identical golems,
each painting one tile of a mosaic (slide 12, beside D2), and booting as the castle
waking, lights coming on room by room (slide 9); for Lecture 7, The Steward (the
operating system, a recurring figure with a fixed description) as its title art, and
workers in the great hall with night guards (processes and services).

## Problem set

These slides supply the second half of set 2,
`techplus_02_measuring_and_inside_the_box.json` (25 questions): matching parts to
jobs, volatile vs. non-volatile, choosing storage, ordering the boot steps, disc
capacities and suffixes, and `dynamic_numeric` questions on how many discs or drives
a backup needs. A scene walks through choosing storage for a job before a paired
question.

## As built

`lectures/04-components-and-storage.qmd`, 43 slides, code-drawn diagrams only (no
s09 sheet). Changes from the plan:

- **Motherboard map** (`motherboard_map.py`) has a `--highlight` option; the PCIe
  slide uses `motherboard-pcie`. The photo P10 was rotated a quarter turn so its
  layout matches the map (noted in its credit and metadata).
- **P14** (the M.2 SSD) sits beside P13 on "Hard drives spin; SSDs don't," since the
  SATA/NVMe slide is a full table; no 2.5-inch comparison photo was large enough.
- **P15** is the Army's "classic shot" of ENIAC filling the room. Its caption names
  no one: the archive's caption names two of the programmers, but the identification
  couldn't be confirmed. The slide text names all six.
- **Drive speeds** come from current makers' pages (Seagate BarraCuda about 190 MB/s,
  Samsung 870 EVO 560 MB/s, Samsung 9100 PRO 14,800 MB/s), cited beneath the table.
- **Right to repair** became "Who gets to fix your device?" to fit; the FTC finding
  and the eight state laws are on the slide, company programs and the EU in `.more`.
- **Calculator** (added 2026-10-23): "Try it: how many discs?" follows the backup
  "Your turn," starting from Example 1 (100 GB on DVDs), with prompts for dual-layer
  DVDs and CDs. Its steps match the worked examples (`theme/calc.js`, kind `need`).
- **Lab** (added 2026-12-11): "Try it: pull the plug" sits before "From fast and small to
  slow and huge." Students open apps (copied from the vault to the workbench), change and
  save work, then cut the power and see what was lost and kept. It uses only the
  lecture's workbench/vault and volatile/non-volatile ideas (`theme/labs/plug.js`,
  `plug.css`, kind `plug`; `node --test tests/lab-plug.test.js`).
- Wording the research corrected: DDR generations "are notched differently" (no
  citation needed); "several" laws exclude consoles, not "most"; the hardware
  engineer's education is "typically a bachelor's degree."
- **Rebuilt around "does each student have their own answer to find?"** (added 2026-12-15;
  `docs/games.md`). The fixed "Your turn" became a `practice` widget with generated numbers
  (problem `need` in `theme/games/practice.js`; `node --test tests/game-practice-l04.test.js`):
  each student gets their own backup and disc or drive, and the named mistakes are rounding
  down, not matching units, and dividing the wrong way. The two multiple-choice checks are
  `{.check .reading-only}`, and so is "Try it: how many discs?", which covers the same ground
  as the practice: off the slides, still in the reading. "Try it: pull the plug" stays.
- **Game** (one added slide, "Play: Build It for the Client", after "Choosing parts, at a
  glance" and before the closing discussion): `::: {.game kind="build"}`
  (`theme/games/build.js`, `build.css`; `node --test tests/game-build.test.js`). Three generated
  clients say what they do and what they can spend, without naming a part. The student picks a
  processor family, RAM, storage, graphics and a spare copy, and hands the build over once.
  Every judgment is a line from this lecture: RAM against what is open at once, storage against
  what is saved, SSD for faster, quieter or tougher, a separate card for frames or AI math, ARM
  for battery life, x86 for old software, and the round-up method for the spare copy. To make
  the graphics rule a stated one, the GPU slide's second bullet now says built-in graphics "is
  enough for everyday work" and a card is "for heavy graphics and AI."
- The slides are now 42 with the title, 37 without the five glossary slides.

**AI update, December 2026.** Added one slide after the GPU slide, "An NPU is built to do AI
math while saving power," with an NPU glossary entry. Reading blocks: a model must fit in
memory (parameters x bytes, invented example), and dated NPU makers. NPU is beyond the exam.
Sources in `curriculum/data/ai-update-l04.yml`. Game and summary table unchanged.
