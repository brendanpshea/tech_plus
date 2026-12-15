# Lecture 6 plan: Setting Up Peripherals, and Fixing Them When They Break

Outline entry: `peripherals-and-troubleshooting` · teaches Tech+ **2.4** devices (printer,
scanner, keyboard, mouse, webcam, external drive, speakers/headset, displays: smart TV,
projector, monitor; UPS), plug and play vs. driver installation, and other required
steps; and **1.4**, the troubleshooting method · reinforces 2.5 (ports, display
connectors, mirroring and casting) · acronym UPS · history: the first computer "bug,"
a moth in the Harvard Mark II logbook (1947), Grace Hopper, and the myth around it ·
philosophy: troubleshooting as the scientific method · career: computer support
specialists (BLS). IP-based peripherals and web-based configuration (2.4) wait for the
wireless lecture, after IP addresses are taught.

The driving question, "The printer worked yesterday. Where do you start?", is posed on
slide 5 and answered by the worked example on slide 28. The lecture's spine: **setting
a device up and fixing it are the same habit**: check what should be true (it fits, it
has power, it has a driver, its settings are right), test one thing at a time, and
write down what you found. Part 1 builds the checklist for a working device; Part 2
turns it into CompTIA's six-step method.

Two procedures get the method → worked example → "Your turn" treatment:
1. **Setting up a peripheral** (fit, connect, driver, other steps, test): a USB printer
   worked; an external drive shared by a Windows laptop and a Mac as the "Your turn."
2. **The six-step troubleshooting method**: the printer worked yesterday; "Your turn"
   puts a headset problem's actions in order; the troubleshooting ticket (a second
   monitor showing "No signal") reuses Lecture 5.

