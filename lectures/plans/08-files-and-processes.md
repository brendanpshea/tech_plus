# Lecture 8 plan: Files, Processes, and the Command Line

Outline entry: `files-and-processes` · teaches Tech+ **3.1**, the components of an OS:
filesystem characteristics (compression, encryption, types and extensions), file
management (folders/directories, permissions, naming restrictions), system applications
and utilities, services, processes, drivers, and interfaces (console/command line,
graphical user interface, file attributes and properties) · reinforces 3.2 access
control, task and process management, disk management, and device management, and 1.4 ·
previews 6.4 plain text vs. cipher text · acronyms CLI, GUI, SID, MP3, MP4 · history:
Engelbart's 1968 "Mother of All Demos" and Xerox PARC, where the mouse and the GUI came
from, and who borrowed from whom · career: network and computer systems administrators
(BLS). Encryption in full waits for Lecture 24; passwords and authentication wait for
Lecture 22; scripts and programming languages wait for Lecture 15.

The driving question, "What really happens when you double-click a file?", is posed on
slide 5 and answered on slide 23: the OS reads the extension, finds the app for it,
checks your permission, starts a process, and the app opens the file by its path. The
lecture's spine: **a file is a name, a place, and a set of facts about it; a process is
a program that is running.** Part 1 covers the name, the place, and the facts; Part 2,
who may open it; Part 3, what is running; Part 4, the two ways to ask for all of it, a
GUI and a command line.

Two procedures get the method → worked example → practice treatment:
1. **Reading a path:** start at the drive or root, and go down one folder per separator
   to the file's name and extension. Practice: `path`, with each student's own folder
   tree.
2. **Reading a permissions list:** find the person, add the groups they belong to, and
   read what each entry allows. Practice: `perms`.

Two threads add depth without new procedures: **the same job, two ways** (every action
in Part 1 is shown again in Part 4 as a typed command, so the command line is new
wording for known ideas), and **built on Lectures 6 and 7** (drivers were taught in
Lecture 6 and processes in Lecture 7; slides 21 and 22 place them among the OS's
components and add only services and utilities).

