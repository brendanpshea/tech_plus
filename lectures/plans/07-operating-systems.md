# Lecture 7 plan: What an Operating System Does

Outline entry: `operating-systems` · teaches Tech+ **3.2**, the purpose of operating
systems: interface between applications and hardware, disk management, task and process
management, application management, device management, access control, and OS types
(mobile device, desktop/workstation, server, embedded) · reinforces 2.2 (the parts the
OS manages), 2.1 servers and IoT, 2.4 plug and play vs. driver installation, and 1.4 ·
acronym OS · history: Unix, Windows, Mac, and a student's 1991 hobby project, Linux,
which now runs Android and much of the internet · ethics: walled gardens, and whether
Apple and Google should decide which apps you can install · career: software developers
(BLS). Files, folders, permissions in detail, services, and the command line wait for
Lecture 8. Virtual machines and guest operating systems wait for Lecture 14.

The driving question, "Your phone, your laptop, and your car all run an OS. What is it
doing for you?", is posed on slide 5 and answered on slide 11. The lecture's spine:
**the OS is the manager between apps and hardware: it shares, translates, organizes,
and guards.** It shares the CPU and RAM among programs, translates between apps and
devices, organizes the disk, and guards who may do what. Part 1 puts the OS in the
middle; Part 2 walks its jobs; Part 3 shows the same jobs on four kinds of machine.
(Lecture 6's "Coming up next" asked the question with a game console in place of the
car; slide 5 uses the outline's wording and slide 25 puts the console and the car side
by side.)

Two procedures get the method → worked example → practice treatment:
1. **Do these apps fit in this much RAM?** Add up what the open apps use, add the OS's
   own share, and compare with the installed RAM (Lecture 3's units, Lecture 4's RAM).
   Practice: `ramfit`, with each student's own numbers.
2. **What to do when an app stops responding:** open the task manager, read the list,
   end one task, check what it cost. The game "End Task" practices it; the
   troubleshooting ticket (a slow laptop) reuses it inside Lecture 6's six steps.

Two threads add depth without new procedures: **you have met the OS already** (Lecture
4's firmware hands over to it at startup; Lecture 6's drivers are how it talks to
devices, so device management is a recap, not a new topic), and **who decides what runs
on your device** (application management and app stores lead into the ethics slide).

