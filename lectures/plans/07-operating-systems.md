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

One procedure gets the method → worked example → practice treatment. (An earlier
draft also had a practice problem, `ramfit`: do these apps fit in this much RAM? It was
cut because Lecture 4's game, "Build It for the Client", already has each student match
RAM to what a client keeps open at once. Slides 13 and 14 build on that game and add
only what is new here: what the OS does when RAM runs out.)
1. **What to do when an app stops responding:** open the task manager, read the list,
   end one task, check what it cost. The game "Be the OS for a Day" puts it inside a
   working day, twice; the troubleshooting ticket (a slow laptop) reuses it inside
   Lecture 6's six steps.

The game (slide 31) is the lecture's main practice and uses all five jobs at once: the
student sets up the office's shared front-desk computer, runs a day on it, reads what
went wrong, and sets it up again. Four slides (18, 20, 21, and 16 as it stands) state
the rules its judge uses, so three of them gained a line each; see Interactive pieces.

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
| 13 | When RAM fills, the OS borrows the drive, and everything slows | Recap in one line: RAM must hold what is open at once (Lecture 4, "Build It for the Client"). New here: the OS has its own share of RAM, and when the open apps need more than is left, the OS moves some of their data to the drive, which is far slower (Lecture 4's ladder). Nothing crashes; the computer slows down. One fixed example, labeled illustrative: 8 GB installed; OS 3 GB, browser 2.5 GB, game 4 GB | T |
| 14 | Predict | "This laptop needs 9.5 GB and has 8. Write down what the user will notice, and what you would do about it today, without buying anything." Reveal: slow switching between apps and a busy drive; close what you are not using (sets up the task manager) | - |
| 15 | The task manager shows what is running | A list: each process, its share of the CPU, its memory, and its status. Windows: Task Manager (Ctrl + Shift + Esc). macOS: Activity Monitor. Linux: a system monitor, or `top`. Shown as a drawn table, not a screenshot | D3 `task_table.py` |
| 16 | How to deal with an app that has stopped responding | 1. Wait a short time, and try to save work in other apps. 2. Open the task manager. 3. Read the list: which app says "Not responding"? If none, what is using nearly all the CPU or the memory? 4. End that one task, and no system process. 5. Check what it cost: unsaved work in that app is lost. 6. If it happens again, treat it as a problem to troubleshoot (Lecture 6) | - |
| 17 | Worked example: the frozen slide show | `.steps` table through the six actions with D3's table: one app marked "Not responding"; ending it frees its memory; the last unsaved changes are gone. Why restarting also works, and why it is not a diagnosis (Lecture 6) | T `.steps` · D3 highlighted |
| 18 | Disk management: organizing the drive | The OS prepares a drive (formats it with a file system), divides it into volumes, tracks which blocks belong to which file, and reports free space. Lecture 6's exFAT was a disk-management choice. A save fails when the file is larger than the free space. To make room: remove what nobody needs, or move it to another drive (Lecture 6's external drive); a file's owner and the date it was last opened help you judge. A nearly full system drive slows the whole computer (as far as the research supports) | D4 `disk_bar.py` |
| 19 | Device management: one driver per device | Recap in two lines: the OS detects a device, loads its driver, and gives apps one common way to use it (Lecture 6). New here: the OS also settles who uses a device when two apps want it, such as two apps and one camera | E `device-stack` |
| 20 | Application management: install, update, start, remove | The OS installs apps, often from an application store; keeps them updated; decides which start when you sign in; and removes them cleanly. Two rules to remember. Every app that starts at sign-in takes its RAM from then on, whether or not anyone uses it; an app that does not start at sign-in takes a moment to open the first time. Updates fix faults and often need a restart; you choose when, or the OS chooses for you. Apps ask the OS for permission to use the camera, the microphone, or your location (Lecture 6's camera setting) | - |
| 21 | Access control: who are you, and what may you do? | User accounts and signing in. A standard account and an administrator account differ in what they may change: installing software, changing settings for everyone, seeing other users' files. When a standard account tries to install something, the OS stops and asks for an administrator. Work in a standard account. On a shared computer: signing out closes your apps; switching users leaves them open, still holding their RAM. Lecture 8 shows permissions on single files; Lecture 23 returns to proving who you are | D5 `accounts.py` |
| 22 | Discuss | "Have you used a computer where you were not allowed to install or change something, at school, at work, or on a family computer? Who decided, and was it a fair limit?" | - |
| 23 | A student's hobby project now runs most of the world's computers *(history)* | Unix at Bell Labs (1969); the Macintosh (1984) and Windows (1985) bring windows and a mouse to home computers; in 1991 Linus Torvalds, a student in Helsinki, posts that he is writing a free operating system as "just a hobby." Linux now runs Android phones, most web servers, and many embedded devices (dates, the quotation, and the present-day claims from the research file) | G2 a 1991 student desk with a beige PC, no people |
| 24 | **Part 3: Four Kinds of Operating System** | Section slide | - |
| 25 | The same jobs on four kinds of machine | Table: type · built for · examples · what it gives up. Mobile device: touch, battery, radios; Android, iOS. Desktop/workstation: a keyboard, a pointer, many windows; Windows, macOS, Linux, ChromeOS. Server: many users at once, running for months, often no screen; Windows Server, Linux. Embedded: one job inside a device, little memory, often no screen; a thermostat, a router, a car's systems | T |
| 26 | Mobile and desktop: one person, one screen | Mobile systems run one or two apps in view, pause apps in the background to save battery, and install from an application store. Desktop systems show many windows and let you install from many sources. A console and a smart TV run systems close to these | D6 `sprite_row.py`: smartphone, tablet, laptop, desktop-tower, game-console |
| 27 | Server and embedded: no one is sitting at them | A server OS serves many people over a network and is managed from another computer (Lecture 1's servers). An embedded OS is built into a device and does one job; a modern car has dozens of small computers (Lecture 1's CAN). Some must answer within a fixed time (real-time, in `.more`) | D7 `sprite_row.py`: server-rack, router, thermostat, smart-lock, video-doorbell |
| 28 | Who decides which apps you may install? *(ethics)* | A "walled garden": the maker of the OS approves every app and takes a share of sales. For: review catches some malicious apps, and one store is simple. Against: one company decides what you may run on a device you own, and sets the price for reaching you. Recent court cases and laws (Epic Games v. Apple; the EU's Digital Markets Act) have forced changes, which differ by region (every specific from the research file) | - |
| 29 | Discuss | "Should the company that makes your phone's OS decide which apps you can install? Is your answer the same for a child's phone, a work laptop, and a car?" | - |
| 30 | Troubleshooting ticket | "My laptop got very slow." Which step first, and what would you ask? (identify the problem: what changed, an update, a new app, or nothing; then question the obvious in the task manager: CPU, memory, and free disk space) | - |
| 31 | Play: Be the OS for a Day | `::: {.game kind="osday"}`. Start it in class: about 5 minutes, and pairs may share a screen; everyone sees the first day go badly. Finish as homework and hand in the completion code for a clean day | - |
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
| 3.2 disk management | 11, 18, 30, 31 |
| 3.2 task and process management | 11–17, 30, 31 |
| 3.2 application management | 11, 20, 28, 30, 31 |
| 3.2 device management | 9, 11, 19, 31 |
| 3.2 access control | 11, 21, 22, 31 |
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
| D3 | A task-manager table: process name, CPU %, memory, status, with one row "Not responding"; values passed in so the worked example matches the tables the game draws in the page | new `task_table.py` |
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

**No practice problem.** Fitting apps into RAM is already practiced, with each
student's own numbers, in Lecture 4's "Build It for the Client"; this lecture does not
repeat it. The game below is the lecture's practice. (The first draft's game, "End
Task", asked the student to pick one process per round. That is one rule applied once a
round, which `docs/games.md` now calls a practice problem. Its task-manager table
survives as one kind of decision inside the day.)

**Game `osday`, "Be the OS for a Day"** (slide 31; build, run, revise; uses the shared
shell `theme/games/run.js`; `theme/games/osday.js`, `osday.css`,
`tests/game-osday.test.js`, `tests/game-run.test.js`).

*Prototype, 2026-12-21.* Built, and on the unlinked page `prototypes.qmd`. It differs
from the design below in small ways: the drive has six items, not more, and a run asks
three or four questions. Six first-time playtests by simulated readers, in a terminal
with `tools/play_run.js`: five reached a clean day, on run 3 or 4; one did not in five
runs (before the minutes target was widened). Their own estimates of a student's time
ran from 10 to 15 minutes up to 30 to 40, so the game sits at the top of the 5 to 15
minute range or above it. It has not been timed with a real student in a browser; do
that before it goes on slide 31, and cut a decision (the drive is the first candidate)
if it runs long.

*The setting.* The small office has one shared computer at the front desk. Three people
use it through the day. The student looks after it: they decide how it is set up
before the office opens, and they are called over when something goes wrong. The
opening screen says this in four sentences and states the computer's RAM and drive.

*What the student sets up* (one panel per job, in the lecture's words):
- **Accounts** (access control): for each of the three people, standard or
  administrator.
- **Handover** (access control and RAM): when the next person takes the desk, the last
  one signs out, or the computer switches users.
- **Start at sign-in** (application management): a tick beside each of five or six
  apps.
- **The drive** (disk management): eight items with size, owner, and date last opened.
  For each: keep, remove, or move to the external drive (moving takes minutes before
  opening time).
- **Updates** (application management): one update is waiting. Install it before
  opening, at an hour the student picks from the day's diary, or put it off.

During the run the day stops two or three times and asks the student to act: twice at
a task-manager table (wait, end one named process, or restart the computer), and once
when the OS asks for an administrator to approve an installer (approve or refuse).

*What is generated per game code.* The RAM (8 or 16 GB) and the drive's size and free
space; the three people, the apps each uses, and how often; each app's memory; the
eight drive items, of which two or three will be asked for during the day; the diary
(when the desk is busy and when it is empty); which app has the fault that the waiting
update fixes; where the downloaded installer came from; the task tables; and the order
and times of the events. The setup the student first sees is "how the last person left
it": everyone an administrator, most apps starting at sign-in, the drive nearly full,
the update put off.

*The events of one day* (ten or eleven are drawn; each is judged by a rule on the slide
named):

| Event | What decides how it goes | Slide |
|---|---|---|
| Opening: the first person signs in | The apps that start at sign-in load and take their RAM | 12, 20 |
| First use of an app that did not start at sign-in | A short wait, once | 20 |
| The second person takes the desk | Sign out, or switch users and keep the first person's apps in RAM | 21 |
| Memory in use passes the installed RAM | The OS borrows the drive and everything slows until something is closed | 13 |
| A new printer is plugged in | Plug and play: the OS loads a driver and it prints. Its scanning app must be installed, which needs an administrator | 19, 20, 21 |
| A large file must be saved | It fits in the free space, or the save fails | 18 |
| An app stops responding while another holds unsaved work | The student acts at the task table | 15, 16, 17 |
| Someone runs an installer they downloaded | An administrator's account lets it through; a standard account makes the OS ask, and the student approves or refuses after reading where it came from | 20, 21; Lecture 6, slide 9 |
| The update wants its restart | It comes at the time the student chose, or at a time the OS chooses | 20 |
| Someone asks for a file from the drive | It is there, on the external drive, or gone | 18 |
| The afternoon: the computer is slow and nothing says "Not responding" | The student acts at a second task table | 13, 16 |
| Closing: everyone signs out | Anything still unsaved at a forced restart is lost | 16, 20 |

Two events are things the OS simply does (the driver for the printer, turns on the CPU
while two people's apps run). They have no decision; the log reports them so that all
five jobs appear in every day.

*The judge.* Any setup and any choices in the run produce three totals, each from the
rules above:
- **work lost**: unsaved work in a task that was ended or caught by a restart; a file
  that was removed and then asked for; a save that failed;
- **minutes waited**: slow sign-ins, time with memory over the installed RAM, first
  opens, waiting for an administrator who is out, fetching a file from the external
  drive, moving files before opening, the update's own minutes;
- **unwanted software**: an installer from an unknown download site that was allowed
  to run. It then starts at sign-in on later runs of the same day and takes RAM.

A **clean day** is no work lost, no unwanted software, and minutes waited within par.
Par is the fewest minutes any setup can reach for that game code, found by search, plus
a fifth. Every amount that decides an outcome differs from its limit by at least 20%
(the memory total against the RAM, the file against the free space), so rounding never
decides. The task tables follow slide 16's order: an app marked "Not responding"; if
none, the app using the most memory when memory is nearly full; never a system process;
and if the app still responds and holds unsaved work, wait and let the person save.

*Trade-offs.* Three pulls, so no extreme scores best:
- **Convenience against protection.** With everyone an administrator, the scanning app
  installs at once and so does the unwanted installer. With no administrator at the
  desk, the unwanted installer is stopped and the scanning app waits until the owner is
  back.
- **Ready against roomy.** Every app at sign-in means no first-open waits and a full
  RAM by mid-morning. No app at sign-in means a wait at each first open, which is small
  for an app used once and large for the booking app everyone opens all day.
- **Safe against interrupted.** The update before opening delays the first customer on
  a busy morning; at a quiet hour it costs little, and the diary shows which hour that
  is; put off, the fault it fixes stops an app in the afternoon and the OS restarts the
  computer at a time of its own.
The drive has the same shape: remove everything old and a file someone needs is gone;
remove nothing and the save fails; moving is safe but costs minutes.

*What the first run usually gets wrong.* Most students run the day as it was left, or
change one thing. The log is a list of times, in the lecture's words, and it reports
causes without naming the change to make:
- "9:40. Memory in use: 9.6 of 8 GB. The OS moved data to the drive. Everything slowed.
  12 minutes lost."
- "11:15. Sam ran an installer from a download site. Sam's account is an administrator,
  so the OS let it change the computer for everyone."
- "14:05. The drive had 1.2 GB free. The 3 GB video could not be saved."
The first screen does not show who will ask for which file, how often each app is
used, or which hour is quiet. The student finds these in the people's descriptions, the
drive items' owners and dates, the diary, and the first day's log.

*Length.* A first play, by parts: reading the setting and looking over the setup as it
was left, about 2 minutes; the first run with its three decisions, 2 minutes; reading
the log and changing the setup, 3 minutes; a second run, 2 minutes; one more change and
a third run, 2 to 3 minutes. About 11 minutes to a clean day, inside the 5 to 15 the
rules ask for. The completion code carries the game code and the student's best day;
the target to hand in is one clean day. The three first-time play-throughs that
`docs/games.md` asks for are run before the game goes into the lecture.

*Tests.*
- A search over setups and in-run choices finds a clean day for every game code (the
  three totals depend on mostly separate parts of the setup, so the search is small),
  and the tests run it over thousands of codes.
- Shortcut strategies are played over thousands of codes and must fall clearly short
  of a clean day: everyone an administrator; no administrator; every app at sign-in;
  none; remove every old item; keep every item; always end the process with the biggest
  number; always restart; always approve; always refuse; put the update off.
- The setup as it was left never gives a clean day.
- For each event, the log's reason is checked against the slide rule it cites, and the
  same setup and choices always give the same day.

*The two rules.* One judge: every total is computed, and each log line cites a rule
from slides 13 to 21. Symptoms, not diagnoses: people say what they noticed ("it has
been spinning for a while"), and the log gives causes only after the student has
committed to a run. No free guessing: a run can be repeated, but the two or three
decisions inside it must be made again each time, and the people's needs stay the same
within a game code, so trying setups at random is slower than reading the log. New
game codes change who needs what, so only the method carries over.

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
selected, since "Be the OS for a Day" is the lecture's one game on the slides.

No lab widget is planned: the game's setup panels do that job.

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
questions plus two scenes with Tariq; Lecture 8 supplies the second half. Matching pairs
each management job with an example of it, and each OS type with a device; multiple
choice covers the interface idea, what a process is, what happens when RAM is full,
standard vs. administrator accounts, and "which job is this?" scenarios; ordering puts
the steps for an app that has stopped responding in order; one numeric question reuses
slide 13's example with other numbers; cloze covers the definitions. Scenes draw on the game's setting, the office's shared
front-desk computer: Tariq is called over to a slow computer and reads its task-manager
table before a paired "which task would you end, and what would it cost?" question;
and Tariq sets up accounts for the three people at the desk before a question on what a
standard account may not do.

## Draft notes (2026-12-21)

The first draft is `lectures/07-operating-systems.qmd`: 40 slides (the plan's 39, with a
third glossary slide). What changed from the table above, and why:

- **Research reach.** The drafting session could open developer.android.com,
  developer.apple.com, and raw.githubusercontent.com only. Microsoft Learn pages were read
  from their source files in Microsoft's public MicrosoftDocs repositories, and refs.bib
  points there. Every claim that could not be opened is listed under `unverified:` in its
  research file (`os-basics`, `task-manager`, `os-history`, `os-types`, `walled-gardens`).
- **Slide 7:** the history of one-program-at-a-time computers was cut (no source); the
  slide is the thought experiment only.
- **Slide 12:** retitled "Processes share the CPU and RAM" to fit one line; details moved
  to `.more`.
- **Slide 17:** step rows shortened; the restart discussion is one line plus `.more`.
- **Slide 18:** "a nearly full system drive slows the whole computer" is not claimed (no
  source); the `.more` block says so.
- **Slide 21 and D5:** "seeing other users' files" became "changing the computer's clock",
  which Microsoft's User Account Control page states. Signing out vs. switching users stays
  on the slide without a citation (the game's rule; no vendor page opened).
- **Slide 23:** retitled "Linux began in 1991 and now runs inside every Android phone". Cut:
  the "just a hobby" quotation and its date, "a student in Helsinki", the Macintosh and
  Windows release years, and "most web servers". Unix is dated "about 1970" (Spinellis).
- **Slide 25:** the "what it gives up" column was dropped (no source); Linux is not listed
  as a server example (no source opened).
- **Slide 27:** "dozens of computers in a car" became "many small computers".
- **Slide 28:** the U.S. ruling is described as Apple's notice describes it ("a United
  States court decision", 2025); Epic Games is not named. The "against" side is the
  course's summary, not a quotation, and the `.more` block says so.
- **Slide 32:** the Bureau of Labor Statistics figures come from
  `curriculum/data/bls-computer-it-occupations.yml` (accessed 2026-10-22); bls.gov could
  not be reached to re-check them. "What they do" has no source.
- **Built 2026-12-27:** the Help Desk ticket "My laptop got very slow" and the reading-only
  Help Desk game that uses it (`lecture="7"`). Its causes differ from the design above,
  because the lecture does not say that a full drive, an update, or a long time without a
  restart slows a computer: a new app that starts at sign-in, an app keeping the CPU busy,
  another account still signed in, too many apps open, a frozen app, and an app doing a
  long job. Problem set 4's first half lives in the LotRD repository.
- **Images:** G1 to G3 are in (sheet `images/sheets/s11-l07-scenes.md`), on the title and
  slides 23 and 32.

## AI update, December 2026

- Career spotlight slide: one new line on starting out, and a `.more` block that sets three
  kinds of evidence side by side: the BLS projection, the Yale Budget Lab tracker (all
  workers), and the Stanford "Canaries" paper of August 2026 (workers aged 22 to 25).
- The 19% is a gap against less-exposed jobs, not a fall of 19%. Older articles quote 13%
  or 16% from a different measure; do not mix them.
- Not done: what BLS says about AI and this job. bls.gov refuses automated readers.

## Open questions

1. **How far to take memory.** Slide 13 says only that a full RAM makes the OS use the
   drive and slows the computer. Recommended: keep "virtual memory" and "paging" as
   names in the reading only; Tech+ 3.2 does not list them.
2. **Where the Help Desk ticket is played.** One game per lecture on the slides is the
   rule in `docs/games.md`. Recommended: "Be the OS for a Day" on the slides, Help Desk
   with the new ticket on the reading page, and the ticket slide (30) for the class
   discussion.
3. **The car in the driving question.** The outline says "your car"; Lecture 6's
   closing slide said "your game console." Recommended: keep the outline's wording here
   and show both on slide 25; no change to Lecture 6.
4. **Present-day Linux claims on slide 23.** "Most web servers" and "Android" need a
   current, citable source each. Recommended: keep only the claims the research file
   can source, and date them on the slide.
5. **Scope of the game's first version.** This game is built first, and the shared
   shell `run.js` with it. Recommended: a first version with eight events, two
   decisions in the run (one task table and the installer), and six drive items; add
   the second task table and the remaining events once three first-time players have
   finished inside 15 minutes.
6. **Decisions inside a run.** The other build-run-revise games may not need them.
   Recommended: build "an event that stops and asks" into `run.js` now, since this game
   needs it and retrofitting a shell is costly.
7. **The unwanted installer.** Malicious software is Lecture 24's. Recommended: the
   game calls it "software nobody asked for" from "a download site," shows only what
   slide 21 and Lecture 6 state (who may install, and where software should come from),
   and leaves the word "malware" for later.
