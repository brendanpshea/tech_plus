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

The game (slide 30), "Clean Up the Shared Drive", uses all four parts at once: the
student is given a messy shared folder and five goals, and may reach them by any
commands in any order. Five slides (13, 14, 23, 27, and 28) gained a line each to state
facts its judge uses; see Interactive pieces.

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
| 13 | Every file carries attributes and properties | Properties: size, type, where it is, when it was made and changed. Attributes: read-only and hidden (Windows). A hidden file is left out of a normal listing; the file manager has a "show hidden items" switch, and `dir /a` (`ls -a`) lists them. Right-click and choose Properties (Windows) or Get Info (macOS). Sizes use Lecture 3's units | D1 `--part facts` |
| 14 | Compression makes files smaller | A compressed (zipped) folder packs many files into one smaller file; extract it to use them. Lossless compression gives back every bit (`.zip`, `.png`). Lossy compression throws away detail you are unlikely to notice (`.jpg`, `.mp3`, `.mp4`), which ties back to Lecture 2's analog and digital. A file that is already compressed (`.jpg`, `.mp4`, `.zip`) hardly shrinks when you zip it; text, documents, and spreadsheets shrink a lot (to be confirmed in the research file) | D3 `compress_bar.py` |
| 15 | Encryption scrambles a file so only a key holder can read it | Plain text is readable; cipher text is the scrambled form. A file system can encrypt single files or a whole drive, so a lost laptop does not give up its files. A preview: Lecture 24 explains how. Compression saves space; encryption keeps secrets | D4 `plain_cipher.py` |
| 16 | **Part 2: Who May Open It** | Section slide | - |
| 17 | Permissions say who may do what with a file | Each file and folder has a list: a user or a group, and what they may do. Read: open and copy. Write (modify): change or delete. Execute: run it as a program. This is Lecture 7's access control, applied to one file. Windows identifies each account by a Security Identifier (SID), a long number, so renaming an account keeps its permissions (CompTIA's list prints SID as "System Identifier," an Oracle database term) | D5 `perm_list.py` |
| 18 | How to read a permissions list | Method: 1. Find the person's own entry. 2. Add every group they belong to. 3. Read what the entries allow; on Windows a "deny" entry wins. Worked example in a `.steps` table: a shared folder for a class project, the teacher, the group "Students," and one student. Then `::: {.game kind="practice" problem="perms"}` | T `.steps` · D5 |
| 19 | Discuss | "Who should be able to read your files on a shared family or school computer: only you, an administrator, a parent? Does it change if the files are homework, photos, or messages?" | - |
| 20 | **Part 3: What Is Running** | Section slide | - |
| 21 | Processes you start; services start themselves | A process is a running program (Lecture 7). A service is a process that runs in the background with no window, usually from startup, and waits to be needed: the print spooler that holds Lecture 6's print jobs, the update service, the service that keeps the clock right. Services can be stopped, started, and restarted | D6 `process_service.py` |
| 22 | Drivers and utilities complete the set | Drivers: the translators for devices (Lecture 6), loaded by the OS. System applications and utilities: the tools that come with the OS to manage it: a file manager, a task manager, settings, disk cleanup, backup, and a terminal. Table: component · what it is · an example | T |
| 23 | What happens when you double-click a file | Five steps on one picture: 1. The OS reads the extension. 2. It finds the app for that extension. 3. It checks that you have permission to read the file. 4. It starts a process for the app. 5. The app opens the file by its path. Answers slide 5; each step is one part of this lecture. One consequence: while a process has a file open, Windows may refuse to move, rename, or delete it, and says the file is in use (to be confirmed in the research file) | D7 `double_click.py` |
| 24 | **Part 4: Two Ways to Ask** | Section slide | - |
| 25 | The mouse and the window were shown in 1968 *(history)* | 9 December 1968: Douglas Engelbart's team demonstrates a mouse, windows, hypertext, and shared editing in one 90-minute session, later called the "Mother of All Demos." Xerox PARC builds the Alto (1973) with a graphical user interface (GUI): windows, icons, menus, a pointer. Apple's team visits PARC in 1979; the Macintosh follows in 1984 and Windows in 1985. Who borrowed from whom is still argued (dates and claims from the research file) | P23 Engelbart's first mouse (object, not a person) |
| 26 | At a command line, you type what you want | A command-line interface (CLI), also called a console or terminal: a prompt shows the folder you are in; you type a command, often with options and a name, and read the answer as text. Windows: Command Prompt or PowerShell. macOS: Terminal. Linux: a terminal. One annotated line as text: the prompt, the command, the argument | D8 `command_parts.py` |
| 27 | The same job, two ways | Table: job · in the GUI · Windows command · macOS/Linux command. List a folder: open it · `dir` · `ls`. Change folder: double-click · `cd` · `cd`. Make a folder: New folder · `mkdir` · `mkdir`. Copy: copy and paste · `copy` · `cp`. Move or rename: drag, or Rename · `move`, `ren` · `mv`. Delete: Delete key · `del` · `rm`. See what is running: task manager · `tasklist` · `ps`. Stop a process: End task · `taskkill` · `kill`. Some jobs are easier in the GUI: Properties, compressing, and the permissions list (slides 13, 14, 18) | T |
| 28 | Worked example: tidy a folder from the command line | A short session as text in a code block, Windows commands: `dir`, `mkdir Archive`, `move report-old.docx Archive`, `cd Archive`, `dir`. Each line is read aloud: what was asked, what came back. A `dir` listing shows each file's date and size, so you can find the oldest and the largest without opening anything. Why bother: commands can be repeated, saved, and sent to a computer with no screen (Lecture 7's servers). Deleting at a command line usually skips the recycle bin | T `.steps` with code |
| 29 | Troubleshooting ticket | "I can't open the file my teacher sent." Which step first, and what is the obvious thing to check? (identify the problem: what exactly happens, and what is the file's full name; then question the obvious: the extension and whether an app for it is installed, whether it is a compressed folder, and whether you have permission) | - |
| 30 | Play: Clean Up the Shared Drive | `::: {.game kind="tidy"}`. Start it in class: about 5 minutes to read the goals and look around the drive, and pairs may share a screen. Finish as homework and hand in the completion code | - |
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
only; how to zip from a command line (`tar` on Windows, `zip` elsewhere), if sourced; Linux's `rwx` letters for owner, group, and others, read from one line of `ls -l`
shown as text; where services are listed on each OS; `taskkill`'s and `kill`'s options beside
Lecture 7's task manager; PowerShell and Command Prompt, and why PowerShell also
accepts `ls`; the fuller PARC story and what Apple and Microsoft each said about it.
The reading's "Go further" block links to the CyberLab lab below.

**If class is 50 minutes.** Parts 1 and 2 with their two practice problems fill about
half of it. Leave for the reading: slides 14, 15, 22, and 25. On slide 27 teach four rows
aloud (list, change folder, make a folder, move or rename) in the class's own system, and
leave the other rows and the second syntax as a reference. Start the game in class and
finish it as homework. The lecture is drafted with every slide in place; this is a guide
to what to skip, not a list of cuts to make in the file.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.1 filesystem characteristics: compression | 14, 29, 30 |
| 3.1 filesystem characteristics: encryption | 15 |
| 3.1 filesystem characteristics: types and extensions | 7, 9, 11, 23, 29, 30 |
| 3.1 file management: folders/directories | 7–10, 27, 28, 30 |
| 3.1 file management: permissions | 17, 18, 23, 29, 30 |
| 3.1 file management: naming restrictions | 12, 30 |
| 3.1 system applications and utilities | 22 |
| 3.1 services | 21, 22 |
| 3.1 processes | 21–23, 27, 30 |
| 3.1 drivers | 22 |
| 3.1 interfaces: console/command line | 26–28, 30 |
| 3.1 interfaces: graphical user interface (GUI) | 25, 27, 30 |
| 3.1 interfaces: file attributes and properties | 7, 13, 30 |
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
  which formats are lossless or lossy; a source for "already compressed files hardly
  shrink again"; CompTIA's expansions of MP3 and MP4 checked
  against the standards' own names.
- `curriculum/data/permissions.yml`: read, write/modify, and execute on Windows and on
  Linux; how group membership combines; "deny" on Windows; the SID (what it is, an
  example form, what happens on rename), from Microsoft's documentation.
- `curriculum/data/os-components.yml`: sourced definitions of a service and of a
  utility; the print spooler as a service; the utilities named on slide 22 and what
  each OS calls them.
- `curriculum/data/command-line.yml`: the commands on slide 27 with their documented
  behavior (Microsoft's command reference, POSIX or GNU pages), whether `del` and `rm`
  skip the recycle bin, `taskkill` and `kill`, `dir /a` and `ls -a`, what Windows
  says when a file is in use by another process, and the exact text a Windows session prints for slide 28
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

**Game `tidy`, "Clean Up the Shared Drive"** (slide 30; build to an end state;
`theme/games/tidy.js`, `tidy.css`, `tests/game-tidy.test.js`; game code and completion
code from `theme/games/play.js`. It does not use `run.js`: nothing is run against a
list of events. The student works on the drive directly and the judge reads the end
state.) It replaces the first draft's "Find the File", which gave one job at a time
with one shortest route.

*Prototype, 2026-12-21.* Built on the shared shell and kit (`theme/games/run.js`,
`tests/run-kit.js`) and on the unlinked page `prototypes.qmd`, so it is a build-run-revise
game: plan the clean-up, run it, answer two "file in use" questions, revise. It is
smaller than the design below. It has four jobs (Archive with one hidden old file, the
renamed photo, free space by compression, Invoices permissions). Cut: the name and
extension clash, the copies check, delete, and the command-line pane. Three first-time
playtests by simulated readers, in a terminal: a full score on run 1, 2, and 2, and an
estimate of 8 to 12 minutes each. That is on the easy side; the terminal shows the
hidden file, which the browser does not, so students may need one more run. Not yet
timed with a real student. Two things the game uses are not on a Lecture 8 slide and
need a slide line or a cut: telling the renamed photo by its size and camera number,
and the size of the saving from compression (the panel states 60% and 3%).

*The setting.* The small office keeps its work in one shared folder, and nobody has
tidied it for two years. The office manager has left a note with five things that must
be true by the end of the day. The student is the person who looks after the
computers. The opening screen says this in four sentences.

*The tools.* Two panes on the same drive, which is Part 4's "two ways to ask":
- **A simulated command line.** It is not a real operating system and says so on its
  first line. It knows slide 27's commands: `dir` (and `dir /a`), `cd`, `mkdir`,
  `copy`, `move`, `ren`, `del`, `tasklist`, `taskkill`, and accepts the macOS/Linux
  names for the same jobs. On a phone the commands are buttons that fill the line.
- **A file pane** for the jobs slide 27 calls easier in the GUI: Properties for the
  selected file (size, type, dates, read-only, hidden: slide 13), "Compress" (slide
  14), "Show hidden items" (slide 13), and the permissions list of a folder, with a
  tick for read and for write beside each user and group (slides 17 and 18).
Every action in either pane counts as one step.

*What is generated per game code.* A folder tree of four levels with 40 to 60 files:
names, extensions, sizes, dates, owners, attributes; three or four groups and who
belongs to each; four or five running processes, each with a user, a status, the file
it has open, and whether it holds unsaved work; and **five goals drawn from a pool of
seven**, written in the office manager's words:

| Goal in the pool | What the student must find out | Slides |
|---|---|---|
| Archive: everything last changed before this year goes into a folder called Archive | Dates, in `dir` or Properties; a name such as `plan-2025.docx` may have been changed last week | 13, 27, 28 |
| "Kim renamed the team photo and now it opens as scrambled text" | Which file: a picture-sized file with a text extension, among the camera's `.jpg` files | 11, 13 |
| Make room: free a stated amount of space without losing anything anyone needs | Which files shrink when compressed and which hardly do; which files are true copies (same size and date) | 13, 14 |
| Only the Accounts group may change the Invoices folder; everyone may still read it | Who is in which group, and what the list allows now | 17, 18 |
| "Two files will not open on the office's Windows computers" | Names that break Windows's naming restrictions, and two names that differ only in capital letters | 12 |
| "There should be a settings file in Templates, but I cannot see one" | A hidden file, and its hidden attribute | 13 |
| "The old price list will not move. It says it is in use" | Which process has it open, and whether that process is someone's unsaved work or a background process that has stopped responding | 21, 23; Lecture 7, slide 16 |

*The hidden truth, and where goals collide.* Nothing the goals depend on is on the
first screen; the student must list, open Properties, and read `tasklist`. The
generator plants collisions, at least two per game:
- a file that belongs in Archive is open in a process, so it will not move until the
  process is dealt with;
- the largest files are videos and pictures, which hardly shrink; the room is in the
  documents and in the copies;
- a "copy" by name is not a copy: `budget-copy.xlsx` differs in size and date from
  `budget.xlsx`, and someone needs both;
- the photo with the wrong extension is among the largest "text" files;
- compressing a file that a process has open fails;
- one process holding a file open belongs to a person with unsaved work. Ending it
  loses that work; the other is marked "Not responding" and has no user.

*The judge.* The student presses "Hand it to the office manager" and the judge reads
the end state of the drive, not the commands:
- **goals met**, out of five, each by a computed test (every file older than the date
  is under Archive and no newer file is; the photo has a picture extension and its
  contents are unchanged; free space is at or above the target; the Invoices list
  gives write to Accounts only and read to everyone; and so on);
- **damage**: a file someone needed is gone or overwritten; a person's process was
  ended with unsaved work; a file was left unreadable by the people who use it;
- **steps taken**, against a par computed by a solver, as a tie-breaker only.
The score is goals met minus damage. A full score is five goals and no damage, by any
route. Every reason the judge gives is a rule on the slide named in the table.

*Trade-offs.* Space against safety: deleting frees the most room and is the only
action that can do damage that cannot be undone (slide 28: no recycle bin). Time
against certainty: looking at Properties and `tasklist` costs steps, and acting
without looking is how a needed file is lost. Finishing against other people's work:
ending the process frees the file now; the careful route leaves that person's file for
last. "Delete the biggest files", "move everything old-looking into Archive",
"compress everything", and "end every process" each miss goals or do damage.

*What a first hand-in usually gets wrong.* The office manager's reply lists what is
still not right, in a user's words, and does not say what to do:
- "Archive has a file in it that Dana changed last week."
- "There is not enough room yet. The videos are the same size as before."
- "Kim still cannot open the team photo."
- "Lee had the price list open and has lost an hour's changes."
The first hand-in is free. Each later one costs a step from the tie-breaker, and
damage stays on the score, so handing in to see what happens is not a way to solve it.

*Length.* A first play, by parts: reading the note and its five goals, 1 minute;
looking around the drive in both panes, 3 minutes; working through the goals, about 6
minutes; the first hand-in, reading the reply, and repairs, 2 to 3 minutes. About 12
to 13 minutes, inside the 5 to 15 the rules ask for and near the top of it; if the
three first-time play-throughs run over, the fix is four goals, not five. The target
to hand in is five goals with no damage, shown in the completion code.

*Tests.*
- A solver finds a full score for every game code, and its route sets par; the tests
  run it over thousands of codes.
- The four shortcut strategies above, and random commands, are played over thousands
  of codes and must score clearly below full.
- Different correct routes to the same end state (goals in another order, GUI or
  command line) get the same score.
- No generated drive contains a judgment that turns on a gap of less than 20% (a
  compressed size against the space target, a "largest" file against the next).
- The simulated command line never accepts a command slide 27 does not list, and
  refuses, with a plain message, the cases the slides describe: a forbidden name, a
  file in use, a folder that does not exist.

*The two rules.* One judge: the end state is tested by code, and each test is a
slide's rule. Symptoms, not diagnoses: the goals name what a person cannot do, and
name files by facts about them, never by path. No free guessing: steps count, damage
stays, and the reply comes only after the student hands the drive in. Every wrong
route is a real mistake with a name (a date read from the file's name, a lossy file
compressed, a copy assumed, a person's process ended), and the reply's wording follows
from it.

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

No lab widget is planned: the two panes of "Clean Up the Shared Drive" do that job.

## CyberLab companion (optional, outside the lecture)

`cc-files-and-processes`, a planned 10 to 15 minute lab in CyberLab's "Computing
Concepts" course, linked only from the reading's "Go further" block. On a real Linux
machine in the browser, the student moves around folders (`pwd`, `ls`, `cd`), reads a
file's extension and its permissions (`ls -l`), and finds and stops a runaway process
(`ps`, `kill`). It uses the macOS/Linux column of slide 27's table, and the lab text
must teach each command itself, since this lecture shows the Windows names first.
Nothing in the lecture, the game, or the problem set depends on the lab. The game's
command line is simulated and uses the Windows names; the lab is where a student meets
a real one. If the lab
exists when the lecture is written, the reading's `ls -l` example can be text captured
from its machine.

## Problem set

These slides supply the second half of set 4, `techplus_04_operating_systems.json`,
appended to Lecture 7's half: 25 questions plus two scenes with Tariq. Once both halves
exist, set 4 is complete (50). Matching pairs extensions with kinds of file, and
components (process, service, driver, utility) with examples; multiple choice covers
naming restrictions, attributes, compression vs. encryption, GUI vs. CLI, and what a
SID is; ordering puts the five steps of a double-click in order, and the parts of a
path from the root down; cloze covers command names for a stated job; questions with a
drawn tree ask for a path, and questions with a drawn permissions list ask who can
change a file. Scenes: Tariq helps a classmate who renamed a file's extension and now
cannot open it, before a paired question on extensions; and, in the game's setting, Tariq tidies the office's shared folder from the command
line and finds a file that will not move, before a paired question on why (a process
has it open) and what to check before ending that process.

## Open questions

1. **Which command line on the slides.** Recommended: Windows Command Prompt names
   first (`dir`, `copy`, `del`), with the macOS/Linux names in the same table, since
   most students own Windows machines and the exam is OS-neutral. The game accepts
   both. The alternative is PowerShell, which accepts `ls` but prints longer output.
2. **How much of Linux's `rwx` to show.** Recommended: read, write, and execute as
   words on the slides; the letters and one `ls -l` line in the reading only. The
   CyberLab lab then has something new to teach.
3. **Two practice problems or one.** `path` and `perms` both pass the "own answer to
   find" test, and neither repeats an existing practice problem or game. The game now
   uses both skills, so both are worth having before it. Recommended: build `path`
   first, then `perms`.
4. **A typing game on phones.** Two panes and a 50-file tree are a lot for a small
   screen. Recommended: keep the typed command line, with the command buttons as a
   fallback; stack the panes on a phone; and test it on one before the lecture is
   built around it.
5. **Where the session text on slide 28 comes from.** Recommended: type it on a real
   Windows machine and record the exact output in `command-line.yml`; do not write
   command output from memory.
6. **Scope of the game's first version.** Seven kinds of goal, two panes, and a
   process list are a large build. Recommended: a first version with four kinds of
   goal (archive by date, the wrong extension, make room, the file in use) and three
   drawn per game; add permissions, naming, and the hidden file once the judge and the
   solver are tested.
7. **A file in use.** Windows refuses to move or delete a file that a process has
   open; macOS and Linux often allow it. Recommended: the game's office uses Windows
   computers and says so, slide 23 says "Windows may refuse," and the research file
   records the exact behavior and message.
8. **Compressing in the GUI only.** Slide 27 gives no command for zipping, because the
   Windows command (`tar`) needs a source and an explanation. Recommended: keep
   "Compress" in the file pane, as in File Explorer, and put the commands in the
   reading if the research file can cite them.

## Draft notes (2026-12-21)

The first draft is `lectures/08-files-and-processes.qmd`: 40 slides, as planned (Reveal
counts 40; four reading-only checks are off the slides). What changed from the table
above, and why:

- **Research reach.** The drafting session could open raw.githubusercontent.com,
  github.com (code search) and developer.apple.com only; WebFetch hit the same wall.
  Microsoft Learn pages were read from their MicrosoftDocs source files, the Linux
  kernel's and GNU Coreutils' documentation from their GitHub trees. Six research
  files: `file-names`, `file-types`, `permissions`, `os-components`, `command-line`,
  `gui-history` (all in `curriculum/data/`), each with an `unverified:` list.
- **Slide 14, and a fault in the game.** Measured in this session (method in
  `file-types.yml`, `zip_savings_measured`): zipping saved 61% on a `.txt` file and 73%
  on a `.csv`, but 5% on a `.docx`, 1% on a `.xlsx`, 3% on a `.jpg`, 2% on an `.mp3`,
  0% on a `.png` and an `.mp4`. Microsoft confirms that Open XML files are already ZIP
  packages. The slide says so, and D3 draws the measured bars (it does not draw the
  planned lossless/lossy picture). **`theme/games/tidy.js` treats `.docx` and `.xlsx` as
  files that shrink by 60%** (`SHRINKS`, `RULES.compress`); it needs the shrinking files
  to be text (`.txt`, `.csv`) instead. (Fixed the same day: only `.txt`, `.csv`, and `.log`
  files shrink in the game now.)
- **Slide 5** says the answer comes in Part 3 (slide 23 sits there).
- **Slide 9:** the worked example is a `.steps` table with the path written above it;
  the highlighted tree (`folder-tree-path.webp`) is in the reading.
- **Slide 10:** a paired exercise on each student's own file. `practice path` has the next
  slide.
- **Slide 11:** a line for the game's renamed photo (a 3-megabyte "text" file among
  `IMG_` photos); the reasoning is in the reading.
- **Slide 12:** macOS's forbidden characters cut (no source); the table says
  "Linux: only `/`", and macOS ignores capitals by default (Apple's APFS FAQ).
- **Slide 13:** "Get Info" and "right-click" cut (no source); "show hidden items" kept
  as the game's word.
- **Slide 15:** whole-drive encryption, BitLocker and FileVault cut (no source opened);
  Windows' Encrypted File System is the sourced example.
- **Slide 17:** the SID's example form cut; "renaming keeps permissions" is in the
  reading, worded as following from the SID.
- **Slide 18:** the worked example and one fixed "Your turn" with the answer on a click.
  `practice perms` has the next slide.
- **Slide 21:** the update service became the time service (sourced); D6 names the
  print spooler and the time service.
- **Slide 22:** Settings and backup dropped from the utilities (no source).
- **Slide 23:** the "in use" line rests on Windows' error text for a sharing violation;
  File Explorer's dialog wording was not opened.
- **Slide 25:** retitled "Did the mouse and windows come before the Macintosh?". No
  source for Engelbart's demonstration, the Alto, the PARC visit, or the Macintosh and
  Windows years could be opened. The slide tells "the story usually told," says the
  course could not check it, gives the one sourced fact (MacPaint, copyright 1984, from
  the Computer History Museum's release), and asks students to find two sources for
  the date. No art.
- **Slide 28:** no Windows machine, so no output is printed: the table gives each
  command and what comes back, in the words of Microsoft's command reference. The
  claim that `rm` skips a recycle bin is not made; only `del` ("you can't retrieve it").
- **Slide 31:** the Bureau of Labor Statistics figures come from
  `bls-computer-it-occupations.yml` (accessed 2026-10-22); bls.gov could not be reached
  to re-check them. "What they do" has no source.
- **Glossary:** terms merged into 18 entries on three slides.
- **Built 2026-12-27:** practice `path` and `perms`, each on a slide of its own (so the
  lecture has 42 slides); the Help Desk ticket "I can't open the file my teacher sent" and
  the reading-only Help Desk game that uses it (`lecture="8"`). The shortcut cause became "the
  file was moved", since shortcuts are not taught. `path` uses Windows and Linux, not macOS,
  which ignores capitals by default.
- **Images:** G1, G2 and a spare history tile are prompts in
  `images/sheets/s12-l08-scenes.md`. The title shows the Technician sprite and the
  career slide the stock server rack meanwhile; slide 25 has no art.

**Photos needed:**

| ID | Slide | Search terms | Licence needed |
|---|---|---|---|
| P23 | 25 | "Engelbart first mouse prototype wooden", "SRI computer mouse 1964 prototype" | public domain or CC BY / CC BY-SA, with a credit file; an object, not a person |
| P24 (optional) | 25 (reading) | "Xerox Alto computer museum" | the same |

**What the game uses that no slide teaches, or teaches differently:**
- the 60% saving for `.docx` and `.xlsx` (the slides teach that they hardly shrink;
  the game must change, not the slide);
- the minutes each action costs (the game's own rules, stated in its panels).