Two threads add depth without new procedures: **how a device talks to the computer**
(plugging in starts a conversation: the device sends its IDs and class, written in
Lecture 2's hex, and the OS picks a driver), and **what AI changes in troubleshooting**
(it can research a problem, but someone still has to test the theory).

This is the first lecture with a troubleshooting ticket (`{.ticket}`). Later lectures
that list 1.4 under `reinforces` each get one.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **T** a Markdown table on the slide. A dash means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Setting Up Peripherals, and Fixing Them When They Break** | Title slide | E s03 printer bug |
| 2 | Bell ringer | "Think of the last time a device stopped working. What did you try first?" | - |
| 3 | Where we left off | Recap: a port, a connector, and a standard are different things. Quick check: a USB-C port won't run a monitor; name one reason. Which connector carries video and sound to TVs? (the port doesn't support video, or the cable doesn't; HDMI) | - |
| 4 | Learning outcomes | Explain how a device gets a driver: plug and play vs. driver installation (2.4); set up common peripherals, including the steps after the driver (2.4); explain what a UPS does and how to size one (2.4); apply the six-step troubleshooting method, with or without AI's help (1.4); connect troubleshooting to the scientific method | - |
| 5 | Think about it | "The printer worked yesterday. Today it won't print. Where do you start?" Write your first three moves; answered on slide 28 | - |
| 6 | **Part 1: Setting Up Peripherals** | Section slide | - |
| 7 | Most devices set themselves up: plug and play | The OS recognizes a new device and loads a driver for it. Many devices follow a standard USB device class (keyboards, mice, flash drives, webcams, headsets), so one built-in driver fits every brand | D3 `sprite_row.py`: keyboard, mouse, webcam, headset, flash drive |
| 8 | Plugging in starts a conversation | The computer asks the device who it is; the device answers with its maker's ID, its product ID, and its class; the OS matches them to a driver. Windows writes the IDs in hex (Lecture 2): a Logitech receiver (Lecture 5's RF mouse) is `USB\VID_046D&PID_C52B` | D1a `device_talk.py --part handshake` |
| 9 | A driver translates between the OS and the device | Out: "print this page" becomes a print job, then the printer's own commands. In: a keyboard's own small chip sends a code for the key, and the driver and OS turn it into a letter in the app. Drivers come with the OS, through its updates, or from the maker's website, never from a random download site | D1b `device_talk.py --part stack` |
| 10 | Plug and play, or a driver to install? | Table: device · usually · why. Keyboard, mouse, webcam, headset, external drive: plug and play. Printer, scanner: often the maker's driver or app for every feature. Graphics card (Lecture 4): the maker's driver | T |
| 11 | Check your understanding | A new USB mouse works seconds after you plug it in. What did the computer learn from it? (its class, so a standard driver fits) | - |
| 12 | The driver isn't the last step | Other required steps, by device: printer (paper, ink or toner, set as default, test page); scanner (its scan app); webcam (allow camera access in privacy settings); speakers and headsets (choose the output device); external drive (format for the computers that will use it; eject before unplugging); displays (next slide) | T |
| 13 | Monitors, projectors, and smart TVs | Monitor: resolution and refresh rate. Projector: choose the input source, focus, keystone. Smart TV: the right HDMI input, or casting (Lecture 5). Duplicate or extend with Windows key + P | E props `monitor` |
| 14 | How to set up a peripheral | 1. Check it fits: port, connector, standard (Lecture 5), and your OS. 2. Connect it, and power it. 3. Let the OS find a driver, or install the maker's. 4. Do the device's other steps. 5. Test it | - |
| 15 | Worked example: a USB printer | `.steps` table through the five steps, ending with a test page | T `.steps` |
| 16 | Your turn | An external drive must work on a student's Windows laptop and the library's Mac. Walk the five steps; the catch is step 4: format it as exFAT, which both can read and write; eject before unplugging. Answer in `.answer` | - |
| 17 | A UPS keeps the power on long enough to save your work | An uninterruptible power supply: a battery and surge protection. When the power fails it switches to battery for minutes, not hours. Battery outlets vs. surge-only outlets; a USB cable lets the computer shut itself down. Sizing in one line: add up the watts of what plugs into the battery outlets, and choose a UPS rated above that, with headroom. Rated in VA and watts; compare watts | D5 `ups_outlets.py` |
| 18 | Discuss | "Have you ever fixed something by restarting it? Why might that work, and what doesn't it tell you?" | - |
| 19 | **Part 2: Troubleshooting** | Section slide | - |
| 20 | Why a problem is called a "bug" *(history)* | 9 September 1947: Harvard Mark II operators taped a moth into the logbook, "First actual case of bug being found." "Bug" already meant a fault (Edison used it in 1878); Grace Hopper told the story for decades, but the moth wasn't the origin of the word. The logbook is at the Smithsonian | E s01 moth logbook (P22 later) |
| 21 | Troubleshooting takes six steps | CompTIA's method: identify the problem; establish a theory of probable cause; test the theory; plan and implement; verify full functionality; document. A failed test loops back to a new theory | D2 `troubleshooting_flow.py` |
| 22 | Step 1: Identify the problem | Gather information: ask the user, duplicate the problem, ask what changed, take one problem at a time | D2 `--highlight 1` |
| 23 | Steps 2 and 3: Theorize, then test | Question the obvious: power, cables, the right input, paper. Research the maker's knowledge base and the error code (Lecture 2's hex codes). Test: confirmed means plan the fix; not confirmed means a new theory, or escalate | D2 `--highlight 2,3` |
| 24 | Steps 4 to 6: Fix, verify, document | Plan the fix and its side effects (back up first, get permission); verify the whole system works and prevent a repeat; document what you found, did, and learned | D2 `--highlight 4,5,6` |
| 25 | AI can research a problem; it can't test the theory | Chatbots and AI assistants now answer first-line questions and help support staff search: in one large study, an AI assistant made support agents more productive, newer agents most (the research's figures). But AI can state wrong answers with confidence, and a company answers for what its chatbot says (Air Canada, 2024). An AI's answer is a theory: test it (step 3). Don't paste passwords or personal data into a chatbot | - |
| 26 | Troubleshooting is the scientific method *(philosophy)* | A theory is a hypothesis, a test is an experiment, and one change at a time keeps the result clear. Confirmation bias: testing only what you expect. Feynman: "The first principle is that you must not fool yourself" (if the research confirms the quote) | - |
| 27 | Check your understanding | Which step is this? Scenario statements matched to steps (e.g., "You print a test page from two apps after replacing the cable": verify) | - |
| 28 | Worked example: the printer worked yesterday | `.steps` table through the six steps (the printer shows "offline"; what changed: it was moved; the obvious theory: its USB cable is loose; test; reseat; print from two apps; note it in the ticket). Answers slide 5 | T `.steps` |
| 29 | Your turn | Put six actions for a headset that makes no sound in order; answer in `.answer` | - |
| 30 | Troubleshooting ticket | "My second monitor says 'No signal.'" Which step first, and what's the obvious theory? (identify; then question the obvious: the monitor's input source, the cable, a USB-C port without video, extend vs. duplicate) | - |
| 31 | Career spotlight: computer support specialists | BLS: what they do; education varies; median pay $62,890 (May 2025); projected −3% (decline), 2025–35. "Why here": AI now takes some first-line questions (only as far as the research supports) | E s03 support specialist |
| 32 | Discuss | "Think of advice you followed, from a video, a forum, or an AI chatbot, that turned out to be wrong. How did you find out? How do you decide what to trust when you can't test it yourself?" | - |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 7: What an Operating System Does. "Your phone, your laptop, and your car all run an OS. What is it doing for you?" | D4 `sprite_row.py`: smartphone, laptop, game console |
| 35 | **Review** | Section slide | - |
| 36–38 | Glossary | Plug and play, driver, device class, vendor and product ID, default device · UPS, VA, surge protection · troubleshooting method, theory of probable cause, escalate, knowledge base, verify, document, bug | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides, the top of the template's 30–40.

