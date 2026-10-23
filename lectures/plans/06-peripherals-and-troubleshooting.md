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

Three procedures get the method → worked example → "Your turn" treatment:
1. **Setting up a peripheral** (fit, connect, driver, other steps, test): a USB printer
   worked; an external drive shared by a Windows laptop and a Mac as the "Your turn."
2. **Choosing a UPS** (add the watts, compare with the rating, leave headroom), with a
   `ups` calculator like Lecture 5's bandwidth one. *Optional: see the decisions below.*
3. **The six-step troubleshooting method**: the printer worked yesterday; "Your turn"
   puts a headset problem's actions in order; the troubleshooting ticket (a second
   monitor showing "No signal") reuses Lecture 5.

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
| 4 | Learning outcomes | Explain plug and play vs. driver installation (2.4); set up common peripherals, including the steps after the driver (2.4); explain what a UPS does and choose one for a load (2.4); apply the six-step troubleshooting method (1.4); connect troubleshooting to the scientific method | - |
| 5 | Think about it | "The printer worked yesterday. Today it won't print. Where do you start?" Write your first three moves; answered on slide 28 | - |
| 6 | **Part 1: Setting Up Peripherals** | Section slide | - |
| 7 | Most devices set themselves up: plug and play | The OS recognizes a new device and loads a driver for it. Many devices follow a standard USB device class (keyboards, mice, flash drives, webcams, headsets), so one built-in driver fits every brand | D3 `sprite_row.py`: keyboard, mouse, webcam, headset, flash drive |
| 8 | A driver translates between the OS and the device | App → OS → driver → device. Drivers come with the OS, through its updates, or from the maker's website, never from a random download site | D1 `driver_stack.py` |
| 9 | Plug and play, or a driver to install? | Table: device · usually · why. Keyboard, mouse, webcam, headset, external drive: plug and play. Printer, scanner: often the maker's driver or app for every feature. Graphics card (Lecture 4): the maker's driver | T |
| 10 | Check your understanding | A new USB mouse works seconds after you plug it in. What happened? (plug and play: the OS loaded a standard driver) | - |
| 11 | The driver isn't the last step | Other required steps, by device: printer (paper, ink or toner, set as default, test page); scanner (its scan app); webcam (allow camera access in privacy settings); speakers and headsets (choose the output device); external drive (format for the computers that will use it; eject before unplugging); displays (next slide) | T |
| 12 | Monitors, projectors, and smart TVs | Monitor: resolution and refresh rate. Projector: choose the input source, focus, keystone. Smart TV: the right HDMI input, or casting (Lecture 5). Duplicate or extend with Windows key + P | E props `monitor` (or P, optional) |
| 13 | How to set up a peripheral | 1. Check it fits: port, connector, standard (Lecture 5), and your OS. 2. Connect it, and power it. 3. Let the OS find a driver, or install the maker's. 4. Do the device's other steps. 5. Test it | - |
| 14 | Worked example: a USB printer | `.steps` table through the five steps, ending with a test page | T `.steps` |
| 15 | Your turn | An external drive must work on a student's Windows laptop and the library's Mac. Walk the five steps; the catch is step 4: format it as exFAT, which both can read and write; eject before unplugging. Answer in `.answer` | - |
| 16 | A UPS keeps the power on long enough to save your work | An uninterruptible power supply: a battery and surge protection. When the power fails it switches to battery for minutes, not hours. Battery outlets vs. surge-only outlets; a USB cable lets the computer shut itself down. Rated in VA and watts | P21 a UPS's back panel |
| 17 | How to choose a UPS *(optional)* | Add the watts of what plugs into the battery outlets, compare with the UPS's watt rating, and leave headroom (the maker's figure, if the research finds one). Worked example: a desktop, monitor, and router on a small UPS: a close call | T `.steps` · `ups` calculator |
| 18 | Your turn *(optional)* | A listing with distractors (VA and watts, outlets, price) and the calculator: will this UPS carry a gaming PC and two monitors? | `ups` calculator |
| 19 | Discuss | "Have you ever fixed something by restarting it? Why might that work, and what doesn't it tell you?" | - |
| 20 | **Part 2: Troubleshooting** | Section slide | - |
| 21 | Why a problem is called a "bug" *(history)* | 9 September 1947: Harvard Mark II operators taped a moth into the logbook, "First actual case of bug being found." "Bug" already meant a fault (Edison used it in 1878); Grace Hopper told the story for decades, but the moth wasn't the origin of the word. The logbook is at the Smithsonian | P22 the logbook page · E s01 moth logbook |
| 22 | Troubleshooting takes six steps | CompTIA's method: identify the problem; establish a theory of probable cause; test the theory; plan and implement; verify full functionality; document. A failed test loops back to a new theory | D2 `troubleshooting_flow.py` |
| 23 | Step 1: Identify the problem | Gather information: ask the user, duplicate the problem, ask what changed, take one problem at a time | D2 `--highlight 1` |
| 24 | Steps 2 and 3: Theorize, then test | Question the obvious: power, cables, the right input, paper. Research the maker's knowledge base and the error code (Lecture 2's hex codes). Test: confirmed means plan the fix; not confirmed means a new theory, or escalate | D2 `--highlight 2,3` |
| 25 | Steps 4 to 6: Fix, verify, document | Plan the fix and its side effects (back up first, get permission); verify the whole system works and prevent a repeat; document what you found, did, and learned | D2 `--highlight 4,5,6` |
| 26 | Troubleshooting is the scientific method *(philosophy)* | A theory is a hypothesis, a test is an experiment, and one change at a time keeps the result clear. Confirmation bias: testing only what you expect. Feynman: "The first principle is that you must not fool yourself" (if the research confirms the quote) | - |
| 27 | Check your understanding | Which step is this? Scenario statements matched to steps (e.g., "You print a test page from two apps after replacing the cable": verify) | - |
| 28 | Worked example: the printer worked yesterday | `.steps` table through the six steps (the printer shows "offline"; what changed: it was moved; the obvious theory: its USB cable is loose; test; reseat; print from two apps; note it in the ticket). Answers slide 5 | T `.steps` |
| 29 | Your turn | Put six actions for a headset that makes no sound in order; answer in `.answer` | - |
| 30 | Troubleshooting ticket | "My second monitor says 'No signal.'" Which step first, and what's the obvious theory? (identify; then question the obvious: the monitor's input source, the cable, a USB-C port without video, extend vs. duplicate) | - |
| 31 | Career spotlight: computer support specialists | BLS: what they do; education varies; median pay $62,890 (May 2025); projected −3% (decline), 2025–35 | E s03 support specialist |
| 32 | Discuss | "When should you stop troubleshooting and ask for help? What makes asking hard?" | - |
| 33 | Setup and fixes at a glance | Summary table: device · usually plug and play? · its other steps · the obvious thing to check first | T |
| 34 | Exit ticket | One thing learned; one thing still muddy | - |
| 35 | Coming up next | Lecture 7: What an Operating System Does. "Your phone, your laptop, and your car all run an OS. What is it doing for you?" | D4 `sprite_row.py`: smartphone, laptop, game console |
| 36 | **Review** | Section slide | - |
| 37–39 | Glossary | Plug and play, driver, device class, default device · UPS, VA, surge protection · troubleshooting method, theory of probable cause, escalate, knowledge base, verify, document, bug | - |
| 40 | References | | - |
| 41 | Image credits | | - |