This lecture introduces processes only as far as 3.2 needs: a process is a running
program, and the OS shares the CPU and RAM among processes. Lecture 8 builds on that
(3.1 processes and services) and does not teach it again.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated pixel art, **T** a Markdown table on the slide. A dash
means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **What an Operating System Does** | Title slide | G1 control-room scene |
| 2 | Bell ringer | "Which devices did you use before you got here today? For each one, could you name its operating system?" | - |
| 3 | Where we left off | Recap: plug and play, drivers, and the six troubleshooting steps. Quick check: a new mouse works seconds after you plug it in. What loaded? What is the first of the six steps? (a standard driver; identify the problem) | - |
| 4 | Learning outcomes | Explain how an OS acts as the interface between applications and hardware (3.2); describe its management jobs: tasks and processes, disks, devices, applications (3.2); explain access control: accounts and what they may do (3.2); compare mobile, desktop/workstation, server, and embedded operating systems (3.2); deal with an app that has stopped responding (3.2, 1.4) | - |
| 5 | Think about it | "Your phone, your laptop, and your car all run an OS. What is it doing for you?" Write three things you think it does; answered on slide 11 | E `os-devices-unlabeled` |
| 6 | **Part 1: The OS in the Middle** | Section slide | - |
| 7 | Without an OS, every app would have to know every device | A thought experiment: a game that had to include its own code for every keyboard, screen, and drive ever made. Early computers worked this way: one program at a time, written for one machine (only as far as the research file supports) | - |
| 8 | The OS sits between applications and hardware | An operating system (OS) is the software that manages the hardware and runs the other programs. Apps ask the OS; the OS asks the hardware. Extends Lecture 6's driver picture upward: user, apps, OS, drivers, hardware | D1 `os_layers.py` |
| 9 | You have met the OS twice already | Lecture 4: firmware wakes the computer and hands over to the OS. Lecture 6: the OS picked a driver when you plugged in a device. Today: everything it does after that | D1 `--highlight os` |
| 10 | **Part 2: The Manager's Jobs** | Section slide | - |
| 11 | The OS shares, translates, organizes, and guards | The five management jobs under four verbs. Shares: task and process management. Translates: device management. Organizes: disk management and application management. Guards: access control. Answers slide 5 | T |
| 12 | Task and process management: sharing the CPU and RAM | A process is a program that is running. Many run at once, most with no window. The OS gives each a turn on the CPU, many times a second, and its own share of RAM (Lecture 4's workbench) | D2 `process_share.py` |
| 13 | How to tell whether your apps fit in RAM | Method: 1. Add up what each open app uses. 2. Add the OS's own share. 3. Compare with the installed RAM, in the same unit. Worked example in a `.steps` table: 8 GB installed; OS 3 GB, browser 2.5 GB, game 4 GB; 9.5 GB needed, so it does not fit. When RAM runs out the OS moves some of it to the drive, which is far slower (Lecture 4's ladder), and the computer slows down (figures are illustrative and the slide says so) | T `.steps` |
| 14 | Your turn: your own numbers | `::: {.game kind="practice" problem="ramfit"}` | - |
| 15 | The task manager shows what is running | A list: each process, its share of the CPU, its memory, and its status. Windows: Task Manager (Ctrl + Shift + Esc). macOS: Activity Monitor. Linux: a system monitor, or `top`. Shown as a drawn table, not a screenshot | D3 `task_table.py` |
| 16 | How to deal with an app that has stopped responding | 1. Wait a short time, and try to save work in other apps. 2. Open the task manager. 3. Read the list: which app says "Not responding"? If none, what is using nearly all the CPU or the memory? 4. End that one task, and no system process. 5. Check what it cost: unsaved work in that app is lost. 6. If it happens again, treat it as a problem to troubleshoot (Lecture 6) | - |
| 17 | Worked example: the frozen slide show | `.steps` table through the six actions with D3's table: one app marked "Not responding"; ending it frees its memory; the last unsaved changes are gone. Why restarting also works, and why it is not a diagnosis (Lecture 6) | T `.steps` · D3 highlighted |
| 18 | Disk management: organizing the drive | The OS prepares a drive (formats it with a file system), divides it into volumes, tracks which blocks belong to which file, and reports free space. Lecture 6's exFAT was a disk-management choice. A nearly full system drive slows the whole computer (as far as the research supports) | D4 `disk_bar.py` |
| 19 | Device management: one driver per device | Recap in two lines: the OS detects a device, loads its driver, and gives apps one common way to use it (Lecture 6). New here: the OS also settles who uses a device when two apps want it, such as two apps and one camera | E `device-stack` |
| 20 | Application management: install, update, start, remove | The OS installs apps, often from an application store; keeps them updated; decides which start when you sign in; and removes them cleanly. Apps ask the OS for permission to use the camera, the microphone, or your location (Lecture 6's camera setting) | - |
| 21 | Access control: who are you, and what may you do? | User accounts and signing in. A standard account and an administrator account differ in what they may change: installing software, changing settings for everyone, seeing other users' files. Work in a standard account. Lecture 8 shows permissions on single files; Lecture 22 returns to proving who you are | D5 `accounts.py` |
| 22 | Discuss | "Have you used a computer where you were not allowed to install or change something, at school, at work, or on a family computer? Who decided, and was it a fair limit?" | - |
| 23 | A student's hobby project now runs most of the world's computers *(history)* | Unix at Bell Labs (1969); the Macintosh (1984) and Windows (1985) bring windows and a mouse to home computers; in 1991 Linus Torvalds, a student in Helsinki, posts that he is writing a free operating system as "just a hobby." Linux now runs Android phones, most web servers, and many embedded devices (dates, the quotation, and the present-day claims from the research file) | G2 a 1991 student desk with a beige PC, no people |
| 24 | **Part 3: Four Kinds of Operating System** | Section slide | - |
| 25 | The same jobs on four kinds of machine | Table: type · built for · examples · what it gives up. Mobile device: touch, battery, radios; Android, iOS. Desktop/workstation: a keyboard, a pointer, many windows; Windows, macOS, Linux, ChromeOS. Server: many users at once, running for months, often no screen; Windows Server, Linux. Embedded: one job inside a device, little memory, often no screen; a thermostat, a router, a car's systems | T |
| 26 | Mobile and desktop: one person, one screen | Mobile systems run one or two apps in view, pause apps in the background to save battery, and install from an application store. Desktop systems show many windows and let you install from many sources. A console and a smart TV run systems close to these | D6 `sprite_row.py`: smartphone, tablet, laptop, desktop-tower, game-console |
| 27 | Server and embedded: no one is sitting at them | A server OS serves many people over a network and is managed from another computer (Lecture 1's servers). An embedded OS is built into a device and does one job; a modern car has dozens of small computers (Lecture 1's CAN). Some must answer within a fixed time (real-time, in `.more`) | D7 `sprite_row.py`: server-rack, router, thermostat, smart-lock, video-doorbell |
| 28 | Who decides which apps you may install? *(ethics)* | A "walled garden": the maker of the OS approves every app and takes a share of sales. For: review catches some malicious apps, and one store is simple. Against: one company decides what you may run on a device you own, and sets the price for reaching you. Recent court cases and laws (Epic Games v. Apple; the EU's Digital Markets Act) have forced changes, which differ by region (every specific from the research file) | - |
| 29 | Discuss | "Should the company that makes your phone's OS decide which apps you can install? Is your answer the same for a child's phone, a work laptop, and a car?" | - |
| 30 | Troubleshooting ticket | "My laptop got very slow." Which step first, and what would you ask? (identify the problem: what changed, an update, a new app, or nothing; then question the obvious in the task manager: CPU, memory, and free disk space) | - |
| 31 | Play: End Task | `::: {.game kind="taskmgr"}` | - |
| 32 | Career spotlight: software developers | BLS: what they do; education; median pay and outlook from the research file. "Why here": every app is written to ask an operating system for what it needs | G3 a developer at a desk with two monitors |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 8: Files, Processes, and the Command Line. "What really happens when you double-click a file?" | D8 `sprite_row.py`: laptop, flash-drive, ssd |
| 35 | **Review** | Section slide | - |
| 36–37 | Glossary | Operating system (OS), application, interface, kernel (named only) · process, task, task manager, not responding · file system, volume, format, free space · user account, administrator, standard account, access control · mobile, desktop/workstation, server, and embedded operating systems, application store, walled garden | - |
| 38 | References | | - |
| 39 | Image credits | | - |

39 slides, near the top of the template's 30–40.

Reading-only checks (`{.check .reading-only}`, off the slides): after slide 12, "A
laptop with one CPU plays music while you type. How can it do both?" (the OS switches
between processes many times a second); after slide 21, "Which account should you use
for everyday work, and why?"; after slide 27, four devices matched to the four OS
types. The Help Desk game with this lecture's ticket is also reading-only (see
Interactive pieces).