Reading-version `.more` blocks: why restarting fixes so much (memory cleared, a stuck
process ended), and why it isn't a diagnosis; where Windows shows drivers and hardware
IDs (Device Manager, described in words, not a screenshot); why exFAT and not NTFS or
APFS for a shared drive; UPS designs (standby, line-interactive, online) and what not
to plug into battery outlets, if the research supports it; the full Mark II logbook
story and what Hopper said about it; the AI-in-support study's details.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.4 devices: printer | 9, 10, 12, 15, 28 |
| 2.4 devices: scanner | 10, 12 |
| 2.4 devices: keyboard, mouse | 7–11 |
| 2.4 devices: web camera | 7, 10, 12 |
| 2.4 devices: external drive | 7, 10, 12, 16 |
| 2.4 devices: speakers/headset | 7, 10, 12, 29 |
| 2.4 devices: display (smart TV, projector, monitor) | 12, 13, 30 |
| 2.4 devices: UPS | 17 |
| 2.4 installation: plug-n-play vs. driver | 7–11, 14–15 |
| 2.4 installation: other required steps | 12–16 |
| 1.4 identify the problem | 21–22, 28, 30 |
| 1.4 theory of probable cause (question the obvious; research) | 21, 23, 25, 28, 30 |
| 1.4 test the theory | 21, 23, 25, 28 |
| 1.4 plan of action, implement | 21, 24, 28 |
| 1.4 verify, preventive measures | 21, 24, 27, 28 |
| 1.4 document | 21, 24, 28 |
| Reinforces 2.5 (ports, display connectors, mirroring and casting) | 3, 8, 13, 14, 30 |