41 slides with the optional UPS pair (17–18); 39 without. The template budgets 30–40.

Reading-version `.more` blocks: why restarting fixes so much (memory cleared, a stuck
process ended), and why it isn't a diagnosis; where Windows shows drivers (Device
Manager, described in words, not a screenshot); why exFAT and not NTFS or APFS for a
shared drive; standby vs. line-interactive UPS designs, if the research supports a
plain explanation; the full Mark II logbook story and what Hopper said about it.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.4 devices: printer | 9, 11, 14, 28 |
| 2.4 devices: scanner | 9, 11 |
| 2.4 devices: keyboard, mouse | 7, 9, 10 |
| 2.4 devices: web camera | 7, 9, 11 |
| 2.4 devices: external drive | 7, 9, 11, 15 |
| 2.4 devices: speakers/headset | 7, 9, 11, 29 |
| 2.4 devices: display (smart TV, projector, monitor) | 11, 12, 30 |
| 2.4 devices: UPS | 16 (17–18 if kept) |
| 2.4 installation: plug-n-play vs. driver | 7–10, 13–14 |
| 2.4 installation: other required steps | 11–15 |
| 1.4 identify the problem | 22–23, 28, 30 |
| 1.4 theory of probable cause (question the obvious; research) | 22, 24, 28, 30 |
| 1.4 test the theory | 22, 24, 28 |
| 1.4 plan of action, implement | 22, 25, 28 |
| 1.4 verify, preventive measures | 22, 25, 27, 28 |
| 1.4 document | 22, 25, 28 |
| Reinforces 2.5 (ports, display connectors, mirroring and casting) | 3, 12, 13, 30 |

