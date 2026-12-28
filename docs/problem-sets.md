# Problem sets: workflow

The course's practice problems are question sets for
[Loop of the Recursive Dragon](https://github.com/brendanpshea/LotRD) (LotRD), the
quiz-RPG, delivered to students through D2L as SCORM packages. Lectures don't link to
them. This page is the course-side workflow; LotRD's
[`question_sets/WRITING_GUIDE.md`](https://github.com/brendanpshea/LotRD/blob/main/question_sets/WRITING_GUIDE.md)
is the authority on question types, schemas, and quality rules. Read it first.

## The plan: 13 sets, two lectures each

Set *N* covers lectures 2*N*−1 and 2*N*, in the order of
[`curriculum/outline.yml`](../curriculum/outline.yml). Each set has **50 questions,
25 per lecture**, plus two to four teaching scenes. Set 13 covers only the last lecture,
so it has 25. Set files live in LotRD as
`question_sets/techplus_NN_<slug>.json`, under the catalog topic
**"Computing Concepts (Tech+)"**. The slugs below are proposals until each set is written.

| Set | Lectures | File | Status |
|---|---|---|---|
| 1 | L01 What Is a Computer? · L02 Counting Like a Computer | `techplus_01_computers_and_counting.json` | Done (50) |
| 2 | L03 Units of Measure · L04 Inside the Box | `techplus_02_measuring_and_inside_the_box.json` | Done (50) |
| 3 | L05 Ports and Connectors · L06 Peripherals and Troubleshooting | `techplus_03_ports_peripherals_troubleshooting.json` | Done (50) |
| 4 | L07 Operating Systems · L08 Files, Processes, and the Command Line | `techplus_04_operating_systems.json` | Not started |
| 5 | L09 Software at Work · L10 How Networks Communicate | `techplus_05_software_and_networks.json` | Not started |
| 6 | L11 Network Hardware and Internet Service · L12 The Web and Your Browser | `techplus_06_network_hardware_and_web.json` | Not started |
| 7 | L13 Building a Small Wireless Network · L14 Network Storage and the Cloud | `techplus_07_wireless_and_cloud.json` | Not started |
| 8 | L15 How AI Works · L16 Programming Languages | `techplus_08_ai_and_languages.json` | Not started |
| 9 | L17 Variables, Data Types, and Decisions · L18 Loops, Arrays, Functions, and Objects | `techplus_09_logic_and_structure.json` | Not started |
| 10 | L19 Data as an Asset · L20 Why Databases? | `techplus_10_data_and_databases.json` | Not started |
| 11 | L21 Inside a Database · L22 Living with AI | `techplus_11_database_structures_and_living_with_ai.json` | Not started |
| 12 | L23 Security Foundations · L24 Threats and Defenses | `techplus_12_security_and_threats.json` | Not started |
| 13 | L25 Privacy and Encryption | `techplus_13_privacy_and_encryption.json` | Not started |

If lectures are reordered in the outline, the pairs move with them; regenerate this
table from the outline before writing the next set.

## Writing a set

1. **Gather the lecture's inputs.** The lecture `.qmd` (its slides, glossary, checks,
   and `.more` blocks), its plan in `lectures/plans/`, and its outline entry: the Tech+
   items it teaches (`primary`), its acronyms, and its perspectives. Questions test
   what the lecture teaches, in the lecture's words.

2. **Draft 25 questions for the lecture,** appended to the set file in LotRD. Write
   the first lecture's half first; the second half is appended when its lecture
   exists. Within each half, order questions by concept (the lecture's order) and
   from easier to harder, never by type.

3. **Register the set** the first time: add the file to `question_sets/index.json`
   and an entry to `question_sets/catalog.json` under "Computing Concepts (Tech+)",
   with a `title`, `description`, an `intro` (a story and at least three
   objectives), and `question_count`. Update `question_count` (and the objectives)
   whenever questions are added; the tests require the count to match.

4. **Run LotRD's tests** from the LotRD clone:

   ```text
   node --test tests/data.test.js tests/finishable.test.js
   ```

   Sets named `techplus_*` are held to LotRD's audit standard (the
   `MEETS_AUDIT_STANDARD` pattern in `tests/data.test.js`), so the suite enforces the
   type mix, scene pairing, catalog intro, and distractor rules below.

5. **Check coverage** from this repository:

   ```text
   python tools/check_problem_sets.py
   ```

   It lists, for each set, which of its lectures' Tech+ items the questions test and
   which they don't yet, and flags any tag that names no real item.

6. **Review the set by hand** against the checklist below. The tests catch the
   mechanical problems; only reading catches a distractor that is wrong about the
   wrong topic.

7. **Package and deliver** once a set is complete. LotRD builds D2L packages with
   `python SCORM/build.py SCORM/editions/<edition>.json`, which runs the whole test
   suite first. Add each finished set to this course's edition,
   `SCORM/editions/techplus_singles.json`, which builds one package per set
   (`lotrd-tp-01-computers-and-counting-scorm.zip`, ...) into `SCORM/dist/`.

8. **Commit in LotRD and push.** These sets go straight to `main`; the repository's
   pre-push hook runs the full suite.

## Standards for every set

**From LotRD's audit standard** (enforced by the tests):

- At least 30% of questions are repeat-resistant: `dynamic_numeric`, `cloze`,
  `ordering`, `code_trace`, `code_line`. For a 25-question half, that is eight.
- No six questions of one type in a row.
- At least one `npc_demo` teaching scene per set, each immediately followed by a
  question. (That the question uses the scene's idea with different surface details is
  ours to check; how many scenes to write is a course convention, below.)
- Single-answer multiple choice has exactly three distractors; select-all questions
  vary their shape (no one `correct/incorrect` count over half of them).
- No fill-in answer appears in its own stem; typed answers fit in 12 characters.
- A catalog intro with a story and at least three objectives.

**Course conventions:**

- **Tag every question** with `"tech_plus": [...]`, the outline's item paths (for
  example `"2.1/iot/vehicles"`). Tag the most specific items the question actually
  tests; tag a whole objective (`"1.1"`) only when the question covers all of it.
  Questions on history, philosophy, ethics, or careers carry no tag.