Acronyms by slide: UPS 17. (VA, volt-amperes, is defined on slide 17 but isn't on
CompTIA's list.)

## Image work

**Existing (E):** `scenes/s03-br-printer-bug` (1), `scenes/s01-bc-moth-logbook` (20),
`scenes/s03-bl-support-specialist` (31); props `keyboard`, `mouse`, `webcam`, `headset`,
`flash-drive`, `printer`, `monitor`, `laptop`, `desktop-tower`, `smartphone`, `game-console`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1a | Plugging in starts a conversation: a computer asks "Who are you?"; a device answers with its vendor ID, product ID, and class; the OS loads a matching driver | new `device_talk.py --part handshake` |
| D1b | A driver translates: an app, the OS, and a driver in layers, with a print job going down to a printer and a keypress coming up from a keyboard | new `device_talk.py --part stack` |
| D2 | The six-step method as a flow, with the loop from a failed test back to a new theory; `--highlight` for slides 22–24 | new `troubleshooting_flow.py` |
| D3 | Plug-and-play devices: keyboard, mouse, webcam, headset, flash drive | existing `sprite_row.py` |
| D4 | Devices that run an OS, for "Coming up next": smartphone, laptop, game console | existing `sprite_row.py` |
| D5 | A UPS between the wall and a computer: battery-and-surge outlets (computer, monitor) and surge-only outlets, with the USB cable for shutdown | new `ups_outlets.py` |

**Photos (P), deferred:** this session's network policy blocks Wikimedia Commons, so no
photo can be downloaded. D5 replaces the UPS photo (P21); the history slide uses the
existing moth-logbook art. **P22**, the Mark II logbook page with the taped moth (the
U.S. Naval History and Heritage Command's photo), can be added beside it once
`commons.wikimedia.org` and `upload.wikimedia.org` are allowed.

No operating-system screenshots: Device Manager, hardware IDs, and the camera privacy
setting are described in words.

**Generated (G):** none needed.

**Data (research files):**
- `curriculum/data/first-bug.yml`: the logbook's date and wording, who found and taped
  the moth, Hopper's role and what she said, Edison's 1878 "bugs," where the logbook is.
- `curriculum/data/peripheral-setup.yml`: plug and play and drivers (Microsoft, Apple),
  USB device classes, enumeration and vendor/product IDs (USB-IF, Microsoft), a real
  example ID, where drivers come from, camera permissions, choosing an audio device,
  exFAT for Windows and Mac, ejecting drives, printer setup steps, projector input and
  keystone, smart TV input.
- `curriculum/data/ups.yml`: what a UPS does (APC, Eaton, CyberPower), VA vs. watts,
  battery vs. surge-only outlets, typical runtimes, shutdown software, sizing and any
  maker's headroom guidance, what not to plug into battery outlets, battery life.
- `curriculum/data/troubleshooting.yml`: CompTIA's six steps (from `objectives.yml`),
  the Feynman quote and its source, sources on the scientific method and confirmation
  bias, and why restarting helps.
- `curriculum/data/ai-support.yml`: the study of AI assistants in customer support,
  Moffatt v. Air Canada (2024), NIST's definition of confabulation, advice on keeping
  sensitive data out of chatbots, examples of AI support tools, and BLS's outlook text
  for support specialists.
- Career: `bls-computer-it-occupations.yml` already has the pay and outlook (accessed
  2026-10-22).

All of this session's research comes from search-result summaries (no page could be
opened), recorded as `read_via: websearch_summary`, like `display-bandwidth.yml`.

## Problem set

These slides supply the second half of set 3, `techplus_03_ports_peripherals_troubleshooting.json`,
written together with Lecture 5's half: 25 questions plus one or two scenes with Ada.
Ordering questions put the six steps (and a scenario's actions) in order; matching pairs
devices with their other required steps; multiple choice covers plug and play vs.
driver installation, what a device reports when plugged in, the UPS, "which step is
this?" scenarios, and treating an AI's suggestion as a theory to test; cloze covers the
method's wording. Scenes: Ada works a printer ticket before a paired "which step comes
next?" question, and sets up a shared drive before an exFAT question. Once both halves
exist, set 3 is complete (50) and goes into the SCORM edition.

## Decisions (2026-10-23)

1. **UPS:** one slide, with sizing as a single line; no calculator.
2. **Device coverage:** the two tables plus a printer worked example and a shared-drive
   "Your turn" are enough.
3. **Added:** a slide on how a device talks to the computer (slide 8, with slide 9
   extended), and one on AI in troubleshooting and support (slide 25), with the closing
   discussion on AI. "Setup and fixes at a glance" was cut to stay at 40.
4. **No OS screenshots.**

## As built

`lectures/06-peripherals-and-troubleshooting.qmd`, 40 slides, titled **"It Worked
Yesterday"** (a short deck title like Lectures 2–5; the five-line outline title pushed
the date off the title slide). Lecture 5's "Coming up next" uses the new title.
Changes from the plan:

- **UPS** is one slide, "A UPS buys time to shut down safely" (the research says
  shutdown time, not working time: a small UPS runs 2–9 minutes). Its sizing line uses
  the makers' own rule, stay under about 80% of the rating (Eaton, APC); VA vs. watts,
  runtime, laser printers, and battery life are in `.more`. D5 (`ups_outlets.py`)
  replaces the UPS photo.
- **How devices talk:** slide 8 uses Microsoft's documented example ID,
  `USB\VID_045E&PID_078E` (045E is Microsoft's vendor ID); the planned Logitech receiver
  ID (C52B) appears only in user forums. "Class codes," not "class": many devices
  declare their class in an interface descriptor.
- **Printers:** current Windows prefers its built-in printer driver; the maker's app
  adds extras, and older models may need the maker's driver (the plan said "often the
  maker's driver").
- **The method:** Tech+ objective 1.4 has no "new theory or escalate" branch (that's A+
  wording), so the loop in D2 and on slide 23 is the course's own, not cited to CompTIA.
- **History:** "operators" found the moth (NHHC); Hopper "often told the story"
  (sources disagree on whether she was there, so the slide doesn't say); no "for decades."
- **AI:** the published study's figures (about 15% on average, about 30% for less
  experienced agents), not the working paper's 14% and 34%; the Air Canada chatbot isn't
  called generative AI (the decision doesn't say). BLS ties the support specialists'
  projected decline to "automated tools, such as chatbots," which the career slide uses.
- **Art:** the moth-logbook scene (s01) was flagged "Redo" for faint scribble lines on
  its pages; at slide size they read as ruled lines, so it's used as is.
- **Photos:** P22, the logbook page (NHHC NH 96566-KN, U.S. Navy, public domain), replaced
  the pixel-art logbook on slide 20 (2026-10-24); "The logbook is now at the Smithsonian"
  moved into its caption to make room.

**Verified (2026-10-24).** Every cited page was opened and quoted exactly in its research
file (read_via raw_html or pdf_text). The exceptions, each still marked in its file: Intel and
bls.gov, which refused scripted requests (WebFetch summaries only); Eaton, read from Internet
Archive copies; and the Smithsonian, read through its Open Access API. The `PENDING_*` keys are
gone. Changes the checks forced:
- Projector: "choose its input source so a picture appears, then focus it and fix the keystone"
  (Epson and BenQ order focus and keystone differently).
- Scientific method: a theory "works like" a hypothesis (SEP doesn't equate them). Confirmation
  bias follows APA's definition (not "only"). Feynman's line has its em dash, cited to
  *Engineering and Science* 37(7), June 1974.
- D2's caption: the details in each box and the loop back are the course's own; CompTIA's 1.4
  lists only the six step names.
- **UPS lab** (one added slide, "Try it: load the UPS", right after the UPS slide; no calculator):
  `::: {.lab kind="ups"}` (`theme/labs/ups.js`, `ups.css`; `node --test tests/lab-ups.test.js`).
  Students plug eight devices into battery, surge-only, or wall and cut the power. The UPS figures
  (SX650U 650 VA / 360 W, 4 + 4 outlets, 9 min at half load, 2 at full, the 80% rule, no laser
  printer) come from `curriculum/data/ups.yml`; the device wattages are illustrative and the lab says
  so. It takes the role of the earlier planned `ups` calculator.
- UPS: "minutes" of battery (Eaton says 10 to 15; the SX650U, 2 to 9); shutdown over USB needs
  software; VA and watts cite Eaton's FAQ (APC FA157485 is gone, and Eaton's "VA Versus Watts"
  couldn't be opened).
- AI and career: BLS ties "automated tools, such as chatbots" to fewer user support specialists
  (not "chatbots take many first questions"); "no passwords" is the course's own example, not
  NCSC's; the Air Canada note no longer says the ruling "doesn't bind other courts."
- New sources: Microsoft's HID and USB video class pages (slide 7), and a TI note on keyboard
  controller chips (`keyboard_controller`, in refs.bib for D1b's caption, not yet on a slide).
- **Game** (one added slide, "Play: Help Desk", after the troubleshooting ticket):
  `::: {.game kind="helpdesk"}` (`theme/games/helpdesk.js`, tickets in `helpdesk-tickets.js`;
  `node --test tests/game-helpdesk.test.js`, `node tools/check_tickets.js`). One ticket so far,
  the worked example's printer, with six possible causes drawn by the game code. Two of its
  details go a little past the slides and want a look: Device Manager showing a printer "with a
  warning mark" when its driver has a problem, and an update being what changed the default
  printer or the driver. The design rules are in `docs/games.md`.

**Rollout note (slide test).** Two multiple-choice checks (USB mouse; next step after a fix) and the
headset step-ordering "Your turn" are now `{.reading-only}`: they stay on the reading page and leave
the slides, since Help Desk asks the same of every student with their own faults. Help Desk now has
three tickets: printer, monitor ("No signal") and headset ("No sound"). The headset ticket uses a
Bluetooth device list and a power light, which the slides do not name; both are described in plain
words on the ticket itself. All three passed the checker and the blind reading (docs/games.md).
