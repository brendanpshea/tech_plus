# Lecture 2 plan: Counting Like a Computer

Outline entry: `number-systems` · teaches Tech+ **1.2** (binary, decimal, hexadecimal,
octal) · reinforces 1.1 processing and storage · no exam acronyms · history: Leibniz's
binary arithmetic (1703) and Shannon's switches (1937) · philosophy: what is lost
between analog and digital? · career: digital forensics analyst.

Tech+ only asks students to *identify* notational systems, but the course goes a step
further and teaches conversion, which makes the systems make sense and feeds the
problem set's randomized numeric questions. Numbers belong in code-drawn diagrams and
real slide tables, not generated art, so this lecture leans on `diagrams/` and
Markdown tables; tables are also readable by screen readers, which images of tables
are not.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **G** generated
(new sheet), **P** photo found by a sub-agent, **T** a Markdown table on the slide.
A dash means the slide is deliberately text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Counting Like a Computer** | Title slide | G1 a hall of hanging lanterns, some lit, beside the title |
| 2 | Bell ringer | "We count in tens, probably because of our ten fingers. If you could invent a new way to count, what would you base it on, and why?" | - |
| 3 | Where we left off | Recap: the four jobs. Quick check: name the input, processing, output, and storage in a game console (two-column answer) | - |
| 4 | Learning outcomes | Explain why computers store everything as bits (1.2); describe place value in decimal, binary, octal, and hex (1.2); convert between binary and decimal (1.2); convert between hex and binary, and recognize where hex and octal appear (1.2) | - |
| 5 | **Part 1: Why binary?** | Section slide | - |
| 6 | A computer is built from billions of switches that are on or off | A transistor is a tiny switch; two states are easy to tell apart reliably, even with electrical noise, while ten voltage levels would blur | D1 one lantern dark (0) and one lit (1), labeled |
| 7 | A bit is one switch; eight bits make a byte | Bit = binary digit; a byte has 256 possible patterns (more in L03) | D2 byte lanterns, unlabeled |
| 8 | Binary arithmetic is older than computers *(history)* | Leibniz published binary arithmetic in 1703 and linked it to the hexagrams of the I Ching | P6 the 1703 publication's page with binary columns |
| 9 | Switches can do logic | Shannon's 1937 thesis showed that circuits of relays (electrical switches) can carry out logic, and so arithmetic: the bridge from binary math to machines | P7 an electromechanical relay |
| 10 | **Part 2: Place value** | Section slide | - |
| 11 | In decimal, each place is worth ten times the place to its right | 3,507 = 3×1000 + 5×100 + 0×10 + 7×1; base 10 uses digits 0–9 | D3 place-value diagram for 3507 in base 10 |
| 12 | Binary works the same way, with powers of two | Places 128, 64, … 1; base 2 uses digits 0 and 1 | D2 byte lanterns with place values |
| 13 | Binary to decimal: add up the places that are on | 01000001 = 64 + 1 = 65 | E byte lanterns 01000001, with values |
| 14 | Predict: what is binary 1010? | Reveal: 10, not "one thousand ten"; why notation needs a label | - |
| 15 | Decimal to binary: take the biggest power of two that fits, and repeat | 45: 32 fits (13 left), 8 (5 left), 4 (1 left), 1 → 00101101, as a step-by-step build | D2 byte lanterns 00101101, with values |
| 16 | Counting in binary is counting with only two digits | 0, 1, 10, 11, 100 …; like an odometer that rolls over at 1 instead of 9 | T decimal 0–15 beside binary |
| 17 | Check your understanding | Which decimal number does binary 1101 represent? | - |
| 18 | Discuss *(philosophy)* | "Think of something you've known both live and as a recording: a concert, a sunset, a friend's voice. What did the digital version leave out? Does it matter if no one can notice the difference?" | D4 a smooth wave beside its stepped digital version |
| 19 | **Part 3: Hexadecimal and octal** | Section slide | - |
| 20 | Hexadecimal is base 16, written 0–9 and A–F | Each place is worth 16 times the next; 2F = 2×16 + 15 = 47 | T the sixteen hex digits with their decimal and binary values |
| 21 | One hex digit stands for exactly four bits | 1010 1111 → A F; hex is a shorthand people use for binary | D2 byte lanterns grouped in fours, hex under each group |
| 22 | Hex is everywhere people read raw data | Web colors (#FF8800), MAC addresses (L10), memory addresses, error codes | D5 color swatches with their hex codes |
| 23 | Octal is base 8, three bits per digit | Digits 0–7; Linux file permissions such as 755 (L08) | D2 lanterns grouped in threes, octal under each group · T rwx table |
| 24 | The same number, four ways | 45 = 101101 (binary) = 55 (octal) = 2D (hex); prefixes 0b, 0o, 0x and subscripts | T comparison table |
| 25 | Check your understanding | What decimal value is hex 1A? | - |
| 26 | How to identify a number system | Only 0 and 1 → probably binary; 8 or 9 rules out octal; A–F means hex; 0x or # means hex; a bare "10" could be any base | - (exam tip box) |
| 27 | Career spotlight: digital forensics analyst | O*NET's tasks: duplicate and preserve digital evidence, investigate file systems, recover or decrypt seized data, write up findings. Job Zone Four (most hold a bachelor's degree); Bright Outlook. Pay and growth are for BLS's broader "Computer Occupations, All Other" ($116,580 median in 2025), and the slide must say so. O*NET's tasks never mention hex, so the link to this lecture is ours, phrased as such: examining a drive byte by byte means reading bytes, which tools display in hex | G2 a forensics analyst at work (literal) |
| 28 | Discuss | "Computers use base 2 because switches have two states. If we built computers from parts with three stable states, should they count in base 3? What would change?" | - |
| 29 | Exit ticket | One thing learned; one thing still muddy | - |
| 30 | Coming up next | Lecture 3: How Big? How Fast? | E aqueduct scene (s03) |
| 31 | **Review** | Section slide | - |
| 32–34 | Glossary | Bit, byte, binary, decimal · base, place value, digit · hexadecimal, octal, nibble · analog, digital | - |
| 35 | References | Leibniz 1703, Shannon 1938, O*NET | - |
| 36 | Image credits | | - |

