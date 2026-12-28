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
   the kind of software, check the receiver can open the file): a club budget worked on
   slide 9. The game practices it: every person in the office needs a tool for their job.
2. **Working out a break-even point** (subscription vs. one-time purchase): worked on slide
   23; "Your turn" is the `breakeven` practice problem with each student's own prices. The
   game then needs the method for every paid product in its catalog.
3. **Reading a license with four questions** (who may use it, on how many devices, for how
   long, may I copy or change it): the friend's copy worked on slide 27. In the game every
   catalog card is a license to read.

The game, **"Outfit the Office"** (slide 31), puts the three together: the student writes a
three-year software plan for a small office, runs the three years, reads what went wrong,
and revises. It is planned for 5 to 15 minutes, started in class and finished as homework.
It replaces the first draft's "License Desk", a set of allowed-or-not rulings that one rule
per round could finish (`docs/games.md`, "A game takes 5 to 15 minutes").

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
| 20 | Open source or proprietary: can you see and change the code? | Proprietary: the maker keeps the source code and sets the terms (Windows, Photoshop). Open source: the source code is published, and the license lets anyone use, study, change, and share it (Linux from Lecture 7, Firefox, LibreOffice). Open source is not the same as free of charge, and it still has a license with conditions. Help: a proprietary maker usually sells or includes support; for open source, help comes from its community unless you pay a company for support (to be confirmed in the research file) | T two columns |
| 21 | Should software be paid for, or shared? *(history)* | 1976: Bill Gates's "Open Letter to Hobbyists" says hobbyists who copy Altair BASIC without paying are taking programmers' work. 1980s: Richard Stallman starts the GNU project and the free software movement: users should be free to run, study, change, and share programs. Both ideas still shape software (dates, wording, and quotes to be confirmed in the research file) | P25 an Altair 8800 · P26 the letter as printed, if its license allows |
| 22 | Three ways to pay: subscription, one-time purchase, perpetual | Subscription: pay each month or year; the right to use ends when you stop paying; updates are included. One-time purchase: pay once for this version. Perpetual license: the right to use that version does not end, though updates and support may. A one-time purchase usually buys a perpetual license; the two words answer different questions (how you pay, how long it lasts). Two things to read on any offer: whether a later major version is included, and whether seats can be added, dropped, or passed to another person when the team changes | T |
| 23 | How to work out the break-even point | Method: 1. Write both prices in the same unit of time. 2. Divide the one-time price by the monthly price. 3. The next whole month is when the subscription has cost more. Worked example in a `.steps` table with fixed numbers (a $180 one-time price against $7.99 a month); then what the number leaves out: upgrades, support, cloud storage | T `.steps` · D3 `breakeven.py`: two cost lines crossing |
| 24 | Your turn: your own prices | `::: {.game kind="practice" problem="breakeven"}`: each student gets a one-time price and a monthly price, and types the month in which the subscription has cost more | - |
| 25 | Product keys and serial numbers identify a copy | A product key is a code that activates the software and ties the license to a device or an account. A serial number identifies one copy or one device. A key that works is not proof of a license: keys are resold, shared, and generated. Many licenses are now tied to a sign-in instead of a key | - |
| 26 | How to read a license: four questions | 1. Who may use it: one person, one device, a household, a whole site? Each person or device the license covers is a *seat*. 2. On how many devices? 3. For how long: perpetual, a subscription, a trial? 4. May I copy it, share it, or change it? Find the answers in the EULA or the maker's license page, not on a forum | - |
| 27 | Worked example: the friend's copy | `.steps` table through the four questions for the program on slide 5: the license names one user and two devices; the friend is the user; the key working changes nothing; so installing it is use without a license. The legal route: a trial, a student price, or an open source program that does the job. Answers slide 5 | T `.steps` |
| 28 | Software piracy is using or sharing software without a license | It includes installing on more devices than the license allows, sharing keys, and downloading cracked copies. Risks beyond the law: pirated installers are a common carrier of malware, they get no updates, and an organization can be audited: the maker's auditor counts the installed copies and the keys in use against the seats the license covers, and the organization pays for any shortfall (how audits work, and any figures, only as the research file supports them) | - |
| 29 | Is copying software stealing? *(ethics)* | Copying leaves the original in place, so it differs from theft of a thing; the maker still loses a sale it might have made, and the people who wrote it are paid from sales. Positions to weigh: the maker's rights, the user who cannot afford it, and the open source answer (write it together and share it). The slide presents the arguments and does not rule | - |
| 30 | Discuss | "A student cannot afford the software a class requires. A classmate offers a copy. What are the student's options, and who should carry the cost: the student, the school, or the maker?" | - |
| 31 | Play: Outfit the Office | `::: {.game kind="outfit"}`: write a three-year software plan for a small office, run it, read the log, revise. In class: about 5 minutes to read the team and the catalog and make a first run; pairs may share a screen. Homework: revise until the office gets through three years, and hand in the completion code | - |
| 32 | Career spotlight: computer systems analysts | BLS: what they do (study an organization's systems and choose or design better ones); education; median pay and outlook from `bls-computer-it-occupations.yml`. "Why here": choosing software for a job and checking its license cost is a small version of the work | G2 a systems analyst at a whiteboard of boxes and arrows |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 10: How Networks Communicate: Addresses, Ports, and Protocols. "How does a message find exactly one phone among billions?" | E props `smartphone` via `sprite_row.py` |
| 35 | **Review** | Section slide | - |
| 36–37 | Glossary | Application, productivity software, word processing, spreadsheet, presentation software, visual diagramming · collaboration software, email client, conferencing, VoIP, online workspace, document sharing, instant messaging, web browser, remote support software · license, EULA, open source, proprietary, subscription, one-time purchase, perpetual license, product key, serial number, software piracy, break-even point | - |
| 38 | References | | - |
| 39 | Image credits | | - |

39 slides, near the top of the template's 30–40.

Reading-only checks (`{.check .reading-only}`, not numbered above): match six tasks to a
kind of software (after slide 9); count the seats a described office needs under a
per-person and a per-device license (after slide 26); "you stop paying for a subscription and for a perpetual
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
| 3.3 productivity software: word processing | 7, 8, 31 |
| 3.3 productivity software: spreadsheet | 7, 8, 9, 31 |
| 3.3 productivity software: presentation | 7, 8 |
| 3.3 productivity software: visual diagramming | 7, 9 |
| 3.3 collaboration software: email client | 11, 12 |
| 3.3 collaboration software: conferencing | 11, 13 |
| 3.3 collaboration software: online workspace | 11, 14 |
| 3.3 collaboration software: document sharing | 9, 11, 14 |
| 3.3 instant messaging software | 15 |
| 3.3 web-browsing software | 15 |
| 3.3 remote support software | 16 |
| 6.2 licensing: open source vs. proprietary | 20, 21, 26, 31 |
| 6.2 licensing: subscription vs. one-time purchase vs. perpetual | 22–24, 26, 27, 31 |
| 6.2 licensing: product keys and serial numbers | 25, 27, 28, 31 |
| 6.2 software piracy | 5, 27, 28, 29, 31 |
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
  are illustrative. Also, for slides 20, 22, and 28 and the game's catalog cards: where
  support for open source software comes from; how at least two makers treat major-version
  upgrades, adding and dropping subscription seats, and passing a license to another
  person; and how a software audit works (BSA or a maker's own published terms).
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

**Game `outfit`, "Outfit the Office"** (build, run, revise; `theme/games/outfit.js`,
`outfit.css`; `tests/game-outfit.test.js`; it uses the shared shell `theme/games/run.js`
for the event list, the log, the score, the run counter, and the completion code). One
per lecture, on slide 31, after all three procedures.

*Prototype, 2026-12-21.* Built with the game kit (`docs/games.md`, "Building a run game")
and on the unlinked page `prototypes.qmd`. It scores in stars, not points. The catalog
is 6 products, and the game says what the lean star needs. After those changes, two
first-time playtests by simulated readers: every star on the second plan for one; the other
did not find the last star in six (8 to 15 minutes). Cut from
the design: instant messaging, the short-budget renewal, yearly billing. Not on a slide
yet: the file extensions .vsdx, .odg and .svg; support plans priced per person; one suite
seat covering several kinds of work. Not yet timed with a real student.

- **The setting.** The small office of Lectures 7 to 14. The owner has asked the student,
  who looks after the office's computers, for a software plan that lasts three years and
  stays inside a budget. The game explains this in three sentences; it needs nothing from
  another lecture's game.
- **What the student sets up.** One plan table and three standing answers.
  - *The plan table:* one row per person. For each kind of software the person's job
    needs, the student picks a product from the catalog and an offer for it (for example,
    "monthly subscription" or "one-time purchase of this version"). The table adds up the
    seats per product and shows the first-year cost and nothing else: the three-year cost
    is what the run finds out.
  - *Standing answer 1, a new hire:* give them the same products as the person they sit
    beside, or wait and choose when they arrive (the run then stops and asks).
  - *Standing answer 2, a new major version:* buy it for everyone who has the old one,
    buy it only for people whose work needs it, or stay on the old version.
  - *Standing answer 3, a copy from outside:* install it, or decline and buy or find a
    legal one.
- **What is generated per game code.**
  - *A team of 5 to 8 people,* each with a job in a sentence, in their own words, that
    implies one to three kinds of software from Parts 1 and 2 ("I total the invoices each
    week and send the numbers to the accountant," "I draw the floor plans we show
    clients," "I take the phone and video calls with suppliers"). Some people share a
    device; one is on a short contract with a stated end month.
  - *A catalog of 9 to 12 products,* each a card with the same fields in the same order:
    kind (word processing, spreadsheet, presentation, visual diagramming, email client,
    conferencing, online workspace with document sharing, instant messaging, remote
    support; one or two suites cover several kinds); open source or proprietary; the
    offers (subscription per month or per year, one-time purchase, each with its price);
    the seat rule (per person, per device, or the whole site); whether a later major
    version is included; whether a seat can be dropped or passed on; who gives support;
    and which file types it opens and saves. Product names are invented.
  - *A three-year budget,* and the 8 to 12 events of the run with their months.
- **The events of a run** (36 months; 8 to 12 are drawn, always including an audit; each
  is traced to a slide):

  | Event | What it tests | Slide |
  |---|---|---|
  | Month 1: everyone starts work | Does each person have a tool that makes what their job hands over? | 7, 8, 11–16 |
  | Two people must edit one document in the same week | Document sharing, or copies that drift apart | 14 |
  | A client sends a file in one stated format | Can the receiver's product open that file type? | 7, 8 (step 4) |
  | A new hire arrives | Seats: is there one for them, and under which seat rule? | 22, 26 |
  | The short contract ends | Can that seat be dropped or passed on, or is it paid for and idle? | 22 |
  | A supplier will only meet by video | Conferencing for the person who takes the calls | 13 |
  | A computer in another building needs fixing | Remote support software, used with the user's permission | 16 |
  | A subscription's renewal date falls in a month the budget is short | What still works when a subscription stops | 22 |
  | A new major version comes out; a client starts sending files only it can open | Is the later version included in the offer? | 22 |
  | Someone needs help with a product | Who gives support: the maker, or the office's own time | 20 |
  | A friend offers a "free" copy with a key that works | Having the file is not having the license | 25, 27, 28 |
  | The audit (month drawn from the second or third year) | Installed copies and keys in use against seats owned | 25, 28 |

- **The judge.** The same code scores any plan; no plan is stored as "the answer."
  1. *Work done.* For each person and each month, the job is done if they hold a seat for
     a product of the right kind that can open and save what the month's events require.
     Months not done are counted as lost work.
  2. *The audit.* At the audit, for each product, installed copies and keys in use must
     not exceed the seats owned under that product's seat rule, and no copy may lack a
     license. A shortfall is paid for at the card's stated price, plus a stated charge.
  3. *Cost.* Everything paid over 36 months: subscriptions month by month, one-time
     purchases, new versions, added seats, paid support, and any audit charge. Time the
     office spends on its own support is priced at a stated rate per hour, printed on the
     first screen.
  The score is three marks: no lost work; the audit passes; and total cost within the
  budget. A fourth mark, "a lean plan," is given when the cost is within 10% of the lowest
  cost any plan with the first two marks can reach on this game code, which the game
  finds by search when it deals the code. Every reason the log gives is a term printed on
  a catalog card, read with slides 20, 22, 25, 26, and 28.
- **Trade-offs.** Three pulls, each built into the generated catalog:
  - *Cost now against cost over three years.* A subscription is cheap in month 1 and
    passes the one-time price at its break-even month (slide 23). For a person who stays
    three years, the one-time purchase usually wins; for the short contract, the
    subscription does. "Subscribe to everything" and "buy everything once" both overpay.
  - *One suite against the best tool for each job.* The suite is simple and covers most
    people, but it charges people for kinds they never use, and on most codes it lacks
    one kind someone needs or cannot open the client's format.
  - *Open source against proprietary.* The open source products cost nothing to license
    and their seats never run out, but their support is the office's own time, and on
    most codes one of them cannot open one format a client sends.
  "Buy the biggest for everyone" passes the work mark and fails the budget. "Take every
  free thing," including the friend's copy, fails the audit. The generator keeps the
  leanest plan at least 20% cheaper than each of these shortcut plans.
- **What the first run usually gets wrong, and what the log says.** A first plan is
  usually built from the first-year prices the table shows, so it runs over budget in
  year two or three; or it forgets the new hire or the person who shares a device. The
  log speaks in the lecture's words and does not name the fix: "Month 19: the diagram
  subscription has now cost more than its one-time price." "Month 9: Priya started work.
  The spreadsheet license covers 4 people, and 5 now use it." "Month 14: the client's
  file is a type this product does not open. Two days of work lost." "Month 22, audit: 6
  installed copies, 5 seats. The office pays for one seat and a charge."
- **Length.** A first play, by parts: read the team and the budget, 2 minutes; read the
  catalog cards, 3 minutes; first plan, 3 minutes; first run and its log, 2 minutes; two
  revisions and runs, 2 minutes each. About 14 minutes to the first three marks for a
  student new to it, about 8 on a second game code. The run itself plays in under a
  minute, with a "skip to the log" button. The mastery target handed in: a completion
  code showing three marks (the lean-plan mark is for students who want more). The code
  records the marks and the number of runs; the number of runs does not lower the score.
- **Tests.**
  - For every game code, a search over plans finds one with all four marks, and the test
    fails if any of 5,000 codes has none.
  - Shortcut plans (one suite for everyone; all subscriptions; all one-time purchases;
    all open source; cheapest first-year price for each row; accept the friend's copy)
    are run over 5,000 codes. None may reach three marks on more than a small share of
    codes, and the leanest plan must beat each by at least 20% in cost or by a failed
    mark.
  - The judge is checked against the slides: a unit test for each rule (a lapsed
    subscription stops working; a perpetual license keeps working without its later
    version; per-device seats count devices, per-person seats count people; a working
    key adds no seat).
  - Every team's every job is achievable with at least two different products, so no
    single card is the answer.
- **How it keeps the two rules.**
  - *One clearly correct judge:* all three measures are computed from the cards and the
    event list. The game never says a plan is "good software"; it says what the terms
    did.
  - *Symptoms, not diagnoses:* people say what they do ("I total the invoices"), never
    the kind of software or the product. The log says what happened in a month, never
    what to change.
  - *Options look alike:* every card has the same fields in the same order, and prices
    are spread so no card stands out before it is read.
  - *No shortcut works, and guessing costs:* see the tests. A run can be repeated
    freely, but each run plays the same three years, so trying plans at random is far
    slower than reading the cards, and the lean-plan mark cannot be found by chance.
  - *Feedback after the student commits:* the three-year cost and every consequence
    appear only in the log of a finished run.
- **Scope of the first version.** One office size (5 to 8 people), invented products,
  one currency, no taxes or discounts, and at most two in-run questions (the new hire,
  when the student chose to wait, and the friend's copy when no standing answer was
  set). Volume discounts, education prices, and freeware are left out.

**Lab widget:** none.

**Help Desk ticket:** none (1.4 is not reinforced here).

## CyberLab companion (optional, outside the lecture)

None. This lecture is about choosing applications and reading licenses, and CyberLab's
machines are command-line Linux servers with no office software. One sentence in a `.more`
block can note that those machines run entirely on open source software.

## Problem set

These slides supply the first half of set 5, `techplus_05_software_and_networks.json`:
25 questions plus two scenes with Tariq, written before Lecture 10's half. Matching pairs
tasks with kinds of software and license terms with their meanings; multiple choice covers
which collaboration tool fits a situation, open source vs. proprietary, what ends when a
subscription lapses, product keys vs. serial numbers, and "is this piracy?" scenarios;
numeric questions reuse the break-even method; cloze covers the definitions (license, EULA,
VoIP). Scenes, both set in the game's small office: Tariq finds three
copies of one budget in three people's mail before a question on document sharing; Tariq
reads a product's license card aloud on the day a new hire starts, before a paired "how
many seats does the office need now?" question. "May the office do this?" rulings, the
first draft's game, live here as multiple-choice questions.

## Draft notes (2026-12-21)

The first draft is `lectures/09-applications-and-licensing.qmd`: 41 slides (the plan's 39,
with the break-even method split into a "How to" slide and a worked example as the
template asks, and a third glossary slide). Research is in `curriculum/data/`
(`software-categories.yml`, `software-licensing.yml`, `open-letter.yml`); new diagrams are
`diagrams/doc_sharing.py` (D2) and `diagrams/breakeven.py` (D3); D1 is
`sprite_row.py collab-devices` and `call-devices`. What changed from the table above, and
why:

- **Research reach.** Only GitHub-hosted text (raw.githubusercontent.com and GitHub code
  search), developer.android.com and developer.apple.com could be reached. opensource.org,
  gnu.org, fcc.gov, ftc.gov, bsa.org, bls.gov, Microsoft Learn and Support, Wikimedia
  Commons and every archive were refused. Microsoft Learn text was read from MicrosoftDocs
  source files; gnu.org pages from a snapshot (getsentry/fsf-philosophy); one real EULA
  (Tecplot) from a copy kept in a Linux package overlay; the 1976 letter from two
  transcriptions that agree. Each such source says so in `refs.bib` and its data file.
  Every claim that could not be opened is listed under `unverified:` in its data file.
- **Slide 1:** the title slide reads "Software at Work" (the long title wrapped off the
  slide); the full title is in the outline and the plan.
- **Slide 7:** examples and file types sourced from Microsoft's suite module and
  LibreOffice's type definitions. "A grid that recalculates" is the course's gloss. The
  table now names the three file types the game's client sends (.vsdx, .odg, .svg), and
  a source line says an office suite covers several kinds under one license.
- **Slide 11:** retitled "Collaboration software lets people work together" to fit.
- **Slide 13:** "recording" was cut (no source). VoIP is sourced to Microsoft's call
  quality page; the FCC page could not be reached.
- **Slide 14:** sourced to Microsoft (one-time suite: files shared "through traditional
  methods like email") and Nextcloud (version history, view or edit links).
- **Slide 16:** the scam warning is quoted from RustDesk's own app text; the FTC and
  Microsoft scam pages could not be reached.
- **Slide 19:** the legal basis is GitHub's statement of the copyright default; no
  statute is named. "Licensed, not sold" is quoted from a real EULA.
- **Slide 20:** examples changed to ones with an opened source (Windows and Microsoft
  Office; Linux, LibreOffice, Chromium); Photoshop and Firefox dropped. The support row
  is sourced (a EULA tying support to a subscription; the FSF on paid support;
  Nextcloud's enterprise subscription). The Open Source Definition is not quoted.
- **Slide 21:** the letter is quoted from transcriptions, dated February 3, 1976. Not
  stated: where it was printed (Homebrew newsletter), the replies, the day of the GNU
  announcement. Dates used: 1983 (the movement), 1984 (GNU begun), 1989 (GPL version 1).
  No image: P26 is dropped (no copy with a clear license could be opened), P25 is needed.
- **Slide 22:** open question 1 is settled by Microsoft's own wording: one product is
  both a "one-time purchase" and "perpetual use." An exam tip says so.
- **Slides 23 to 25:** the method, then the worked example, then "Your turn." "Your turn"
  is the `breakeven` practice problem (built 2026-12-27). The reading-only check uses one
  fixed problem ($99 or $4.99, month 20). Prices are illustrative (open
  question 5); no real price was reachable.
- **Slide 26:** "keys are resold, shared, and generated" softened to "a key can be
  shared or copied"; the serial number is the course's gloss beside Microsoft's
  "product key or serial number."
- **Slide 27:** per-person and per-device seats, and whether a seat can pass to a new
  person, sourced to Microsoft (per device vs. user-based) and the EULA. "Seat" is the
  course's word; no source opened uses it.
- **Slide 29:** no malware or audit figures (none reachable). The audit right is quoted
  from the EULA; "pays for each missing seat plus a charge" is stated as the game's rule.
- **Slide 33:** BLS figures from `bls-computer-it-occupations.yml` (accessed
  2026-10-22); bls.gov could not be reached to re-check them. "What they do" has no
  source.
- **Slide 35:** the smartphone prop is used directly; a `sprite_row.py` card of one
  phone left it tiny.
- **Glossary:** three slides of combined entries, including GUI, CLI, OS, and GPL.

**What the game uses that no slide teaches.** The game's own facts explain its rates
(your time at $40 an hour, the audit charge, the lean target). Not on a slide: the file
types .pdf and .png on two catalog cards (never judged), and "person-month" in the run
summary. A support plan priced per person is on slide 20 only as "a support plan"; the
per-person price is printed on the game's card.

**Images.** G1 and G2 are in (sheet `images/sheets/s13-l09-scenes.md`), on the title and
slide 33. The hobby computer is on slide 21, at the author's decision; photo P25 is
optional now.

**Photos needed.**

| ID | Slide | Search terms | Licence needed |
|---|---|---|---|
| P25 | 21 | "Altair 8800" computer, front panel, Wikimedia Commons or a museum's open-access collection | CC BY, CC BY-SA, CC0, or public domain; record the source and the creator |
| P26 | 21 | dropped: "Open Letter to Hobbyists" as printed in the Homebrew Computer Club newsletter, only if a copy with a clear license is found | the same |

**Not built:** the `breakeven` practice problem and its test (`tests/game-practice-l09.test.js`);
problem set 5's first half.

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
   reading only (`.more`); slide 26 names a trial as one answer to "for how long," and
   the game's first version leaves all three out.
5. **Real prices on slide 23.** Recommended: illustrative round-free numbers, labeled as
   such, so the slide does not date; the research file records one real pair for the
   reading.
6. **How much of the game's vocabulary the slides carry.** The game needs "seat,"
   "support," "later major version," and "audit," which the first draft's slides did not
   have. They are now one line each on slides 20, 22, 26, and 28. Recommended: keep them
   to those lines, and print the meaning of every field on the catalog card itself, so
   the game depends on the slides only for the ideas.
7. **Whether the lean-plan mark counts for credit.** Recommended: no. Credit is three
   marks; the fourth is a challenge. A search that finds the leanest plan must also run
   fast enough in the browser when a code is dealt, which is worth a test before the
   mark is promised.
8. **The run's two in-run questions.** They make the run less of a film and more of a
   day at work, but they also let a student change course without revising the plan.
   Recommended: keep them, and record the answers in the log so a rerun can reuse them.

### AI update, December 2026

One slide added after the Part 2 check, before Discuss: "An AI assistant can draft and
summarize, and you check the result" (reading: Nextcloud as the dated example). "Is copying
software stealing?" gained one bullet and a reading block on training AI on others' work,
both sides. A glossary entry, "AI assistant". No court decision could be opened, so none is
reported; see `curriculum/data/ai-update-l09.yml`. Add them when the sources can be read.