Reading-version `.more` blocks: the kernel and the shell, as names for the core of the
OS and the part you see; what happens when RAM runs out (paging to the drive, in plain
words); why a full system drive slows a computer, if the research supports a clear
statement; multi-core CPUs and why "many at once" is partly real and partly fast
switching; real-time operating systems; ChromeOS and consoles as borderline cases of
the four types; where each OS shows running processes and free disk space, in words;
the full text and date of the 1991 Linux announcement; app store review, sideloading,
and what changed after the court cases.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.2 interface between applications and hardware | 7–9, 11 |
| 3.2 disk management | 11, 18, 30 |
| 3.2 task and process management | 11–17, 30, 31 |
| 3.2 application management | 11, 20, 28, 30 |
| 3.2 device management | 9, 11, 19 |
| 3.2 access control | 11, 21, 22 |
| 3.2 OS types: mobile device | 25, 26 |
| 3.2 OS types: desktop/workstation | 25, 26 |
| 3.2 OS types: server | 25, 27 |
| 3.2 OS types: embedded | 25, 27 |
| Reinforces 2.2 (CPU, RAM, storage, firmware), 2.1 servers and IoT, 2.4 plug and play vs. driver installation, 1.4 | 3, 9, 12, 13, 17–19, 27, 30 |

Acronyms by slide: OS 8.

