# Games: design rules and workflow

The games are short, replayable activities that sit in a lecture beside the labs and
calculators. A lab is for exploring; a game has a goal, a way to lose, and a score. Each
game is built to be played alone first, so it works for students taking the course on
their own time, and two students can share one screen in class.

| Game | Lecture | Kind | Files |
|---|---|---|---|
| Spot the Computers | 1 | `spot` | `theme/games/spot.js`, `tests/game-spot.test.js` |
| The Lantern Vault | 2 | `vault` | `theme/games/vault.js`, `tests/game-vault.test.js` |
| Match the Color | 2 | `match` | `theme/games/match.js`, `tests/game-match.test.js` |
| Build It for the Client | 4 | `build` | `theme/games/build.js`, `tests/game-build.test.js` |
| The Cable Drawer | 5 | `cables` | `theme/games/cables.js`, `tests/game-cables.test.js` |
| Practice (your own numbers) | 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14 | `practice` | `theme/games/practice.js`, `tests/game-practice.test.js` |
| Bigger or Faster? | 3 | `bigger` | `theme/games/bigger.js`, `tests/game-bigger.test.js` |
| Help Desk | 6, 7, 8, 11, 12, 13 | `helpdesk` | `theme/games/helpdesk.js`, `helpdesk-tickets.js`, `tests/game-helpdesk.test.js` |
| The Message That Never Arrived | 10 | `lostmsg` | `theme/games/lostmsg.js`, `tests/game-lostmsg.test.js`, `tools/check_cases.js` |

Put a game on a slide with `::: {.game kind="bigger"}` and a closing `:::`. The filter
(`filters/codex.lua`) loads `theme/games/play.js` (shared), `theme/games/<kind>.js`, and
their styles. Run the tests with `node --test tests/*.test.js`.

## Which slides ask students to do something, and how

One test decides the form of every interactive slide: **does each student have their own
answer to find?** A question with one answer, shown once to a whole room, is used up by
the first student who says it. Lecture 3 is the first lecture rebuilt this way.

| Slide | Passes? | What to do |
|---|---|---|
| Bell ringer, Discuss, Exit ticket | Yes: each student's experience is their own | Keep. Ask for experience and ideas, not a fact |
| Predict | Yes, if the guess is written down before anyone speaks | Keep the ones that set up a surprise |
| Worked example | Not a question | Keep: a game practices a method, it doesn't teach it |
| Your turn (one fixed problem) | No | Replace with `practice`: each student gets their own numbers, types an answer, then sees the steps |
| Check your understanding (multiple choice) | No | Mark it `{.check .reading-only}`: off the slides, kept in the reading, where a student studying alone has no one to answer first. Exam-style practice is the problem sets' job (`docs/problem-sets.md`) |
| Game | Yes: each play is its own instance | One per lecture, near the end, once the methods are taught. 5 to 15 minutes, with room to explore (see below) |

A lecture then has fewer, larger things to do: a practice problem after each method, one
game, and two discussions. When a check comes off the slides, make sure its best line of
explanation ("10 seconds is what you get if you forget the × 8") lives on in a practice
problem's mistake note or a game's feedback.