- **Cover every Tech+ item the lecture teaches**, and its acronyms, somewhere in its
  25 questions. `tools/check_problem_sets.py` shows the gaps.
- **Vary surface features from the lecture.** A lecture check about a fitness
  tracker becomes a set question about a robot vacuum; don't reuse slide examples
  verbatim.
- **Use correct terms, not exam typos.** Where CompTIA's materials are wrong (for
  example "Wireless Protected Access" for Wi-Fi Protected Access, or Tbps as
  terabytes), the question uses the correct form; see the corrections in
  [`curriculum/acronyms.yml`](../curriculum/acronyms.yml).
- **No real people in scenarios.** Historical facts may name people, as the lecture
  does; invented scenarios use roles or neutral names.
- **Distractors are wrong about the right topic.** Each one should be a real
  confusion (input mistaken for processing, memory for storage), never an off-topic
  filler. Keep the key the longest option only about a quarter of the time, and keep
  *always, never, forever, entirely, exclusively, every, all, none, only, must,
  cannot* out of distractors.
- **Feedback teaches.** Say why the answer is right and what each tempting wrong
  answer confuses it with.
- **Scenes teach procedures, the basic ones first.** Give a scene to each procedure
  the half's numeric, ordering, or tracing questions rely on, including the most basic
  one (reading binary before writing it), not just the hardest. Use different numbers
  from the paired question, say every term the paired question uses, and end by
  checking the answer where a check exists (80% of 350 is 280). That comes to about
  two or three per lecture; coverage, not count, is the test.
- **Numeric questions are applied.** Keep one or two bare conversions per half for
  fluency, ideally right after their scene. Put the rest in a situation (a spec
  sheet, a plan, a product listing), some with a detail that doesn't matter, so
  choosing the numbers is part of the problem. State the units and any rounding in
  the stem.
- **Review earlier lectures.** Each half includes two or three questions that use an
  earlier lecture's skill in this lecture's setting, as set 3's USB copy time reuses
  Lecture 3's download math. Tag them with the earlier Tech+ items too. They count
  toward the 25.
- **Tickets stand alone.** From Lecture 7 on, lectures that reinforce objective 1.4
  include a troubleshooting ticket. A ticket's questions may follow a scene that sets
  it up, but LotRD's reviews show each question by itself, so each one restates what it
  needs: the device, the symptom, and what's been tried.
- **Show a picture when seeing is the skill.** Any question can carry a `figure`: a
  photo or diagram shown below the question, with alt text and a credit (LotRD's
  writing guide, "Pictures in Questions"). Export a course image with
  `python tools/export_figure.py <image> <name>` (add `--own` for the course's own
  diagrams and art). It writes `figures/techplus/<name>.webp` in LotRD, resized under
  200 KB, with its credit file filled from the photo's `.yml`. The alt text describes
  what a student would see (a slot with two cut corners) and never names the answer,
  and a diagram whose labels give the answer away can't be that question's picture.
