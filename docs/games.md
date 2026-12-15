# Games: design rules and workflow

The games are short, replayable activities that sit in a lecture beside the labs and
calculators. A lab is for exploring; a game has a goal, a way to lose, and a score. Each
game is built to be played alone first, so it works for students taking the course on
their own time, and two students can share one screen in class.

| Game | Lecture | Kind | Files |
|---|---|---|---|
| Bigger or Faster? | 3 | `bigger` | `theme/games/bigger.js`, `tests/game-bigger.test.js` |
| Help Desk | 6 | `helpdesk` | `theme/games/helpdesk.js`, `helpdesk-tickets.js`, `tests/game-helpdesk.test.js` |

Put a game on a slide with `::: {.game kind="bigger"}` and a closing `:::`. The filter
(`filters/codex.lua`) loads `theme/games/play.js` (shared), `theme/games/<kind>.js`, and
their styles. Run the tests with `node --test tests/*.test.js`.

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

## The two rules

Every question a game asks has to pass both.

### 1. One clearly correct answer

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
  time).

## Writing a Help Desk ticket

A ticket is one object in `theme/games/helpdesk-tickets.js`. The format example, with
comments, is [`tests/fixtures/ticket-monitor.js`](../tests/fixtures/ticket-monitor.js).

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
software causes. Each group is two or three causes, and every question's answers follow
the same groups. The questions narrow the field; a check picks within the group.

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