**Adding a practice problem.** Add an entry to `PROBLEMS` in `practice.js`: a `title` and
a `make(r)` that draws the numbers and returns the question `text`, the `unit` of the
answer, the computed `answer`, the worked `steps` (the lecture's own Step | Work rows),
a one-line `result`, and `mistakes`: the answers that named errors would give, each with
a note. Then use it with `::: {.game kind="practice" problem="<name>"}`.

## Every play is different, and every play can be repeated

A **game code** (four characters, such as `K7QF`) is the seed for everything random in
one play. "New game" draws a new code, so two students side by side have different
answers and can only share the method. Typing a code replays that exact game, so a class
can all work one code from the projector.

When a game ends it shows a **completion code**, such as `K7QF-11-M3X`: the game code,
the score, and a check. Students who play on their own hand that in. Typing it into the
game's "Enter a code" box says whether it is real and what the score was. The check stops
a mistyped or made-up score; it is not security, because the code that makes it is on the
page.

Grade on mastery, not the first try: "finish all 12 rounds" or "close a shift with 7
stars." Replaying is the expected route, and new numbers each time keep it honest.

## A game takes 5 to 15 minutes and leaves room to explore

Added 2026-12-21, for Lecture 7 onward. A game is not a set of quiz rounds. **The test:
if a student can finish by applying one rule once per round, it is a practice problem,
not a game.** Make it a `practice` problem, or put it in the problem set.

A game has one of two shapes:

- **Build, run, revise.** The student sets something up (a computer, a software plan, a
  network, a browser), then runs it. The game plays a list of events against the setup
  and shows a log of what happened: what worked, what broke, what it cost. The student
  changes the setup and runs it again. "Build It for the Client" (Lecture 4) is the
  small form of this.
- **Investigate.** Something is wrong or unknown. The student has tools that each show
  one thing and each cost time, and must work out what is true. "Help Desk" (Lecture 6)
  is the model.

What each must have:

- **Many routes, one judge.** There can be many good solutions. The game does not hold
  one answer; it holds a judge: code that takes any setup, or any end state, and
  computes whether it works and how good it is. Two students with the same game code
  can reach the same score by different routes.
- **Trade-offs with no free choice.** At least two things pull against each other
  (cost and speed, safety and convenience, time and certainty), so "turn everything on"
  or "buy the biggest" never scores best.
- **Something to find out.** Part of what matters is not on the first screen. The
  student learns it by trying a setup, reading the log, or using a tool.
- **A first run that teaches.** The first try should usually fall short, and the log
  should say what went wrong in the lecture's words, without saying what to change.
- **Honest length.** A first play takes 5 to 15 minutes; aim for about 8. Before a game
  goes into a lecture, have at least three first-time players (simulated readers are
  fine) play it with only the lecture to go on, and record the times.
- **Mastery, not luck.** The score a student hands in is their best run. A full score
  must be reachable on every game code, and the tests prove it by search.

**One office.** From Lecture 7 to Lecture 14 the games share a setting: a small office
whose computers, software, network, and Wi-Fi the student looks after. Each game stands
alone and explains its own setting; nothing is carried from one game to the next.

**A shared shell.** `theme/games/run.js` holds what the build-run-revise games share,
and "Building a run game" below says how a new game is written on it.

## The two rules

Every question a game asks, and every judgment a game makes, has to pass both.

### 1. One clearly correct answer, or one clearly correct judge

In a game with many routes, read "answer" below as "judgment": the game must never call
a working setup broken, or a broken one working, and every reason the log gives must be
a rule the lecture states.

- **Compute it.** Where the content is numbers, the game works the answer out from the
  values it generated. No one writes an answer key by hand.
- **Trace it to a slide.** Any judgment a game makes ("this build needs more RAM") must be
  a rule the lecture states. Use the lecture's own conventions: 1 GB is 1,000 MB.
- **Keep a gap.** Two things being compared differ by at least 20%, so rounding never
  decides.
- **The evidence singles out one answer.** Where a student reasons from clues, no two
  answers fit all the clues.

### 2. The answer isn't given away

- **Symptoms, not diagnoses.** A user says what they noticed ("it just blinks at me"),
  never what is wrong. A client says what they do, not the part they need.
- **Every wrong option is a real mistake.** It is what a named error would produce: bits
  taken for bytes, the bigger number taken for the bigger amount. No joke options, so
  there is nothing to cross off. Naming the error also lets the feedback say what went
  wrong.
- **Options look alike.** Same length, same form. Nothing stands out before it is read.
- **No shortcut works.** A rule of thumb that skips the method ("pick the bigger number")
  must be right only about half the time.
- **Guessing costs.** A life, the streak, or minutes on the clock. Trying every option is
  never free.
- **Explain after the student commits,** never before. The next play is a new instance, so
  only the method carries over.

## How each game keeps the rules

**Practice** computes every answer and has the student type it, so there is nothing to
pick from. A wrong answer that matches a named mistake gets that mistake's note; any other
wrong answer gets the worked steps and no guess at the cause. It has no game code or
completion code: it is practice, not credit.

**Bigger or Faster?** generates every round. Each round records which shortcuts would pick
the wrong card (`traps`), and the tests play each shortcut through thousands of games: each
is right about half the time, and none finishes a game more than rarely.

**Help Desk** draws the true cause of each ticket from the game code. `audit()` in
`helpdesk.js` checks every ticket (run `node tools/check_tickets.js`):

- every answer the user gives fits at least two causes, and so do all their answers
  together, so a check, not a question, must settle it;
- each cause has one confirming check whose finding no other cause shares;
- the user never says a cause's listed giveaway words;
- the theories are alike in length;
- guessing at fixes costs, on average, at least 4 minutes more than working the steps
  (a fix that misses costs its own time plus 3 minutes to undo it: change one thing at a
  time);
- three stars takes at least one check before the first fix, so a lucky guess earns two at
  most.

## Building a run game

A build-run-revise game is written as pure logic on the shared shell, checked by a
shared test kit, and playtested in a terminal. "Be the OS for a Day" (`osday`,
Lecture 7) is the model: copy its shape. The lecture's plan
(`lectures/plans/NN-<id>.md`, "Interactive pieces") is the design; build what it says.

**What is shared, and is not written again.**

| File | What it does |
|---|---|
| `theme/games/run.js`, `run.css` | The game code controls, the setup box, the run button, the log, the questions a run stops to ask, the stars, the run counter, the best run, and the completion code. `Run.widgets()` gives the parts of a setup panel: `panel`, `note`, `choice`, `select`, `ticks`, `table`, `rows` |
| `tests/run-kit.js` | The standard checks: a full score exists on every code, the first setup never earns one, random setups never beat the search, shortcuts fail, no answer beats the ideal answer, a run is repeatable, the log only grows |
| `tools/measure_run.js` | Prints the share of game codes on which each shortcut gives a full score |
| `tools/play_run.js` | Plays a game in a terminal, for playtests |

**What a game is.** Four files, and one line in `filters/codex.lua` (add the kind to
`GAME_SHELL`).

| File | Holds | Size in `osday` |
|---|---|---|
| `theme/games/<kind>.js` | The game object: see the contract at the top of `run.js` and of `run-kit.js` | about 670 lines |
| `theme/games/<kind>.css` | Only what the shell's parts do not cover. It may be nearly empty | 18 lines |
| `tests/game-<kind>.spec.js` | The shortcuts that must fail, and a random setup | 55 lines |
| `tests/game-<kind>.test.js` | Two lines that call the kit, then the checks only this game has | 96 lines |

The game file has these parts, in this order:

1. `COST` and `RULES`: every number the judge uses, and every reason the log gives, in
   the lecture's words. Tuning changes `COST` and nothing else.
2. `draft(code, attempt)`: everything drawn for one game code, with `Play.rng`.
3. `firstSetup(scenario)`: the setup the student first sees. It must be a bad one.
4. `play(scenario, setup, choices, chooser)`: one run, as a pure function. It walks a
   list of timed events, adds lines to the log, and stops at a question when `choices`
   has run out. Each question carries `ideal`, the id of its best option. With a
   `chooser` it never stops, which is what the search and the tests use.
5. `worse(a, b)`, `clean(scenario, totals)`, `stars`, `summary`, `describeScore`.
6. `best(scenario)`: a search for the best run. Search each independent part of the
   setup exactly, and keep one code under about 200 ms.
7. `newScenario(code)`: the first draft whose best run is clean. It sets the target
   (`par`) from the best run plus slack.
8. `brief(scenario)`: the setting and every choice as plain text, for terminal play.
9. `renderIntro` and `renderSetup`, built from `Run.widgets()`. No other interface code.

**The order of work.**

1. Read the plan's game section, `osday.js`, and the two contracts.
2. Write the game file up to `best`, and the spec file. Leave the panels for last.
3. Run `node tools/measure_run.js <kind> 40`. Change `COST` and the target's slack until
   every shortcut is at or under its limit, and the first setup earns close to no stars.
   A `never` shortcut must be at 0. A `seldom` shortcut needs a limit you can defend:
   the idea is sound on some days, and the game should show that it is not always.
4. Write the test file and run `node --test tests/game-<kind>.test.js`. Add tests for
   what only this game promises (its sums follow the lecture's rules; a person's words
   never name the answer).
5. Write `brief`, then play three or four codes yourself with `tools/play_run.js`. Read
   every log line: does it give a cause the lecture states, and only after the run?
6. Write the panels and the `.game` block on `prototypes.qmd`. Render it and play one
   run in a browser at 1100 and 390 pixels wide: no console errors, nothing wider than
   the screen.
7. Playtest (below), fix what the reports find, and write the results in the plan.

**What the kit expects, that is easy to miss.**

- The kit plays the first setup, the best setup, and the spec's `setups`. On each of
  them a run must ask a number of questions inside the spec's `questions` range, and no
  answer may beat the `ideal` one. So decide the ideal answer from the facts of the
  question, not from the setup.
- A setup panel does not redraw when a control changes. A line that depends on the
  setup (a running total, say) is updated by the game in the control's `set` function,
  as `osday.js` does for the drive's free space.
- A question's table shows its last row in bold only when the table has `total: true`.
- The terminal brief shows everything at once. A trap that the browser hides behind a
  control (hidden files, say) is easier in a terminal playtest than it will be for
  students.

**Playtests.** At least three first-time players, each on a different game code, with
this brief. Simulated readers are fine; the number of runs they need is more reliable
than their guess at the minutes.

> You are a first-year college student who has just heard the lecture on [topic]. Do
> not read any source code. In the repository, run `node tools/play_run.js <kind>
> <code>`. It prints the setting, the setup, and how to pass your setup and answers.
> Play as a student would: change the setup, run, read the log, revise, and run again,
> until you earn every star or have done six runs. Report in under 250 words: the stars
> on each run; what each log taught you; anything unclear, unfair, or out of order; and
> how many minutes a student would need in a browser, where the setup is ticked, not
> typed.

A game is ready when most players reach a full score in three or four runs, no report
finds a wrong answer that scores better than the right one, and the time is 5 to 15
minutes. If it runs long, cut a decision; do not make the decisions easier.

## Writing a Help Desk ticket

A ticket is one object in `theme/games/helpdesk-tickets.js`. The first ticket there, the
monitor that says "No signal", is the format example: its comments say what each part is for.
A page uses only the tickets of its own lecture and earlier ones, and one of its three calls
is always its own lecture's: `::: {.game kind="helpdesk" lecture="7"}`. Without `lecture` it
is Lecture 6's page. Each page's completion codes are its own.

**Work only from the lecture.** Every cause, check, and fix must be something the
ticket's lecture (or an earlier one) teaches. Read the lecture's `.qmd` first, and use its
words for things. Don't add facts about hardware or Windows from memory; if a ticket needs
one, it needs a source and a place in the lecture first.

**The parts:**

| Field | What it is | Rules |
|---|---|---|
| `opening` | The user's first words | One symptom, in a user's voice. The same for every cause |
| `setup` | What you see walking up | Neutral facts about the equipment. Names no fault |
| `asks` | 2 to 4 questions for the user (step 1) | About history and what they noticed. Each answer is shared by at least two causes. One minute each |
| `checks` | 3 or more things to look at (step 3) | Things a technician can see. A `normal` result, and a `finding` for the causes that change it. Two minutes each, usually |
| `causes` | 4 to 6 possible faults | Each has a `theory` (4 to 10 words), the `fix` that follows from it, its `minutes` (the fix and a test), the `confirm` check, the `note` for the ticket, and `giveaways` the user must not say |
| `verify` | Step 5 | The user's own work, not a test. `residual` is what verifying sometimes finds; `callback` is what happens when nobody looked |

**Questions and checks are different things.** A question asks for the user's memory:
what changed, when it last worked, what they tried. Anything a technician could see for
themselves is a check, and belongs in `checks`. "Is it switched on?" is a check.

**Group the causes by story.** Decide first which causes share a history: "we moved the
desks" fits a loose cable and a power strip switched off; "it updated last night" fits two
software causes. Six causes in three pairs works well. Then give each question one split:
one tells the software pair from the other four, another tells the moved-desks pair from
the rest. Each question alone narrows the field, both together leave one pair, and a check
picks within the pair. No two questions may sort the causes the same way (the checker
refuses it), because the second would cost a minute and tell the student nothing. With
only four causes there is no way to do this, so write six.

**Fix times are honest.** A fix's minutes cover doing it and running the quick test.
Most are 2 to 5 minutes. One slow fix (reinstalling something, 15 minutes) is welcome: it
is what makes guessing expensive.

**Voice.** Short, plain sentences, in a user's words: no technical terms the user
wouldn't know, no idioms, no jokes. A student reading in a second language should follow
it. The cast (`caller`) is one of `owner`, `office-worker`, `student`, `steward`, or
`technician`.

## The three gates for written content

Writing can be handed to a cheaper model, working from this page, the lecture, and the
format example. Nothing it writes goes into a game until it has passed all three.

1. **The checker.** `node tools/check_tickets.js path/to/ticket.js` must print "passes
   every rule".
2. **Blind solving.** Readers who have not seen the ticket's answers work the case sheets
   that `node tools/check_tickets.js --blind` prints. On the `said` sheet (the user's
   words only) a reader who names the cause more often than chance has found a giveaway.
   On the `seen` sheet (every question and check) two readers must agree with each other
   and with the key, or the ticket is ambiguous.
3. **Review.** A person reads what is left against the lecture.