Acronyms by slide: UPS 16. (VA, volt-amperes, is defined on slide 16 but isn't on
CompTIA's list.)

## Image work

**Existing (E):** `scenes/s03-br-printer-bug` (1), `scenes/s01-bc-moth-logbook` (21),
`scenes/s03-bl-support-specialist` (31); props `keyboard`, `mouse`, `webcam`, `headset`,
`flash-drive`, `printer`, `monitor`, `laptop`, `smartphone`, `game-console`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | A driver as translator: an app → the OS → a driver → a printer, each layer labeled with what it says ("print this page" → "print job" → the printer's own commands) | new `driver_stack.py` (laptop and printer sprites) |
| D2 | The six-step method as a flow, with the loop from a failed test back to a new theory; `--highlight` for slides 23–25 | new `troubleshooting_flow.py` |
| D3 | Plug-and-play devices: keyboard, mouse, webcam, headset, flash drive | existing `sprite_row.py` |
| D4 | Devices that run an OS, for "Coming up next": smartphone, laptop, game console | existing `sprite_row.py` |

**Photos (P), for sub-agents, after the plan is approved:**

| ID | Slide | Looking for |
|---|---|---|
| P21 | 16 | A UPS, ideally its back panel with battery-backup and surge-only outlets labeled |
| P22 | 21 | The Mark II logbook page with the taped moth (the U.S. Naval History and Heritage Command's photo is believed public domain; confirm) |

No operating-system screenshots: Device Manager and the camera privacy setting are
described in words.

**Generated (G):** none needed.

**Data (research files, after approval):**
- `curriculum/data/first-bug.yml`: the logbook's date and wording, who found and taped
  the moth, Hopper's role and what she said, Edison's 1878 "bugs," where the logbook is.
- `curriculum/data/peripheral-setup.yml`: plug and play and drivers (Microsoft, Apple),
  USB device classes (USB-IF), where drivers come from, camera permissions, choosing an
  audio device, exFAT for Windows and Mac, ejecting drives, printer setup steps (a maker),
  projector input and keystone (a maker).
- `curriculum/data/ups.yml`: what a UPS does (APC, Eaton, CyberPower), VA vs. watts,
  battery vs. surge-only outlets, typical runtimes, shutdown software, and any maker's
  loading guidance (for the headroom rule). If none is found, slide 17's rule becomes the
  course's own rule of thumb, labeled as such, like Lecture 5's two-thirds.
- `curriculum/data/troubleshooting.yml`: CompTIA's six steps (from `objectives.yml`),
  the Feynman quote and its source, and a reliable source on the scientific method.
- Career: `bls-computer-it-occupations.yml` already has the pay and outlook (accessed
  2026-10-22); add the Handbook's "what they do" and "how to become one" wording.

## Problem set

These slides supply the second half of set 3, `techplus_03_ports_peripherals_troubleshooting.json`,
written together with Lecture 5's half: 25 questions plus one or two scenes with Ada.
Ordering questions put the six steps (and a scenario's actions) in order; matching pairs
devices with their other required steps; multiple choice covers plug and play vs.
driver installation and "which step is this?" scenarios; cloze covers the method's
wording; `dynamic_numeric` covers UPS load as a share of its watt rating (if slides
17–18 stay). Scenes: Ada works a printer ticket before a paired "which step comes next?"
question, and sets up a shared drive before an exFAT question. Once both halves exist,
set 3 is complete (50) and goes into the SCORM edition.

## Decisions before drafting

1. **The UPS calculator (slides 17–18).** Keep it (41 slides, a third procedure, and a
   numeric problem-set question), or keep the UPS to one descriptive slide (39 slides)?
2. **Device coverage.** The plan groups the devices into two tables (slides 9 and 11)
   and works one device in depth (a printer) plus one "Your turn" (a shared drive),
   rather than a slide per device. Enough, or should displays or the webcam get a
   worked example too?
3. **No OS screenshots.** Device Manager and privacy settings are described in words
   (Microsoft's screenshots change often and carry licensing terms). Fine?