Relations kept: 2.2 before 3.2 interface (Lecture 4); servers (2.1, 3.2 types) and
drivers (2.4, 3.2 device) are same-concept items taught earlier, so slides 19 and 27
build on them and say where they were taught.

## Image work

**Existing (E):** `diagrams/os-devices-unlabeled` (5), `diagrams/device-stack` (19);
props `smartphone`, `tablet`, `laptop`, `desktop-tower`, `game-console`, `server-rack`,
`router`, `thermostat`, `smart-lock`, `video-doorbell`, `flash-drive`, `ssd`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | The OS in the middle: a person, apps, the OS, drivers, and hardware as layers, with one request ("save this file") going down and the result coming back; `--highlight os` for slide 9 | new `os_layers.py`, built on `device_talk.py --part stack` |
| D2 | Sharing the CPU: one CPU and four processes taking short turns along a time line, each with its own block of RAM beside it | new `process_share.py` |
| D3 | A task-manager table: process name, CPU %, memory, status, with one row "Not responding"; values passed in so the worked example and the game's help text match | new `task_table.py` |
| D4 | A drive as one bar: the space the OS and apps use, the user's files, and free space, with a second bar nearly full | new `disk_bar.py` (may reuse `drive_capacity.py`) |
| D5 | Two accounts and what each may do: a standard account and an administrator, with ticks and crosses against four actions | new `accounts.py` |
| D6 | Devices with mobile and desktop systems | existing `sprite_row.py` |
| D7 | Devices with server and embedded systems | existing `sprite_row.py` |
| D8 | "Coming up next": laptop, flash drive, SSD | existing `sprite_row.py` |

**Photos (P):** none needed. Optional: a public-domain or freely licensed photo of an
early Unix terminal room for slide 23, if G2 is not wanted.

**Generated (G):**
- G1, title: a control room where one operator's desk directs lanes of traffic between
  a row of machines and a row of glowing app windows. Metaphor (the idea is invisible);
  no text.
- G2, history: a student's desk in 1991, a beige PC with a CRT monitor, books, a mug.
  Literal; no people.
- G3, career: a software developer at a desk with two monitors. Literal; the screens
  show colored blocks, no text.

**Data (research files):**
- `curriculum/data/os-basics.yml`: a sourced definition of an operating system and of a
  process; what the OS does when RAM is full; time sharing in plain words; what
  formatting and a file system are; whether and why a nearly full system drive slows a
  computer; administrator and standard accounts (Microsoft, Apple).
- `curriculum/data/task-manager.yml`: how to open Task Manager and Activity Monitor,
  what their columns show, what "Not responding" means, what ending a task does to
  unsaved work, and which entries are system processes (Microsoft, Apple).
- `curriculum/data/os-history.yml`: Unix at Bell Labs and its year; the Macintosh and
  Windows 1.0 release years; the date and exact words of Torvalds's 1991 post; sourced
  present-day claims for Android, web servers, and embedded use (each claim needs its
  own source and date, or it is cut).
- `curriculum/data/os-types.yml`: definitions and examples for the four types; a source
  for the number of computers in a modern car, or the claim is softened to "many."
- `curriculum/data/walled-gardens.yml`: app store review and commission terms; Epic
  Games v. Apple (court, year, outcome); the EU Digital Markets Act (what it requires,
  from when); each side's stated argument, quoted.
- Career: `bls-computer-it-occupations.yml` has the group figures; add the software
  developers page (pay, outlook, education, access date).

## Interactive pieces

**Practice `ramfit`** (slide 14; a new entry in `PROBLEMS` in `theme/games/practice.js`;
`tests/game-practice-l07.test.js`). Generated per student: installed RAM (8, 16, or
32 GB), the OS's share, and three or four apps with memory in GB or MB (mixed units on
harder draws). The student types the total in GB and whether it fits. The answer is
computed with the lecture's convention (1 GB is 1,000 MB). Named mistakes: the OS's
share left out; MB added to GB without converting; installed RAM compared with the
largest app only. The draw keeps the total at least 20% away from the installed RAM, so
rounding never decides.