Terminal output appears as text in code blocks (slides 26 and 28), which is not a
screenshot. File Explorer, Properties, and permission dialogs are described in words or
drawn in code.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated pixel art, **T** a Markdown table on the slide. A dash
means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Files, Processes, and the Command Line** | Title slide | G1 archive hall |
| 2 | Bell ringer | "Think of a file you could not find when you needed it. Where did it turn out to be, and how did you find it?" | - |
| 3 | Where we left off | Recap: the OS shares, translates, organizes, and guards. Quick check: what do we call a program that is running? Which kind of account may install software for everyone? (a process; an administrator) | - |
| 4 | Learning outcomes | Read a path, and name files within an OS's naming restrictions (3.1); tell a file's type from its extension, and read its attributes and properties (3.1); explain compression and file encryption (3.1); read a permissions list (3.1); identify processes, services, drivers, and system utilities (3.1); do one job in a GUI and at a command line (3.1) | - |
| 5 | Think about it | "What really happens when you double-click a file?" Write the steps you think the computer takes; answered on slide 23 | - |
| 6 | **Part 1: Files and Folders** | Section slide | - |
| 7 | A file is a name, a place, and a set of facts | A file is a named block of data on a drive (Lecture 4). Name: `budget.xlsx`. Place: the folder it is in. Facts: its size, its dates, who may open it. The file system (Lecture 7's disk management) keeps all three | D1 `file_card.py` |
| 8 | Folders nest, and a path is the route to a file | Folders (directories) hold files and other folders, like a tree. A path lists the folders from the top down to the file. Windows: `C:\Users\Ada\Documents\budget.xlsx`. macOS and Linux: `/home/ada/Documents/budget.xlsx`. A drive letter and backslashes on Windows; one root and forward slashes elsewhere | D2 `folder_tree.py` |
| 9 | How to read a path | Method: 1. Start at the drive letter or the root. 2. Each separator means "go into this folder." 3. The last part is the file's name; what follows the last dot is its extension. Worked example in a `.steps` table on D2's tree, then the reverse: given the tree and a file, write its path | T `.steps` · D2 highlighted |
| 10 | Your turn: your own tree | `::: {.game kind="practice" problem="path"}` | - |
| 11 | The extension says what kind of file it is | Table: extension · kind · opens with. `.txt` text; `.docx` document; `.xlsx` spreadsheet; `.pdf` page layout; `.jpg`, `.png` picture; `.mp3` sound (MP3, Moving Picture Experts Group Layer 3 Audio); `.mp4` video (MP4, Moving Picture Experts Group Layer 4); `.zip` compressed folder; `.exe` a program (Windows). The OS keeps a list of which app opens each extension. Renaming the extension does not change the contents | T |
| 12 | File names have rules | Naming restrictions on Windows: these characters are not allowed: `\ / : * ? " < > |`; some names are reserved; paths have a length limit. macOS and Linux forbid fewer characters, and Linux treats `Report.txt` and `report.txt` as two files. A safe habit: letters, digits, hyphens, underscores, one dot (exact rules from the research file) | T |
| 13 | Every file carries attributes and properties | Properties: size, type, where it is, when it was made and changed. Attributes: read-only and hidden (Windows). Right-click and choose Properties (Windows) or Get Info (macOS). Sizes use Lecture 3's units | D1 `--part facts` |
| 14 | Compression makes files smaller | A compressed (zipped) folder packs many files into one smaller file; extract it to use them. Lossless compression gives back every bit (`.zip`, `.png`). Lossy compression throws away detail you are unlikely to notice (`.jpg`, `.mp3`, `.mp4`), which ties back to Lecture 2's analog and digital | D3 `compress_bar.py` |
| 15 | Encryption scrambles a file so only a key holder can read it | Plain text is readable; cipher text is the scrambled form. A file system can encrypt single files or a whole drive, so a lost laptop does not give up its files. A preview: Lecture 24 explains how. Compression saves space; encryption keeps secrets | D4 `plain_cipher.py` |
| 16 | **Part 2: Who May Open It** | Section slide | - |
| 17 | Permissions say who may do what with a file | Each file and folder has a list: a user or a group, and what they may do. Read: open and copy. Write (modify): change or delete. Execute: run it as a program. This is Lecture 7's access control, applied to one file. Windows identifies each account by a Security Identifier (SID), a long number, so renaming an account keeps its permissions (CompTIA's list prints SID as "System Identifier," an Oracle database term) | D5 `perm_list.py` |
| 18 | How to read a permissions list | Method: 1. Find the person's own entry. 2. Add every group they belong to. 3. Read what the entries allow; on Windows a "deny" entry wins. Worked example in a `.steps` table: a shared folder for a class project, the teacher, the group "Students," and one student. Then `::: {.game kind="practice" problem="perms"}` | T `.steps` · D5 |
| 19 | Discuss | "Who should be able to read your files on a shared family or school computer: only you, an administrator, a parent? Does it change if the files are homework, photos, or messages?" | - |
| 20 | **Part 3: What Is Running** | Section slide | - |
| 21 | Processes you start; services start themselves | A process is a running program (Lecture 7). A service is a process that runs in the background with no window, usually from startup, and waits to be needed: the print spooler that holds Lecture 6's print jobs, the update service, the service that keeps the clock right. Services can be stopped, started, and restarted | D6 `process_service.py` |
| 22 | Drivers and utilities complete the set | Drivers: the translators for devices (Lecture 6), loaded by the OS. System applications and utilities: the tools that come with the OS to manage it: a file manager, a task manager, settings, disk cleanup, backup, and a terminal. Table: component · what it is · an example | T |
| 23 | What happens when you double-click a file | Five steps on one picture: 1. The OS reads the extension. 2. It finds the app for that extension. 3. It checks that you have permission to read the file. 4. It starts a process for the app. 5. The app opens the file by its path. Answers slide 5; each step is one part of this lecture | D7 `double_click.py` |
| 24 | **Part 4: Two Ways to Ask** | Section slide | - |
| 25 | The mouse and the window were shown in 1968 *(history)* | 9 December 1968: Douglas Engelbart's team demonstrates a mouse, windows, hypertext, and shared editing in one 90-minute session, later called the "Mother of All Demos." Xerox PARC builds the Alto (1973) with a graphical user interface (GUI): windows, icons, menus, a pointer. Apple's team visits PARC in 1979; the Macintosh follows in 1984 and Windows in 1985. Who borrowed from whom is still argued (dates and claims from the research file) | P23 Engelbart's first mouse (object, not a person) |
| 26 | At a command line, you type what you want | A command-line interface (CLI), also called a console or terminal: a prompt shows the folder you are in; you type a command, often with options and a name, and read the answer as text. Windows: Command Prompt or PowerShell. macOS: Terminal. Linux: a terminal. One annotated line as text: the prompt, the command, the argument | D8 `command_parts.py` |
| 27 | The same job, two ways | Table: job · in the GUI · Windows command · macOS/Linux command. List a folder: open it · `dir` · `ls`. Change folder: double-click · `cd` · `cd`. Make a folder: New folder · `mkdir` · `mkdir`. Copy: copy and paste · `copy` · `cp`. Move or rename: drag, or Rename · `move`, `ren` · `mv`. Delete: Delete key · `del` · `rm`. See what is running: task manager · `tasklist` · `ps` | T |
| 28 | Worked example: tidy a folder from the command line | A short session as text in a code block, Windows commands: `dir`, `mkdir Archive`, `move report-old.docx Archive`, `cd Archive`, `dir`. Each line is read aloud: what was asked, what came back. Why bother: commands can be repeated, saved, and sent to a computer with no screen (Lecture 7's servers). Deleting at a command line usually skips the recycle bin | T `.steps` with code |
| 29 | Troubleshooting ticket | "I can't open the file my teacher sent." Which step first, and what is the obvious thing to check? (identify the problem: what exactly happens, and what is the file's full name; then question the obvious: the extension and whether an app for it is installed, whether it is a compressed folder, and whether you have permission) | - |
| 30 | Play: Find the File | `::: {.game kind="terminal"}` | - |
| 31 | Career spotlight: network and computer systems administrators | BLS: what they do; education; median pay and outlook from the research file. "Why here": accounts, permissions, services, and the command line are their daily tools | G2 an administrator at a server rack with a laptop |
| 32 | Discuss | "The GUI is easier to learn and the command line is faster to repeat. Think of a task you do often on a computer. Would you rather click through it or type it, and why?" | - |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 9: Software at Work: Productivity, Collaboration, and Licensing. "Is it legal to install the software a friend sent you? How would you know?" | D9 `sprite_row.py`: laptop, tablet, smartphone |
| 35 | **Review** | Section slide | - |
| 36–38 | Glossary | File, folder (directory), path, root, drive letter, extension, file association · naming restriction, attribute, property, read-only, hidden · compression, lossless, lossy, encryption, plain text, cipher text · permission, read, write, execute, group, SID · process, service, driver, utility · GUI, CLI, console, prompt, command | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides, the top of the template's 30–40.

Reading-only checks (`{.check .reading-only}`, off the slides): after slide 12, "Which
of these four names would Windows refuse, and why?"; after slide 15, "A folder of
holiday photos is too big to email, and a tax form must stay private. Which needs
compression, and which encryption?"; after slide 22, "A printer's jobs wait in a queue
even with no window open. Process, service, driver, or utility?"; after slide 28,
"Which command lists the files in the folder you are in?" The Help Desk game with this
lecture's ticket is also reading-only.

Reading-version `.more` blocks: absolute and relative paths, and `..` for "up one
folder"; why Windows hides extensions by default and how to show them; reserved names
and the path length limit in full; what "hidden" does and does not protect; a table of
compressed sizes for the same picture and song, only with sourced or measured figures;
file-level and drive-level encryption by product name (BitLocker, FileVault), as names
only; Linux's `rwx` letters for owner, group, and others, read from one line of `ls -l`
shown as text; where services are listed on each OS; `taskkill` and `kill` beside
Lecture 7's task manager; PowerShell and Command Prompt, and why PowerShell also
accepts `ls`; the fuller PARC story and what Apple and Microsoft each said about it.
The reading's "Go further" block links to the CyberLab lab below.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.1 filesystem characteristics: compression | 14, 29 |
| 3.1 filesystem characteristics: encryption | 15 |
| 3.1 filesystem characteristics: types and extensions | 7, 9, 11, 23, 29 |
| 3.1 file management: folders/directories | 7–10, 27, 28, 30 |
| 3.1 file management: permissions | 17, 18, 23, 29 |
| 3.1 file management: naming restrictions | 12 |
| 3.1 system applications and utilities | 22 |
| 3.1 services | 21, 22 |
| 3.1 processes | 21–23, 27 |
| 3.1 drivers | 22 |
| 3.1 interfaces: console/command line | 26–28, 30 |
| 3.1 interfaces: graphical user interface (GUI) | 25, 27 |
| 3.1 interfaces: file attributes and properties | 7, 13 |
| Reinforces 3.2 access control, task and process management, disk management, device management; 1.4 | 3, 7, 17, 21, 22, 29 |
| Previews 6.4 plain text vs. cipher text | 15 |

Acronyms by slide: MP3 11, MP4 11, SID 17, GUI 25, CLI 26. SID is taught as Security
Identifier, per `curriculum/acronyms.yml`, with CompTIA's printed "System Identifier"
noted on the slide. The MP3 and MP4 expansions follow CompTIA's list.

Relations kept: processes (3.2, 3.1), drivers (2.4, 3.2, 3.1), and permissions (3.2,
3.1) are same-concept items, so slides 17, 21, and 22 build on Lectures 6 and 7 and say
so. 6.4 plain text vs. cipher text comes before 3.1 file encryption in
`relations.yml`; the outline lists it under `previews`, and slide 15 is that preview.

## Image work

**Existing (E):** props `laptop`, `tablet`, `smartphone`, `printer`, `flash-drive`,
`ssd` for diagram icons.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | A file as a card with three parts: its name and extension, its place (a short path), and its facts (size, dates, read-only, who may open it); `--part facts` enlarges the third part for slide 13 | new `file_card.py` |
| D2 | A folder tree four levels deep with one file highlighted and its path written beneath, in Windows form and in macOS/Linux form; `--highlight` steps down the path for slide 9. The practice problem and the game draw their own trees in the page, in the same style | new `folder_tree.py` |
| D3 | Compression as bars: a folder before and after zipping; one picture as lossless and as lossy, with the lost detail shown as a thinner bar. Proportions are illustrative unless the research file supplies measured sizes | new `compress_bar.py` |
| D4 | Plain text and cipher text: one short line readable, the same line scrambled, and a key between them | new `plain_cipher.py` (Lectures 13 and 24 can reuse it) |
| D5 | A permissions list: three rows (a user, a group, everyone else) against read, write, and execute, with ticks; values passed in for the worked example | new `perm_list.py` |
| D6 | Processes and services: apps with windows above a line, services with no window below it, the print spooler named | new `process_service.py` |
| D7 | The double-click in five numbered steps: extension, app, permission, process, path | new `double_click.py` |
| D8 | One command line with its parts labeled: prompt, command, option, argument | new `command_parts.py` |
| D9 | "Coming up next": laptop, tablet, smartphone | existing `sprite_row.py` |

**Photos (P):** P23, Engelbart's first mouse, the wooden prototype (an object; find a
freely licensed or public-domain photo and record its credit file). Optional P24, a
Xerox Alto. Photos of Engelbart himself are archival only, never generated; none is
planned.

**Generated (G):**
- G1, title: a great archive hall, with shelves branching like a tree and a clerk's
  desk at the entrance. Metaphor for the file system; no text.
- G2, career: a systems administrator standing at a server rack with a laptop. Literal;
  no text on the screen.

**Data (research files):**
- `curriculum/data/file-names.yml`: Windows naming rules (forbidden characters,
  reserved names, path length), macOS and Linux rules, and case sensitivity on each
  (Microsoft, Apple, and a Linux source).
- `curriculum/data/file-types.yml`: the common extensions on slide 11 and what each
  holds; how an OS associates an extension with an app; hidden extensions on Windows;
  which formats are lossless or lossy; CompTIA's expansions of MP3 and MP4 checked
  against the standards' own names.
- `curriculum/data/permissions.yml`: read, write/modify, and execute on Windows and on
  Linux; how group membership combines; "deny" on Windows; the SID (what it is, an
  example form, what happens on rename), from Microsoft's documentation.
- `curriculum/data/os-components.yml`: sourced definitions of a service and of a
  utility; the print spooler as a service; the utilities named on slide 22 and what
  each OS calls them.
- `curriculum/data/command-line.yml`: the commands on slide 27 with their documented
  behavior (Microsoft's command reference, POSIX or GNU pages), whether `del` and `rm`
  skip the recycle bin, and the exact text a Windows session prints for slide 28
  (typed on a real machine, or the slide's output is cut to what the documentation
  shows).
- `curriculum/data/gui-history.yml`: the date, length, and contents of Engelbart's
  demonstration; the Alto and its year; the 1979 PARC visit and what sources agree and
  disagree on; Macintosh and Windows release years (shared with Lecture 7's
  `os-history.yml`).
- Career: add the network and computer systems administrators page to
  `bls-computer-it-occupations.yml` (pay, outlook, education, access date).

## Interactive pieces

**Practice `path`** (slide 10; a new entry in `PROBLEMS` in `theme/games/practice.js`,
with a small tree drawn in the page; `tests/game-practice-l08.test.js`). Generated per
student: a folder tree of three or four levels with plain folder and file names, an OS
(Windows or macOS/Linux), and a target file. The student types the full path. The
answer is computed from the tree. Named mistakes: the drive letter or root left out;
the other OS's separator; the path stops at the folder; the extension left off; a
sibling folder with a similar name. A second form gives a path and asks for the folder
the file is in.

**Practice `perms`** (slide 18; same files). Generated: a file, three or four entries
(users and groups, each with read, write, or both), and who belongs to which group. The
student types the names of everyone who can change the file. Computed by the method on
slide 18. Typing the names, not choosing yes or no, removes the coin-flip. Named
mistakes: group membership ignored; read taken for write; a "deny" entry ignored (on
harder draws only).

**Game `terminal`, "Find the File"** (slide 30; `theme/games/terminal.js`,
`terminal.css`, `tests/game-terminal.test.js`). A small simulated command line in the
slide. It is not a real operating system: it knows `dir`, `cd`, `mkdir`, `copy`,
`move`, `ren`, and `del`, accepts the macOS/Linux names from slide 27 for the same
jobs, and says so on its first line. Each play generates a folder tree and a run of
jobs in a user's words ("Put last term's report in a folder called Archive").
- *One clearly correct answer:* the game checks the end state of the tree, not the
  commands typed, so any correct route counts. The shortest route is computed, and the
  score is the number of commands against that par.
- *Not given away:* a job names a file by a fact about it (the newest report, the
  largest video), so the student must list folders and read sizes and dates, as on
  slide 13. Files with similar names sit in sibling folders. Every command counts
  toward the score, so trying everything is not free, and deleting a needed file costs
  a life. Feedback names the mistake after the command runs: a wrong path, a missing
  extension, a folder that does not exist yet.
- Game code and completion code as in `theme/games/play.js`. The tests play generated
  games with the computed route and with random commands.
- Keyboard note: the game needs typing, so on a phone it shows the commands as buttons
  that fill the line.

**Troubleshooting ticket** (slide 29) and **Help Desk ticket** "I can't open the file
my teacher sent" (a new object in `theme/games/helpdesk-tickets.js`;
`node tools/check_tickets.js`). Six causes in three stories:
- *"It was made in a program I don't have":* no installed app is associated with the
  extension (slides 11, 23); the file was renamed and its extension is missing or wrong
  (slide 11).
- *"It came as one big attachment":* it is a compressed folder that must be extracted
  first (slide 14); the download did not finish, and Properties shows a size of zero
  (slide 13).
- *"It is on the class shared drive":* the student's account has no read permission
  (slides 17, 18); the shortcut points to a path that no longer exists because the
  folder was moved (slides 8, 9).

Asks (answers shared within a story): how did the file reach you; what happens when
you double-click it; has a file from this teacher opened before. Checks, each something
a technician can see: the full name with extensions shown; Properties (size and type);
the "open with" list for that extension; the permissions list for the student's
account; whether the path in the shortcut exists. The slow fix is installing an app for
the file type. The game sits on the reading page with this ticket selected.

No lab widget is planned: the simulated command line in "Find the File" does that job.

## CyberLab companion (optional, outside the lecture)

`cc-files-and-processes`, a planned 10 to 15 minute lab in CyberLab's "Computing
Concepts" course, linked only from the reading's "Go further" block. On a real Linux
machine in the browser, the student moves around folders (`pwd`, `ls`, `cd`), reads a
file's extension and its permissions (`ls -l`), and finds and stops a runaway process
(`ps`, `kill`). It uses the macOS/Linux column of slide 27's table, and the lab text
must teach each command itself, since this lecture shows the Windows names first.
Nothing in the lecture, the game, or the problem set depends on the lab. If the lab
exists when the lecture is written, the reading's `ls -l` example can be text captured
from its machine.

## Problem set

These slides supply the second half of set 4, `techplus_04_operating_systems.json`,
appended to Lecture 7's half: 25 questions plus two scenes with Ada. Once both halves
exist, set 4 is complete (50). Matching pairs extensions with kinds of file, and
components (process, service, driver, utility) with examples; multiple choice covers
naming restrictions, attributes, compression vs. encryption, GUI vs. CLI, and what a
SID is; ordering puts the five steps of a double-click in order, and the parts of a
path from the root down; cloze covers command names for a stated job; questions with a
drawn tree ask for a path, and questions with a drawn permissions list ask who can
change a file. Scenes: Ada helps a classmate who renamed a file's extension and now
cannot open it, before a paired question on extensions; and Ada tidies a shared folder
from the command line, before a "which command?" question.

## Open questions

1. **Which command line on the slides.** Recommended: Windows Command Prompt names
   first (`dir`, `copy`, `del`), with the macOS/Linux names in the same table, since
   most students own Windows machines and the exam is OS-neutral. The game accepts
   both. The alternative is PowerShell, which accepts `ls` but prints longer output.
2. **How much of Linux's `rwx` to show.** Recommended: read, write, and execute as
   words on the slides; the letters and one `ls -l` line in the reading only. The
   CyberLab lab then has something new to teach.
3. **Two practice problems or one.** `path` and `perms` both pass the "own answer to
   find" test. Recommended: build `path` first; add `perms` if the lecture runs short
   of time to practice Part 2, otherwise keep it for the reading page.
4. **A typing game on phones.** Recommended: keep the typed command line, with the
   command buttons as a fallback, and test it on a phone before the lecture is built
   around it.
5. **Where the session text on slide 28 comes from.** Recommended: type it on a real
   Windows machine and record the exact output in `command-line.yml`; do not write
   command output from memory.