- **Pick the mentor by subject** for teaching scenes (ids from LotRD's
  `assets/npcs.json`):

  | Mentor (`npc`) | Lectures |
  |---|---|
  | Ada (`ada`): core computing and architecture | L01–L06, L19 |
  | Tariq (`tariq`): operating systems, networking, the web | IoT in L01, L07–L14 |
  | Nia (`nia`): control flow, tracing, algorithms | L16–L18 |
  | Zoya (`zoya`, they/them): collections and objects | L18 |
  | Kaelen (`kaelen`): databases | L20–L21 |
  | Omu (`omu`): AI and ethics | L15, L22 |
  | Val (`val`): security and cryptography | L23–L25 |

**Target mix for 25 questions** (adjust to the material): about 11–13 multiple
choice (some select-all), 2–3 fill-in, 2–3 matching, 2–3 cloze, 2–3 ordering, and
2–3 dynamic numeric, plus a teaching scene for each procedure (about two or three).
Numeric lectures (number systems, units, storage math) lean on `dynamic_numeric`;
descriptive ones lean on cloze and ordering to reach the 30%.

## Question types for the later lectures

LotRD already supports every type below; sets 1–3 haven't needed the code and query
types. These are starting points, to adjust once each lecture exists.

| Lectures | Lean on |
|---|---|
| L07–L08: operating systems; files, processes, and the command line | `code_line` for typing a command; ordering for a sequence (startup, an install); tickets |
| L09–L14: software, networks, the web, wireless, the cloud | ordering for a path or a setup; matching; numeric review of Lecture 3's throughput and transfer math; tickets; picture questions (ports, devices, network diagrams) |
| L16–L18: programming | `code_trace` (what does this pseudocode print?); ordering as Parsons problems (put the lines in order); `code_line`; `code_write` sparingly, since Tech+ tests concepts rather than coding |
| L19: data as an asset | matching, cloze, select-all |
| L20–L21: databases | `sql_write`, graded against a real database; `code_trace` on a query's result |
| L15, L22: AI | scenario multiple choice, select-all, cloze |
| L23–L25: security, threats, privacy, and encryption | numeric questions on password strength (how many passwords a length and character set allow); ordering; matching threats to defenses |

**Pictures in questions** arrived in LotRD on 2026-10-28: files and photos (set 3's
graphics-card and port-icon questions), and diagrams written as Graphviz source in
the question itself, drawn by LotRD's `tools/render_figures.py` (set 3's
printer-ticket scene opens with the six steps drawn that way). **Review packages**
need no new feature: an edition file can offer several sets in one package (LotRD's
`SCORM/editions/computing_1_3.json` does), so midterm and final review packages are one
file each. Students still pick one set at a time; a review that mixes questions from
several sets would have to be written as a set of its own.

## Set 1: what was built

`techplus_01_computers_and_counting.json` holds 50 questions and 4 teaching scenes.

**Lecture 1 half** (25 questions, 2 scenes): 8 single-answer and 3 select-all
multiple choice, 3 fill-in, 3 matching, 3 cloze, 3 ordering, and 2 dynamic numeric
(32% repeat-resistant). Ada walks through the four jobs of a video doorbell before a
question about a robot vacuum, and Tariq tests whether a refrigerator is "smart"
before a question on which devices are IoT. Every Lecture 1 Tech+ item is tagged by
at least one question; the brain-as-computer and history questions are untagged on
purpose.

**Lecture 2 half** (25 questions, 2 scenes): 7 dynamic numeric, 4 cloze, 2 ordering,
7 single-answer and 2 select-all multiple choice, 2 matching, and 1 fill-in (52%
repeat-resistant). The numeric questions randomize every conversion the lecture
teaches: binary to decimal (6-bit and full bytes), decimal to binary, hex to decimal,
hex to binary, binary to octal, and how many patterns n bits make. Ada builds 37 in
binary with the lecture's table method before a "decimal to binary" question, and
turns hex 5D into bits before a "hex to binary" question. The Shannon and
analog-recording questions are untagged.

**Answers in other bases.** A `dynamic_numeric` answer must be a number, so a
question that wants binary or octal digits reads them as a decimal number
(`fromBase(bits, 10)`): the student types `100101`, and leading zeros don't matter.
Those questions set `"allow_expression": false`, since an expression box would accept
helper calls such as `toBin(37)`. Answers with hex letters can't be randomized this
way, so binary-to-hex is a fill-in with a fixed byte.