**Game `taskmgr`, "End Task"** (slide 31; `theme/games/taskmgr.js`, `taskmgr.css`,
`tests/game-taskmgr.test.js`). Each round shows a user's words, the machine's RAM, and
a generated process table: name, CPU %, memory, status, and whether the app has unsaved
work. The student picks the one process to end, or "end nothing: ask the user to save
first."
- *One clearly correct answer:* computed from the rules on slide 16, in order: an app
  marked "Not responding"; if none, and memory in use is at least 90% of RAM, the app
  using the most memory; if none, and the CPU is at least 90% busy, the app using the
  most CPU; never a system process; if the target has unsaved work and still responds,
  ask the user to save first. The top value beats the next by at least 20%.
- *Not given away:* the user states a symptom ("everything takes a long time") that
  fits a CPU cause and a memory cause; only the table settles it. Wrong options are
  real mistakes: the largest memory user when the CPU is the problem, a system process
  with a large number, an app that looks idle. "Pick the biggest number" is right about
  half the time, and a test plays that shortcut through thousands of games. A wrong end
  costs: lost work (a star), or a restart (time on the clock) for a system process.
- Game code and completion code as in `theme/games/play.js`.

**Troubleshooting ticket** (slide 30) and **Help Desk ticket** "My laptop got very
slow" (a new object in `theme/games/helpdesk-tickets.js`; `node tools/check_tickets.js`).
Six causes in three stories:
- *"It updated last night":* an update is still installing in the background; an update
  is waiting for a restart.
- *"I installed something on the weekend":* the new app starts at sign-in and fills the
  memory; the new app keeps the CPU busy.
- *"It has been getting worse for weeks":* the drive is almost full; the laptop has not
  been restarted in weeks and many apps are still open.

Asks (answers shared within a story): when did it start; did anything change; is it
slow at once after signing in or only later. Checks, each traceable to a slide: the
task manager's CPU column and memory column (12–16), the list of apps that start at
sign-in and the update page (20), free space on the drive (18), and how long since the
last restart (17). The slow fix (freeing disk space, about 15 minutes) makes guessing
expensive. The game sits on the reading page (`{.reading-only}`) with this ticket
selected, since "End Task" is the lecture's one game on the slides.

No lab widget is planned. If time allows, D2 could become one (`kind="scheduler"`:
start and stop processes and watch the turns change), but nothing depends on it.

## CyberLab companion (optional, outside the lecture)

None as a student lab: Lecture 8's lab covers processes with real commands, and this
lecture's ideas are better shown than typed. An optional two-minute instructor demo,
which no slide depends on: open any CyberLab lab and let the class watch a real
operating system start in a browser tab, then list its processes (`ps`), its disks
(`df -h`), and its users (`whoami`, `id`). It shows three of the manager's jobs on a
system with no windows at all, which sets up "server" on slide 27 and the command line
in Lecture 8.

## Problem set

These slides supply the first half of set 4, `techplus_04_operating_systems.json`: 25
questions plus two scenes with Ada; Lecture 8 supplies the second half. Matching pairs
each management job with an example of it, and each OS type with a device; multiple
choice covers the interface idea, what a process is, what happens when RAM is full,
standard vs. administrator accounts, and "which job is this?" scenarios; ordering puts
the steps for an app that has stopped responding in order; numeric questions reuse
`ramfit`'s method with fixed numbers; cloze covers the definitions. Scenes: Ada reads a
task-manager table before a paired "which task would you end?" question, and sets up a
shared family computer with two accounts before an access-control question.

## Open questions

1. **How far to take memory.** Slide 13 says only that a full RAM makes the OS use the
   drive and slows the computer. Recommended: keep "virtual memory" and "paging" as
   names in the reading only; Tech+ 3.2 does not list them.
2. **Where the Help Desk ticket is played.** One game per lecture on the slides is the
   rule in `docs/games.md`. Recommended: "End Task" on the slides, Help Desk with the
   new ticket on the reading page, and the ticket slide (30) for the class discussion.
3. **The car in the driving question.** The outline says "your car"; Lecture 6's
   closing slide said "your game console." Recommended: keep the outline's wording here
   and show both on slide 25; no change to Lecture 6.
4. **Present-day Linux claims on slide 23.** "Most web servers" and "Android" need a
   current, citable source each. Recommended: keep only the claims the research file
   can source, and date them on the slide.
5. **A scheduler lab widget.** Recommended: not for the first version; D2 as a picture
   is enough, and "End Task" already gives each student their own table.