Reading-version `.more` blocks: decimal to binary by repeated division by 2; counting
to 1,023 on ten fingers in binary; the Soviet Setun, a 1958 computer that counted in
base 3; why hex beats octal for 8-bit bytes.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 1.2 binary | 6–7, 12–17, 21 |
| 1.2 decimal | 11, 13, 15, 24 |
| 1.2 hexadecimal | 20–22, 24–26 |
| 1.2 octal | 23–24, 26 |

## Image work

**Existing (E):** `diagrams/byte-01000001-value` (slide 13), `scenes/s03-tr-throughput-aqueducts`
(slide 30).

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | A dark and a lit lantern labeled 0 and 1 | `byte_lanterns.py 01 --labels bits` (exists) |
| D2 | Byte lanterns: unlabeled, places, values; and grouped in fours (hex digit under each) and threes (octal digit under each) | `byte_lanterns.py` plus a new `--group N` option |
| D3 | Place-value diagram: digits, place values, products, sum, for any base | new `place_value.py` (also usable for hex and octal) |
| D4 | A smooth wave beside its sampled, stepped digital version | new `analog_digital.py` |
| D5 | Color swatches labeled with hex codes, including the course's own cyan and indigo | new `hex_colors.py` |

**Photos (P), for sub-agents:**

| ID | Slide | Looking for |
|---|---|---|
| P6 | 8 | Leibniz, "Explication de l'Arithmétique Binaire" (1703): a page showing the binary number columns |
| P7 | 9 | An electromechanical relay, or relay switching equipment (telephone exchange or early relay computer), close enough to see the switch |

**Data:** O*NET OnLine's summary for Digital Forensics Analysts (15-1299.06): tasks,
education and training, and the wage and outlook figures it reports, with the URL and
access date.

**Generated (G), sheet s07 (2×2)**, shared with the next two lectures so one generation
covers four tiles: G1 a lantern hall for the title (metaphor), G2 a digital forensics
analyst (literal Hero; demographics from `tools/draw_people.py --adults`), plus two
ride-alongs: the L03 career (broadcast, sound, and video technician) and an L04 title
scene (a desktop tower in cutaway showing its parts).

## Problem set

These slides supply the second half of `techplus_01_computers_and_counting.json`: 25
questions on number systems, heavy on `dynamic_numeric` (binary, hex, and octal
conversions), with an `npc_demo` scene converting a number to binary before a paired
conversion question. See `docs/problem-sets.md`.

