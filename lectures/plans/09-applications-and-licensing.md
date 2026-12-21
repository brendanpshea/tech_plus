# Lecture 9 plan: Software at Work: Productivity, Collaboration, and Licensing

Outline entry: `applications-and-licensing` · teaches Tech+ **3.3**, the purpose and proper
use of software: productivity software (word processing, spreadsheet, presentation, visual
diagramming), collaboration software (email client, conferencing, online workspace, document
sharing), instant messaging software, web-browsing software, and remote support software;
and from **6.2**, device use best practices: licensing (open source vs. proprietary;
subscription vs. one-time purchase vs. perpetual; product keys and serial numbers) and
software piracy · reinforces 3.2 application management · acronyms EULA, VoIP · history:
Bill Gates's 1976 "Open Letter to Hobbyists" vs. Richard Stallman's free software movement ·
ethics: is copying software stealing? Piracy, licensing, and open source · career: computer
systems analysts (BLS). The rest of 6.2's device use items (software sources, removal of
software) wait for the security unit. Web browsers get one slide here; Lecture 12 teaches
their features (3.4). The protocols under email (SMTP, POP3, IMAP) wait for Lecture 10.

The driving question, "Is it legal to install the software a friend sent you? How would you
know?", is posed on slide 5 and answered by the worked example on slide 27: the license
decides, and having the file is not having the license. The lecture's spine: **choose
software by the job, then check you have the right to use it.** Parts 1 and 2 are the first
half of that sentence (which kind of software does this job); Part 3 is the second half
(what a license lets you do).

Three procedures get the method → worked example → practice treatment:
1. **Choosing the tool for a task** (name the output, ask who works on it and when, pick
   the kind of software): a club budget worked on slide 9; the game has no round for this,
   so its practice is a `{.check .reading-only}` matching exercise and the problem set.
2. **Working out a break-even point** (subscription vs. one-time purchase): worked on slide
   23; "Your turn" is the `breakeven` practice problem with each student's own prices.
3. **Reading a license with four questions** (who may use it, on how many devices, for how
   long, may I copy or change it): the friend's copy worked on slide 27; the game, License
   Desk, is the practice.