## Set 2: what was built

`techplus_02_measuring_and_inside_the_box.json` holds 50 questions and 4 teaching
scenes, all with Ada, built in one pass after both lectures were drafted.

**Lecture 3 half** (units of measure): 8 dynamic numeric, 8 single-answer and 1
select-all multiple choice, 2 each of ordering, matching, cloze, and fill-in (48%
repeat-resistant). The numeric questions cover every conversion the lecture teaches:
bytes to bits, GB and MB both ways, how many photos fit on a card, a drive's size in
GiB, Mbps to MB/s, download times, and MHz to GHz. Scenes: how many songs fit on a
card (before the photos question) and a download time (before the randomized one).
Throughput units are case-sensitive in the cloze, since Mbps and MBps differ.

**Lecture 4 half** (inside the box): 10 single-answer and 2 select-all multiple
choice, 3 matching, 3 cloze, 2 ordering, 2 fill-in, and 3 dynamic numeric (32%
repeat-resistant). Scenes: choosing a drive for a job (before the photographer's
archive question) and how many discs a backup needs (before the randomized backup
question). ESD, ENIAC, and the FTC's right-to-repair report are untagged on purpose.

Lesson from this set: the length check (key longest no more than about a quarter of
the time) failed at first, 10 of 18. Write the right answer first, then make at least
one distractor as long as it, rather than trimming afterward.

## Pass over sets 1–3 (2026-10-28)

A review found two gaps, fixed by a pass script kept in the local LotRD clone,
`audits/techplus_01-03_2026-10/tp_pass.py` (LotRD doesn't track `audits/`):

- **Scenes taught the harder procedure and skipped the basic one** the numeric
  questions lean on. Four scenes were added, each just before its paired question and
  on different numbers from it:
  - reading binary as a number, and reading a hex color (set 1);
  - where a "1 TB" drive's gigabytes go (set 2);
  - sizing a UPS backward from its load (set 3).

  The sets now have 6, 5, and 5 scenes.
- **About a third of the numeric questions were bare conversions.** Eight now sit in
  a practical situation, some with a detail that doesn't matter (a clip's length, a
  processor's cores), so the student has to choose what to convert:
  - a smart bulb's brightness byte;
  - a hex color's green;
  - Linux permissions in octal;
  - a plain-text note;
  - an upload in MB;
  - a project folder in GB;
  - a game launcher's MB/s;
  - a spec sheet's clock speed.

  One plain binary-to-decimal drill stays, as fluency practice right after its scene.

## Set 3: what was built

`techplus_03_ports_peripherals_troubleshooting.json` holds 50 questions and 4 teaching
scenes, all with Ada, built in one pass after both lectures were drafted. It passed
LotRD's tests on the first run, because the build script checks the audit rules itself
before writing: banned words in distractors, how often the key is the longest option
(2 of 23 single-answer questions here), select-all shapes, runs of one type, and the
repeat-resistant share of each half.

**Lecture 5 half** (ports and connectors): 11 single-answer and 2 select-all multiple
choice, 3 matching, 3 cloze, 2 ordering, 1 fill-in, and 3 dynamic numeric (32%
repeat-resistant). The numeric questions:
- a file copy's best-case time at a USB speed;
- a USB speed in MB/s;
- a display's minimum bandwidth (pixels × 24 × frames per second), rounded to one
  decimal place.

Scenes follow Lecture 5's three checks:
- a VGA projector, whose video clip would play silently (signal), before a party TV
  with no sound;
- whether 4K at 60 fits HDMI 1.4 (speed), before the randomized bandwidth question,
  which never uses 60 frames per second.

One applied question gives a monitor's needs and both links' speeds, and asks which
cable, with the two-thirds rule deciding. The EU common-charger law and eSATA questions
are untagged on purpose.

**Lecture 6 half** (peripherals and troubleshooting): 12 single-answer and 1 select-all
multiple choice, 3 matching, 3 cloze, 3 ordering, 1 fill-in, and 2 dynamic numeric
(32% repeat-resistant). The numeric questions size a UPS both ways: the most a rating
should carry at 80%, and the smallest rating for a given load. Scenes:
- a shared drive's catch (exFAT), before a video club's SSD;
- a printer ticket walked through steps 1 to 3, before a "which step comes next?"
  question about a webcam permission.

Two orderings apply the six steps to new tickets (a mouse whose receiver stayed in the
old dock), and one matching maps each step to an action on a projector ticket. The
"bug" history, scientific-method, and confirmation-bias questions are untagged on
purpose.