## As built

`lectures/02-number-systems.qmd`, 46 slides (43 before the calculators below), over the usual 30–40 because conversions
confuse students and each got a full method, worked example, and practice (requested
after the first draft). Changes from the plan above:

- **Each conversion is taught in three steps:** a "How to" slide with numbered steps,
  a worked example as a step table (`::: {.steps}`, one row per click), and practice:
  - binary to decimal: 10110 and 11001010 worked; the 1101 check is the practice;
  - decimal to binary: 45 worked; "Your turn" converts 100;
  - hex to decimal: 7C and 1F4 worked; the 1A check is the practice;
  - binary to hex and back: 1011011 and 3E worked; octal works the same way in threes;
    "Your turn" covers 11010110 to hex, A7 to binary, and octal 644 to binary.
- **Counting 0–15** moved up, right after binary place value, before conversions.
- **Slide 18 split in two:** a perspective slide (the analog/digital diagram with the
  idea) and a separate discussion prompt.
- **P6** is the authentic 1703 printing (Mémoires p. 86, 727×979). The sub-agent
  first chose Gerhardt's 1863 reprint for its size; the slide shows the page at
  about 470 px, so the original wins. The I Ching link is in the slide text.
- **P7** is a later plug-in relay, not Shannon-era hardware; the slide presents it
  as how a relay works.
- **D5** became one color code split into its bytes (`hex-color-4CD3E6`), not a row
  of swatches: at slide size the swatch row left every label too small to read.
- **Octal** uses `--labels bits` (no place values), with a permissions table beside it.
- **Glossary** in three slides of five terms.
- `.more` cites Brusentsov and Ramil Alvarez (2011) for Setun, so that reference
  appears in the reading version only.
- **Calculators** (added 2026-10-23): "Try it: flip the bits" (a bit flipper, after
  the decimal-to-binary "Your turn"), "Try it: mix a color" (a hex color mixer, after
  "Hex is how people read raw data"), and "Try it: convert anything" (a converter
  among binary, octal, decimal, and hex, after the hex 1A check). Each follows the
  practice it supports, since the conversions are the skill. Their steps are the
  lecture's methods: place values, the subtract table, nibbles, and going through
  binary for pairs the lecture doesn't teach directly (`theme/calc.js`, kinds `byte`,
  `color`, and `base`; `tests/calc.test.js`).

- **Game** (one added slide, "Play: The Lantern Vault", before the closing discussion):
  `::: {.game kind="vault"}` (`theme/games/vault.js`; `node --test tests/game-vault.test.js`).
  Eight lanterns are the bits of one byte. Nine generated locks in three levels: decimal
  clues with two or three lanterns lit and the place values shown; hex pairs with the place
  values hidden; then one color byte, one octal number, and one decimal number from 128 up.
  The student sets the lanterns and tries the lock; a wrong try costs one of three lives, and
  the steps appear only after the try. Each play has a game code. The design rules are in
  `docs/games.md`.
- **Rebuilt around "does each student have their own answer to find?"** (`docs/games.md`). The
  two fixed "Your turn" slides became `practice` widgets with generated numbers
  (`theme/games/practice.js`; `node --test tests/game-practice-l02.test.js`): binary to decimal
  and decimal to binary in Part 2, hex to decimal and binary to hex in Part 3, placed right
  after the worked examples they practice. Hex to binary and octal to binary are a
  reading-only practice slide, and the vault asks for both. Binary and hex answers are typed
  as digits and matched exactly. The fixed "convert 100" answer is kept in the reading as
  "Worked example: 100 to binary". Off the slides, still in the reading (`.reading-only`): the
  two multiple-choice checks, "Predict: what is binary 1010?", "Try it: flip the bits", and
  "Try it: convert anything". "Try it: mix a color" stays on the slides. The lecture is 39
  slides without the glossary (it was 43). The table above keeps its old numbering.

For the problem set, the worked examples set the method students have seen: the
table method for decimal to binary (repeated division is in `.more` only), place
values for binary and hex to decimal, and grouping for hex and octal.

**Match the color.** "Try it: mix a color" is now reading-only; its slide is "Your turn: match the
color" (`theme/games/match.js`). The page shows each student a random color, they type a hex code,
and it says for red, green, and blue separately whether the byte is too low, too high, or close
enough (within 8). Slide count is unchanged.