Two threads add depth without new procedures: **one copy or many copies** (an attachment
makes copies that drift apart; a shared document is one copy with many editors, which is
also why Lecture 8's permissions come back as sharing settings), and **who pays for
software and how** (from Gates's letter to subscriptions to open source, which sets up the
ethics slide).

No troubleshooting ticket: this lecture does not list 1.4 under `reinforces`.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated, **T** a Markdown table on the slide. A dash means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Software at Work** | Title slide | G1 an office desk with several screens |
| 2 | Bell ringer | "List every app you used yesterday. Which one would be hardest to give up, and did you pay for it?" | - |
| 3 | Where we left off | Recap of Lecture 8: a file is a name, a place, and a set of facts about it; a process is a program that is running; the same job can be done in the GUI or the CLI. Quick check: what does the OS read to decide which app opens a file? Which interface do you type commands into? (the extension; the CLI) | - |
| 4 | Learning outcomes | Match productivity software to a task: word processing, spreadsheet, presentation, visual diagramming (3.3); explain what collaboration, instant messaging, web-browsing, and remote support software are for (3.3); compare open source and proprietary licenses (6.2); compare subscription, one-time purchase, and perpetual licenses, and work out a break-even point (6.2); explain product keys, serial numbers, and software piracy (6.2) | - |
| 5 | Think about it | "A friend sends you the installer for a program that costs $200, with a product key that works. Is it legal to install it? How would you find out?" Write yes, no, or it depends, and one reason; answered on slide 27 | - |
| 6 | **Part 1: Software for the Job** | Section slide | - |
| 7 | Productivity software: four tools, four jobs | Applications do the user's work; the OS runs them (Lecture 7's application management). Table: kind · what it makes · built for · file types (Lecture 8's extensions). Word processing: pages of text. Spreadsheet: a grid that recalculates when a number changes. Presentation: slides for an audience. Visual diagramming: shapes and connectors, such as flowcharts, floor plans, and network diagrams. Product names (Microsoft 365, Google Workspace, LibreOffice) appear as examples, never as the answer | T |
| 8 | How to choose the tool for a task | 1. Name what you must hand over: a letter, a total, a talk, a picture of how things connect. 2. Ask who works on it, and whether at the same time. 3. Pick the kind of software built for that output. 4. Check the people receiving it can open the file | - |
| 9 | Worked example: a club's budget | `.steps` table through the four steps: the output is totals that change (spreadsheet, not a table typed in a word processor); three officers edit it (a shared copy, Part 2); the advisor only reads it (export or share as view-only). Second short row: a poster of the sign-up process is a diagram | T `.steps` |
| 10 | **Part 2: Working Together** | Section slide | - |
| 11 | Collaboration software lets people work on the same thing | The four kinds CompTIA names: email client, conferencing, online workspace, document sharing. One line each, as a map of the next three slides | D1 `sprite_row.py`: laptop, smartphone, headset, webcam |
| 12 | An email client is a program that sends, fetches, and files your mail | An email client is an app on your device (Outlook, Apple Mail, Thunderbird); webmail does the same job in a browser. The client stores and searches mail, and can hold several accounts. Email is slow talk: good for a record, poor for a quick answer. How the mail travels is Lecture 10 | - |
| 13 | Conferencing software carries voice and video over the internet | Voice over Internet Protocol (**VoIP**) sends your voice as data, not over a phone line. Conferencing adds video, screen sharing, chat, and recording. Needs: a microphone, a camera, and enough throughput (Lectures 3 and 6: choose the right input and output device) | E props `webcam`, `headset` |
| 14 | A shared document is one copy with many editors | Attachments make copies that drift apart ("budget_final_v3"). Document sharing keeps one copy online: several people edit at once, the history can be rolled back, and a link's setting (view, comment, edit) is Lecture 8's permissions again. An online workspace gathers a team's files, chat, calendar, and tasks in one place | D2 `doc_sharing.py`: copies by attachment vs. one shared copy |
| 15 | Instant messaging is for now; the browser is for everything else | Instant messaging software: short messages delivered at once, presence ("online"), groups; less of a record than email. Web-browsing software fetches and shows web pages, and many of today's apps run inside it. Lecture 12 teaches the browser's settings | - |
| 16 | Remote support software lets a technician see and control your screen | The helper connects over the network, sees the screen, and can take the mouse and keyboard, with the user's permission. It is how Lecture 6's support specialists fix a computer in another building. The same tool in a stranger's hands is a common scam: never give control to someone who called you | E s03 support specialist |
| 17 | Discuss | "Think of a group project that went badly because of the tools: lost files, two versions, messages no one saw. Which kind of software would have helped, and what would it not have fixed?" | - |
| 18 | **Part 3: The Right to Use It** | Section slide | - |
| 19 | You buy a license, not the software | A license is permission to use software under stated terms. The End User License Agreement (**EULA**) is the contract you accept when you click "I agree." The maker still owns the software; copyright law is why you need permission to copy it (the legal basis, to be confirmed in the research file) | - |
| 20 | Open source or proprietary: can you see and change the code? | Proprietary: the maker keeps the source code and sets the terms (Windows, Photoshop). Open source: the source code is published, and the license lets anyone use, study, change, and share it (Linux from Lecture 7, Firefox, LibreOffice). Open source is not the same as free of charge, and it still has a license with conditions | T two columns |
| 21 | Should software be paid for, or shared? *(history)* | 1976: Bill Gates's "Open Letter to Hobbyists" says hobbyists who copy Altair BASIC without paying are taking programmers' work. 1980s: Richard Stallman starts the GNU project and the free software movement: users should be free to run, study, change, and share programs. Both ideas still shape software (dates, wording, and quotes to be confirmed in the research file) | P25 an Altair 8800 · P26 the letter as printed, if its license allows |
| 22 | Three ways to pay: subscription, one-time purchase, perpetual | Subscription: pay each month or year; the right to use ends when you stop paying; updates are included. One-time purchase: pay once for this version. Perpetual license: the right to use that version does not end, though updates and support may. A one-time purchase usually buys a perpetual license; the two words answer different questions (how you pay, how long it lasts) | T |
| 23 | How to work out the break-even point | Method: 1. Write both prices in the same unit of time. 2. Divide the one-time price by the monthly price. 3. The next whole month is when the subscription has cost more. Worked example in a `.steps` table with fixed numbers (a $180 one-time price against $7.99 a month); then what the number leaves out: upgrades, support, cloud storage | T `.steps` · D3 `breakeven.py`: two cost lines crossing |
| 24 | Your turn: your own prices | `::: {.game kind="practice" problem="breakeven"}`: each student gets a one-time price and a monthly price, and types the month in which the subscription has cost more | - |
| 25 | Product keys and serial numbers prove a license | A product key is a code that activates the software and ties the license to a device or an account. A serial number identifies one copy or one device. A key that works is not proof of a license: keys are resold, shared, and generated. Many licenses are now tied to a sign-in instead of a key | - |
| 26 | How to read a license: four questions | 1. Who may use it: one person, one device, a household, a whole site? 2. On how many devices? 3. For how long: perpetual, a subscription, a trial? 4. May I copy it, share it, or change it? Find the answers in the EULA or the maker's license page, not on a forum | - |
| 27 | Worked example: the friend's copy | `.steps` table through the four questions for the program on slide 5: the license names one user and two devices; the friend is the user; the key working changes nothing; so installing it is use without a license. The legal route: a trial, a student price, or an open source program that does the job. Answers slide 5 | T `.steps` |
| 28 | Software piracy is using or sharing software without a license | It includes installing on more devices than the license allows, sharing keys, and downloading cracked copies. Risks beyond the law: pirated installers are a common carrier of malware, they get no updates, and an organization can be audited and fined (figures only if the research file supports them) | - |
| 29 | Is copying software stealing? *(ethics)* | Copying leaves the original in place, so it differs from theft of a thing; the maker still loses a sale it might have made, and the people who wrote it are paid from sales. Positions to weigh: the maker's rights, the user who cannot afford it, and the open source answer (write it together and share it). The slide presents the arguments and does not rule | - |
| 30 | Discuss | "A student cannot afford the software a class requires. A classmate offers a copy. What are the student's options, and who should carry the cost: the student, the school, or the maker?" | - |
| 31 | Play: License Desk | `::: {.game kind="license"}`: rule on an office's software requests from its license terms | - |
| 32 | Career spotlight: computer systems analysts | BLS: what they do (study an organization's systems and choose or design better ones); education; median pay and outlook from `bls-computer-it-occupations.yml`. "Why here": choosing software for a job and checking its license cost is a small version of the work | G2 a systems analyst at a whiteboard of boxes and arrows |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 10: How Networks Communicate: Addresses, Ports, and Protocols. "How does a message find exactly one phone among billions?" | E props `smartphone` via `sprite_row.py` |
| 35 | **Review** | Section slide | - |
| 36–37 | Glossary | Application, productivity software, word processing, spreadsheet, presentation software, visual diagramming · collaboration software, email client, conferencing, VoIP, online workspace, document sharing, instant messaging, web browser, remote support software · license, EULA, open source, proprietary, subscription, one-time purchase, perpetual license, product key, serial number, software piracy, break-even point | - |
| 38 | References | | - |
| 39 | Image credits | | - |

39 slides, near the top of the template's 30–40.

Reading-only checks (`{.check .reading-only}`, not numbered above): match six tasks to a
kind of software (after slide 9); "you stop paying for a subscription and for a perpetual
license's support plan: what still works?" (after slide 22); the fixed break-even problem
with its answer (after slide 24).

Reading-version `.more` blocks: local apps, web apps, and mobile apps as three ways the
same software reaches you; what a spreadsheet formula looks like and why a typed table
cannot recalculate; version history in shared documents; asynchronous and synchronous
tools, in plain words; freeware, shareware, and trials (not on CompTIA's list, named so
students can place them); free software vs. open source, and what "copyleft" means, if the
research supports a short fair statement; volume and site licenses; how activation works;
the full story of the Open Letter and the replies it drew.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.3 productivity software: word processing | 7, 8 |
| 3.3 productivity software: spreadsheet | 7, 8, 9 |
| 3.3 productivity software: presentation | 7, 8 |
| 3.3 productivity software: visual diagramming | 7, 9 |
| 3.3 collaboration software: email client | 11, 12 |
| 3.3 collaboration software: conferencing | 11, 13 |
| 3.3 collaboration software: online workspace | 11, 14 |
| 3.3 collaboration software: document sharing | 9, 11, 14 |
| 3.3 instant messaging software | 15 |
| 3.3 web-browsing software | 15 |
| 3.3 remote support software | 16 |
| 6.2 licensing: open source vs. proprietary | 20, 21, 26 |
| 6.2 licensing: subscription vs. one-time purchase vs. perpetual | 22–24, 26, 27 |
| 6.2 licensing: product keys and serial numbers | 25, 27 |
| 6.2 software piracy | 5, 27, 28, 29 |
| Reinforces 3.2 application management | 7, 20 |

Acronyms by slide: VoIP 13, EULA 19.

## Image work

**Existing (E):** `scenes/s03-bl-support-specialist` (16); props `webcam`, `headset`,
`laptop`, `smartphone`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | Devices people collaborate from: laptop, smartphone, headset, webcam | existing `sprite_row.py` |
| D2 | One copy or many: on the left, three people each holding a different copy sent by attachment; on the right, three people joined to one shared copy | new `doc_sharing.py` |
| D3 | Break-even: total cost against months, a flat line for the one-time price and a rising line for the subscription, with the crossing marked | new `breakeven.py`; uses slide 23's numbers |

**Photos (P):**
- **P25**, an Altair 8800 (Wikimedia Commons; record source and license).
- **P26**, the "Open Letter to Hobbyists" as printed in the Homebrew Computer Club
  newsletter, only if a copy with a clear license exists; otherwise the slide stays with P25.
- No photo of Gates or Stallman is required. If one is wanted, it must be an archival or
  freely licensed photo, never generated.

**Generated (G):** both literal, no text, no real people.
- **G1**, title: a desk with a laptop and a second monitor showing abstract app windows (a
  grid, a page, a slide, a call with face tiles as simple shapes).
- **G2**, career: a systems analyst at a whiteboard of boxes and arrows, talking with a
  colleague holding a tablet.

**Data (research files):**
- `curriculum/data/software-categories.yml`: plain definitions of each 3.3 item from
  makers' or standards sources (Microsoft, Google, The Document Foundation), current
  example products, a sourced definition of VoIP (FCC or similar), and vendor guidance on
  remote support scams (FTC or similar).
- `curriculum/data/software-licensing.yml`: what a EULA is and its legal standing; the
  Open Source Definition (OSI) and the four freedoms (FSF/GNU); definitions of
  subscription, one-time purchase, and perpetual license from at least two makers' license
  pages, with attention to how "one-time purchase" and "perpetual" differ; product key vs.
  serial number (Microsoft's activation pages); a definition of software piracy and any
  figures on malware in pirated software or on audit penalties, each with its source and
  year. Real prices for slide 23's example, with the date read, or a note that the numbers
  are illustrative.
- `curriculum/data/open-letter.yml`: the letter's date, where it was printed, its exact
  wording for any quote, the replies; the GNU announcement's date and the GPL's first
  version; the copyright status of the letter's image.
- Career: `bls-computer-it-occupations.yml` already has computer systems analysts; confirm
  the figures are current when the lecture is written.

## Interactive pieces

**Practice `breakeven`** (`PROBLEMS.breakeven` in `theme/games/practice.js`;
`tests/game-practice-l09.test.js`). Generated per play: a one-time price and a monthly
subscription price, chosen so the division never lands on a whole number. The student types
the first month in which the subscription's total is more than the one-time price. Computed:
`floor(price / monthly) + 1`. Named mistakes: rounding down (the month before, when the
subscription still costs less); using the yearly price as if it were monthly; multiplying
instead of dividing. A second form asks for the difference in total cost after a stated
number of years. No game code, as with every practice problem.

**Game `license`, "License Desk"** (`theme/games/license.js`, `license.css`;
`tests/game-license.test.js`). One per lecture, on slide 31, after both license procedures.
- *Generated per play:* a small office (number of people, number of devices) and four or
  five software titles, each with terms drawn from slide 26's four questions: who (per
  user, per device, site, anyone), how many, how long (perpetual, subscription with an end
  date, trial), and whether copying or changing is allowed (proprietary or open source).
  Then ten requests in a staff member's words: "Put the photo editor on the new intern's
  laptop too," "We stopped paying for the planner last month; can I keep using it?"
- *The ruling:* allowed, not allowed, or allowed after buying *N* more (the student types
  *N*).
- *One clearly correct answer:* every ruling is computed from the term table and the
  office's counts (seats owned against seats in use; today's date against the end date; the
  copy-or-change term). The rules are slide 22's and slide 26's, in their words.
- *Not given away:* a request says what the person wants to do, never which term it
  touches. Each wrong ruling is a named mistake: "the key still works," "we paid once so it
  is ours forever," "open source means no license," counting people where the license
  counts devices. Saying no to everything is right about half the time, and the tests play
  that shortcut and "always yes" through thousands of games. A wrong ruling costs a star;
  a wrong "allowed" that an end-of-shift audit finds costs two. The explanation, naming the
  term, comes after the student commits.
- Game code and completion code as in `docs/games.md`.

**Lab widget:** none.

**Help Desk ticket:** none (1.4 is not reinforced here).

## CyberLab companion (optional, outside the lecture)

None. This lecture is about choosing applications and reading licenses, and CyberLab's
machines are command-line Linux servers with no office software. One sentence in a `.more`
block can note that those machines run entirely on open source software.

## Problem set

These slides supply the first half of set 5, `techplus_05_software_and_networks.json`:
25 questions plus two scenes with Ada, written before Lecture 10's half. Matching pairs
tasks with kinds of software and license terms with their meanings; multiple choice covers
which collaboration tool fits a situation, open source vs. proprietary, what ends when a
subscription lapses, product keys vs. serial numbers, and "is this piracy?" scenarios;
numeric questions reuse the break-even method; cloze covers the definitions (license, EULA,
VoIP). Scenes: Ada sorts out a club's three copies of one budget before a question on
document sharing; Ada reads a license's terms aloud before a paired "may the office do
this?" question.

## Open questions

1. **One-time purchase vs. perpetual.** CompTIA lists them as two things; in practice a
   one-time purchase usually buys a perpetual license. Recommended: teach them as answers
   to two different questions (how you pay, how long the right lasts), as slide 22 does,
   and let the research file confirm that makers use the words this way.
2. **Product names.** Recommended: name two or three products per kind as examples,
   including one open source, and keep every question and game round about the kind, not
   the brand.
3. **How far the ethics slide goes.** Recommended: present the arguments and the legal
   position, and leave the judgment to the discussion on slide 30. The lecture says plainly
   that piracy is unlawful; it does not say that copying is or is not "stealing."
4. **Freeware, shareware, and trials.** They are not on CompTIA's list. Recommended:
   reading only (`.more`), except that "trial" appears as a license length in the game,
   where slide 26 names it.
5. **Real prices on slide 23.** Recommended: illustrative round-free numbers, labeled as
   such, so the slide does not date; the research file records one real pair for the
   reading.
