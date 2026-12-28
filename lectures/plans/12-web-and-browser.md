# Lecture 12 plan: The Web and Your Browser

Outline entry: `web-and-browser` · teaches Tech+ **3.4**, configure and use web
browser features (private browsing; browser add-ons/extensions: add, remove,
enable/disable; caching/clearing cache; pop-up blockers; compatible browser for
application(s); profile synchronization; organizing features: bookmarks; default
search engine; password management; accessibility; appearance), and **6.2** safe
browsing practices (certificates: valid, invalid), and the cookie-consent part of **6.1**
privacy · reinforces 2.8 secure web browsing
(Lecture 10), 3.3 web-browsing software (Lecture 9), and 1.4 · acronym URL · history:
Tim Berners-Lee invents the Web at CERN (1989), CERN gives it away, and the browser
wars begin · ethics: if it's free, are you the product? Ads, tracking, and extensions
that watch you · career: web developers and digital designers (BLS). Phishing and
malicious content (6.2 security awareness) wait for the security unit; this lecture
teaches only how to read an address. Password best practices (6.3) wait for Lecture
22; the browser's password manager is introduced here. How encryption works (6.4)
waits for the encryption lecture; here HTTPS is "scrambled on the way", as in
Lecture 10.

The driving question, "What does the padlock in the address bar promise, and what
doesn't it?", is posed on slide 5 and answered on slide 13: it promises that the
connection is encrypted and that the certificate matches the name in the address bar.
It does not promise that the site is honest. The lecture's spine: **the browser is the
app you trust with the most; its settings decide what it remembers, what it runs, and
whom it trusts.** Part 1 is whom it trusts (addresses and certificates), Part 2 is what
it remembers, and Part 3 is what it runs and shows.

Two procedures get the method → worked example → practice treatment:
1. **Reading a URL to find whose site it is** (find the host name, read it from the
   right, the last two parts name the owner): two addresses worked; the practice
   problem gives each student their own, and the game brings one back as an event.
2. **What to do at a certificate warning** (stop, read which fault it names, decide):
   three common faults worked (expired, wrong name, unknown issuer); practice comes in
   the reading's checks, the problem set, and the companion lab.

Two threads add depth: **every convenience is something the browser keeps** (cache,
history, passwords, a synced profile: each is a setting with a cost and a way to clear
it), and **the browser runs other people's code** (pages and extensions), which leads
into the ethics slide on tracking.

Most of 3.4 is "given a scenario, configure", so students do it twice. Slide 28 is a
checklist they work through in their own browser, which shows where the settings are.
The game on slide 31, "Set Up Their Browser", gives the scenario: one person, a mock
settings page, and a week that shows what each choice costs. (The game was redesigned
on 2026-12-21 to the standard in `docs/games.md`, "A game takes 5 to 15 minutes and
leaves room to explore". The first draft's "Whose Site Is It?" was ten rounds of one
rule; that rule stays as the `url` practice problem and returns inside the new game as
one event.) Browser screens are not
shown as screenshots (Lecture 6's decision). The address bar, its three states, and a
certificate are drawn in code, and settings are named by what they do, because every
browser words its menus differently.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated, **T** a Markdown table on the slide. A dash means
text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **The Web and Your Browser** | Title slide. A shorter deck title is an open question | G1 a browser window as a doorway |
| 2 | Bell ringer | "Which browser do you use most, and why that one? Name one setting you have changed in it, if any." | - |
| 3 | Where we left off | Recap of Lecture 11: each box on the path has one job, and a home "router" is several in one case. Quick check: which box reads IP addresses? Which service runs over a phone line? (the router; DSL) | - |
| 4 | Learning outcomes | Read a URL and say whose site it is (3.4, 6.2); explain what a valid certificate shows and respond to an invalid one (6.2); manage what a browser remembers: cache, private browsing, passwords, synchronization, bookmarks (3.4); manage what it runs and shows: extensions, pop-up blockers, default search engine, accessibility, appearance, and the compatible browser for an application (3.4); apply the troubleshooting method to a page that looks wrong (1.4) | - |
| 5 | Think about it | "There is a padlock (or a similar mark) beside the address. What exactly is it promising you? Write one thing it promises and one thing it does not." Answered on slide 13 | D2 `address_bar.py --state secure` |
| 6 | **Part 1: How a Page Arrives, and Whom to Trust** | Section slide | - |
| 7 | A web page is a request and a reply | The browser is a client (Lecture 10). You type an address; DNS finds the server's IP address; the browser asks with HTTP or HTTPS; the server replies with the page, and the browser draws it. The browser is also the web-browsing software of Lecture 9, now seen from inside | D4 `browser_cache.py --part request` |
| 8 | A URL has parts, and one part names the site | Uniform resource locator (URL): the address of one thing on the web. Parts, on one example: the scheme (`https`), the host name, the path, and sometimes extras after a `?`. Only the host name says whose site it is. Anyone can put any words in the path | D1 `url_parts.py` |
| 9 | How to read a URL: find the host, then read it from the right | 1. Find the host name: it starts after `://` and ends at the first single `/`. 2. Read it from the right. The last two parts, such as `example.com`, name the owner. 3. Everything to the left of those two is chosen by that owner. 4. Compare the owner's name, letter by letter, with the one you expected | D1 `--highlight host` |
| 10 | Worked examples: two addresses that look alike | `.steps` tables. `https://accounts.riverbank.example/login`: the owner is `riverbank.example`. `https://riverbank.example.secure-pay.test/login`: the owner is `secure-pay.test`, and "riverbank" is only a label that owner chose. (Names from the research file's list; none is a real site) | T `.steps` · D1 with two hosts |
| 11 | Practice: whose site is it? | `::: {.game kind="practice" problem="url"}`. Each student gets an address and types the name of the site that owns it | practice |
| 12 | HTTPS scrambles the trip, and a certificate vouches for the name | With HTTP, anyone on the path can read what you send (Lecture 11's boxes). With HTTPS it is encrypted. To do that the site shows a certificate: a small file that says "this key belongs to this name", signed by a certificate authority that your browser already trusts | D3 `certificate_card.py` |
| 13 | The padlock promises two things, and not a third | It promises: the connection is encrypted, and the certificate matches the name in the address bar. It does not promise that the site is honest, safe, or the one you meant to visit: a fake site can have a valid certificate for its own name. So read the name (slide 9). Some browsers now show a different mark in place of a padlock (to be confirmed in the research file). Answers slide 5 | D2 `--state secure` and `--state not-secure` |
| 14 | A certificate is valid or invalid, and the warning says why | Valid: in date, issued for this name, signed by an authority the browser trusts. Three common faults: expired; the name does not match; the issuer is unknown. Table: fault · what the warning says, in plain words · a usual cause | T · D3 `--fault expired|name|issuer` |
| 15 | How to respond to a certificate warning | 1. Stop: do not type a password or card number. 2. Read which fault the warning names. 3. Check the address (slide 9) and your device's date. 4. If it is someone else's site, leave and tell its owner another way; do not "proceed anyway". Worked in one line each for the three faults (a wrong date on your own computer makes every certificate look expired) | D2 `--state warning` |
| 16 | The Web was given away *(history)* | 1989: Tim Berners-Lee, at CERN, proposes a way to link documents across computers. The first website follows. In 1993 CERN puts the Web's software in the public domain, so anyone may build on it without paying. Then the "browser wars": Netscape and Internet Explorer in the 1990s, and new rounds since (dates and names from the research file) | P34 the first web server (the NeXT computer at CERN) · an archival photo of Berners-Lee if a licensed one is found |
| 17 | Discuss | "Describe a link you decided not to trust, or one you wish you had not trusted. What tipped you off, or what did you miss? What would you look at now?" | - |
| 18 | **Part 2: What the Browser Remembers** | Section slide | - |
| 19 | The cache keeps copies so pages load faster | Caching: the browser saves pictures, styles, and scripts from sites you visit, and reuses them on the next visit. The cost: when a site changes, a stale copy can make it look wrong or old. Clearing the cache makes the browser fetch everything fresh. Cookies are separate: small notes a site leaves to remember you; clearing them signs you out | D4 `browser_cache.py` |
| 20 | Private browsing forgets on your device, and nothing more | When you close a private window the browser discards that session's history, cookies, and cache. It does not hide you from the site, your school or employer, or your internet provider (Lecture 11), and downloads and bookmarks stay. Good uses: a shared computer; signing in to a second account | T two columns: hides from / does not hide from |
| 21 | A password manager remembers so that you do not reuse | Password management: the browser offers to save each sign-in and fills it only on the site it was saved for, which is one more check on the name in the address bar. It can suggest a long random password. Protect it: lock the device and the browser profile, and do not save passwords in a browser that other people use. Lecture 23 has the full story on passwords | - |
| 22 | Synchronization and bookmarks follow you between devices | Bookmarks save an address under a name, in folders or on a bar. For a site you sign in to, open it from your bookmark and not from a link in a message: the bookmark holds the address you checked. Profile synchronization: sign in to the browser, and bookmarks, saved passwords, history, extensions, and settings copy to your other devices. The cost: on a shared or public computer, never sign in to the browser itself, or sign out and remove the profile after | - |
| 23 | **Part 3: What the Browser Runs and Shows** | Section slide | - |
| 24 | Extensions add features, and get permissions | Browser add-ons/extensions: small programs inside the browser (ad blockers, password managers, translators). Four moves: add (from the browser's own store, after reading what it may access), enable/disable (switch it off without removing it, the troubleshooting move), and remove. An extension allowed to "read and change all your data on all websites" sees everything you do there | T the four moves |
| 25 | A pop-up blocker stops windows you did not ask for | Pop-up blockers are on by default. Some sites need a pop-up for a real job (a sign-in window, a payment page, a printable form). The browser shows a small notice that it blocked one; allow pop-ups for that one site, not for every site | D2 `--state popup-blocked` |
| 26 | Choose your default search engine, and the browser the application supports | Default search engine: what the address bar uses when you type words and not an address; it is a setting, and software you install sometimes changes it. Compatible browser for an application: some web applications (school systems, older business tools) list the browsers and versions they support. If a page misbehaves, read that list and keep a second browser installed | - |
| 27 | Accessibility and appearance fit the browser to the person | Accessibility: zoom, a minimum text size, reader view, read aloud, captions, keyboard navigation, high contrast. Appearance: light or dark theme, the toolbar, the start page, the bookmarks bar. Zoom is kept per site, so one site can look "too big" while the rest look right | - |
| 28 | Try it in your own browser | A checklist on the student's own device: open a private window; find where to clear the cache; list your extensions and disable one; find the pop-up setting; name your default search engine; set zoom to 125% and back; switch to dark and back; find the password manager; add a bookmark to a folder; find whether you are signed in to synchronize. Write where you found each one | - |
| 29 | If it's free, are you the product? *(ethics)* | Most browsers, search engines, and sites cost nothing because advertising pays. Tracking: a site and its partners record what you view so that ads can follow you; cookies are one tool, and a consent banner is the site asking permission to use them: find the button that refuses the optional ones. Some free extensions have sold their users' browsing history (cases from the research file). Questions to weigh: what do you get, what do you give, and were you told? | G2 optional metaphor: a shop where the price tag is a mirror |
| 30 | Troubleshooting ticket | "The school site looks wrong since this morning." Which step first, and what is the obvious theory? (identify: what changed, and does it look wrong in another browser or a private window? The obvious theories: a stale cache, an extension, the pop-up blocker, a browser the site does not support) | - |
| 31 | Play: Set Up Their Browser | `::: {.game kind="setup"}`. One person from the office, a mock settings page, and their week. The student sets the browser up, runs the week, reads the log, and revises. Class time: start it in class (about 5 minutes; pairs may share a screen), finish it as homework, and hand in the completion code. Help Desk (Lecture 6) gains this lecture's ticket, on the reading page | game |
| 32 | Career spotlight: web developers and digital designers | BLS: what they do, how people enter the work, median pay, and the projected change, all from the research file with its access date. "Why here": they build the pages, test them in each browser, and make them accessible | G3 a web developer testing one page on two screens |
| 33 | Discuss | "You get a free service and pay with attention and data. Name one such trade you are happy with and one you are not. What is different about them? What would you want a browser to do by default?" | - |
| 34 | Exit ticket | One thing learned; one thing still muddy | - |
| 35 | Coming up next | Lecture 13: Building a Small Wireless Network. "You're setting up Wi-Fi for a small office. Which settings matter, and why?" | E props `router` |
| 36 | **Review** | Section slide | - |
| 37–38 | Glossary | Browser, URL, scheme, host name, domain, path · HTTPS, certificate, certificate authority, valid and invalid certificate, expired · cache, cookie, private browsing, password manager, profile synchronization, bookmark · extension (add-on), pop-up blocker, default search engine, compatible browser, accessibility, zoom, reader view, tracking | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides, the top of the template's 30–40.

Checks kept for the reading only (`{.check .reading-only}`): which part of a given URL
names the owner; a page shows a valid certificate and asks for your bank password, is
that enough to trust it, and why not; a classmate says private browsing hides them from
the school network, what is wrong; the site changed yesterday and still looks old on
one computer, what do you clear; a warning says the certificate expired and your laptop
shows last year's date, what do you fix.

Reading-version `.more` blocks: the other parts of a URL (port, query, fragment) and
which ones a site can see; endings with two parts, such as `.co.uk`, where the owner's
name is the last three parts, and how browsers know (the public suffix list); lookalike
letters and why a password manager is not fooled by them; who certificate authorities
are and how a browser comes to trust them; what a certificate does not check about a
site's owner; reloading one page without the cache, beside clearing the whole cache;
first-party and third-party cookies, and what browsers now block by default (as of the
research date); how to judge an extension before adding it (who made it, how many
users, what it may access); browser engines, and why a site can work in one browser and
not another; the browser wars in more detail.

**If class is 50 minutes.** The settings checklist (slide 28) is homework: ten tasks on
thirty different devices would take most of a class by themselves. In class, do two of
them together (open a private window; find where to clear the cache). Also leave for the
reading: slides 16 and 25 to 27, one of the two discussions (17 or 33), and 32. Keep
slides 8 to 15, the method and its practice problem, whole. In a 75-minute class, keep
25 to 27 and still send the checklist home.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.4 private browsing | 20, 28, 30, 31 |
| 3.4 browser add-ons/extensions: add | 24, 31 |
| 3.4 browser add-ons/extensions: remove | 24, 31 |
| 3.4 browser add-ons/extensions: enable/disable | 24, 28, 30, 31 |
| 3.4 caching/clearing cache | 19, 28, 30, 31 |
| 3.4 pop-up blockers | 25, 28, 30, 31 |
| 3.4 compatible browser for application(s) | 26, 30, 31 |
| 3.4 profile synchronization | 22, 28, 31 |
| 3.4 organizing features: bookmarks | 22, 28, 31 |
| 3.4 default search engine | 26, 28, 31 |
| 3.4 password management | 21, 28, 31 |
| 3.4 accessibility | 27, 28, 31 |
| 3.4 appearance | 27, 28, 31 |
| 6.2 safe browsing practices, certificates: valid | 12–14, 31 |
| 6.2 safe browsing practices, certificates: invalid | 14, 15, 31 |
| 6.1 privacy considerations, cookie consent | 29 |
| Reinforces 2.8 secure web browsing (7, 12, 13), 3.3 web-browsing software (7), 1.4 (30, 31) | |

Acronyms by slide: URL 8. (HTTP, HTTPS, DNS, and IP are Lecture 10's and are used, not
defined again.)

Same-concept notes from `curriculum/relations.yml`: web browsers were introduced in
Lecture 9 (3.3) and are built on here; password managers are first taught here (3.4)
and Lecture 23 (6.3) builds on this slide; secure web browsing (2.8) was taught in
Lecture 10, so slide 12 adds the certificate and does not re-teach HTTPS.

## Image work

**Existing (E):** props `laptop`, `smartphone`, `router`, `server-rack` as icons in D4
and on slide 35. No existing scene fits the title or the career slide.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | One URL in large type with each part in its own color and labeled: scheme, host name, path, query. `--highlight host` dims the rest and brackets the last two parts of the host. A two-row form for slide 10 | new `url_parts.py` |
| D2 | A plain address bar, not any one browser's, in several states: `secure` (a padlock), `not-secure` (the words "Not secure"), `warning` (a warning mark), and `popup-blocked` (a small blocked-window mark at the right end) | new `address_bar.py --state ...` |
| D3 | A certificate as a card: issued to (a name), issued by (an authority), valid from and to. `--fault` marks the line that is wrong: the date for `expired`, the name for `name`, the issuer for `issuer` | new `certificate_card.py` |
| D4 | The browser, its cache, and a server. `--part request`: a request goes out and a page comes back. Full form: on a second visit the pictures come from the cache and only the new parts cross the network; a stale copy is marked | new `browser_cache.py` (stock sprites) |

**Photos (P), for sub-agents, after the plan is approved.** IDs continue from Lecture
11's plan; renumber if needed.

| ID | Slide | Looking for |
|---|---|---|
| P34 | 16 | The NeXT computer Berners-Lee used as the first web server, as displayed at CERN or a museum, with a license that allows reuse |
| P35 | 16 | An archival photo of Tim Berners-Lee from the early 1990s with a clear license (optional; real people are never generated) |
| P36 | 16 | The first web page as text, if CERN's terms allow it to be shown (optional) |

**Generated (G):**
- G1, title: a browser window standing open like a doorway, with a lit path through
  it. No text, no logos.
- G2, ethics (optional, metaphor): a market stall where the goods are free and the
  shopkeeper is writing in a ledger. Use only if it makes the idea clearer than the
  text does.
- G3, career: a web developer at a desk with the same page on a laptop and a phone.
  Literal, no real person, no readable text on the screens.

**Data (research files to create under `curriculum/data/`):**
- `url-structure.yml`: the parts of a URL and their names (the URL standard), where
  the host ends, the public suffix list and why the last two parts are not always the
  owner, and common lookalike techniques from a security agency's guidance. It also
  holds the list of invented site names for the slides, the practice, and the game, each
  checked so that it is not a real site (see Open questions).
- `https-certificates.yml`: what HTTPS provides and does not, in a browser maker's or
  a standards body's words; what a certificate contains; what a certificate authority
  checks for the common kind of certificate; the wording of the three warnings in at
  least two browsers; which browsers have replaced the padlock and with what, with
  dates; a sourced line that fake sites commonly have valid certificates.
- `browser-features.yml`: for each 3.4 item, what it does and where it is found in
  current Chrome, Edge, Firefox, and Safari, from each maker's help pages: private
  browsing and what each maker says it does not hide; clearing the cache and cookies;
  extensions and their permissions wording; pop-up settings; default search engine;
  password manager; synchronization and what it copies; bookmarks; accessibility
  features; themes; and one example of a web application's supported-browsers list.
- `web-history.yml`: the 1989 proposal, the first website, CERN's 1993 public-domain
  release (date and wording), Mosaic, Netscape, Internet Explorer, and the outcome of
  the first browser war, with sources.
- `web-tracking.yml`: how ad-funded services earn money, third-party cookies and their
  current treatment by the main browsers, and one or two documented cases of
  extensions that collected or sold browsing data, with the regulator's or the
  researcher's report.
- Career: check whether `bls-computer-it-occupations.yml` already holds web developers
  and digital designers; if not, add `bls-web-developers.yml` (duties, entry, median
  pay, outlook, access date).

Any figure or case the research cannot confirm stays off the slides.

## Interactive pieces

**Practice `url`** (slide 11; `PROBLEMS` entry in `theme/games/practice.js`, tests in
`tests/game-practice-l12.test.js`). Generated per student: one URL built from the
vetted name list, with a host of two to five parts and a path that may contain another
site's name. The student types the owner (the last two parts of the host). The answer
is computed by slide 9's rule. Named mistakes: the first part of the host typed (read
from the left); a name taken from the path; the whole host typed; the expected brand
typed when the owner is a different name. Only single-part endings are generated, so
slide 9's rule is always right. No existing practice problem covers this (the others
are number systems, units, and bandwidth), so it stays.

**Game `setup`, "Set Up Their Browser"** (slide 31; `theme/games/setup.js`,
`setup.css`, `tests/game-setup.test.js`; a build, run, revise game on the shared shell
`theme/games/run.js`). It replaces the first draft's `urls` game.

*Prototype, 2026-12-21.* Built with the game kit (`docs/games.md`, "Building a run game")
and on the unlinked page `prototypes.qmd`. It scores in stars, not points. Two first-time
playtests by simulated readers: every star on the second and third setup, 5 to 12 minutes,
"about right, slightly easy". Ticking every accessibility setting costs nothing, which
skips one of the hidden needs; give each a cost or a clash to make it harder. Cut from the
design: the default search engine, bookmarks, the stale-cache call. The week became one
day. Not on a slide yet: that ads cost reading time, and that an extension belongs to one
browser. The browser and site names are invented. Not yet timed with a real student.

*The setting.* The small office that the games of Lectures 7 to 14 share. The student
looks after its computers. One person there asks for help: "Can you set up my browser
so it just works?" The game explains this itself; nothing is carried over from another
game.

*What the student sets up.* A mock settings page that copies no real browser. Settings
are named by what they do, as on the slides. Where the person uses two devices (their
own laptop and the shared front-desk computer), the first three are set for each device.
1. **Synchronization:** sign in to the browser on this device, or not (slide 22).
2. **Password manager:** save sign-ins on this device, or not (slide 21).
3. **Private window:** whether the person's shortcut on this device opens one (slide 20).
4. **Extensions:** a shelf of five or six. Each has a card that the student must open to
   read what it does and what it may access. Each can be added, enabled or disabled,
   and removed (slide 24).
5. **Pop-up blocker:** on or off, and a list of sites allowed to open pop-ups (slide 25).
6. **Default search engine:** one of three (slide 26).
7. **Bookmarks:** which of the person's sites go on the bookmarks bar (slide 22).
8. **Accessibility:** zoom, minimum text size, high contrast, read aloud (slide 27).
9. **Appearance:** light or dark, bookmarks bar shown or hidden (slide 27).
10. **Which browser for which application:** two browsers are installed. Each of the
    office's web applications has a "supported browsers" line that the student can open
    and read (slide 26).

During the week the student also has the tools of slides 9, 15, 19, and 24 for the
events marked "call" below: read an address, open the certificate card, reload without
the cache, clear the cache, open a private window, and disable one extension at a time.
The cache has no setting of its own on the page: slide 19 teaches clearing it as
something you do, so the game offers it as a tool.

*What is generated per game code.*
- **The person:** a name and role from the cast, what they do online (four to six
  sites from the vetted list: the accounts application, the booking system, email, a
  supplier, a news site), which devices they use and who else uses each, and one or two
  things they find hard, in their own words ("small print gives me a headache", "I
  never remember the supplier password"). They never name a setting.
- **The applications' supported-browser lines,** so that the right browser differs by
  code.
- **The extension shelf:** which extensions are offered, and the permission on each
  card. Two extensions that do the same job can differ in what they may access.
- **The week:** ten events from the pool below, in a seeded order, with the hidden
  details: which site changed overnight, which certificate fault appears, whether the
  emailed link is real or a lookalike, which extension breaks which page.

*The week's events.* Ten per code. Every code includes the shared-computer event (if the
person uses one), one pop-up event, one extension event, one certificate event, and one
accessibility event.

| Event | What decides it | Slide |
|---|---|---|
| A colleague sits down at the shared computer after them | Synchronization, saved passwords, and the private window on that device | 20, 21, 22 |
| They work from their phone on the way home | Synchronization on their own device: bookmarks and sign-ins are there, or not | 22 |
| They need the supplier's site, used once a month | The password manager: filled in, or a password reset that costs minutes | 21 |
| The booking system opens its sign-in in a pop-up | The blocker and its allowed list | 25 |
| A news site tries to open three windows | The blocker | 25 |
| A free tool they installed asks to change the search engine, and adds a coupon extension | The default search engine, and what that extension's card says it may access | 24, 26 |
| The accounts application misbehaves in the usual browser | The browser chosen for that application, against its supported list | 26 |
| An evening of reading reports | Zoom, text size, contrast, read aloud, light or dark, against what the person finds hard | 27 |
| One site looks huge and the rest look right | Zoom is kept per site: a call; the student reads the zoom for that site | 27 |
| **Call:** "The booking page shows yesterday's times" | A stale cache. The student uses the tools; reloading without the cache or clearing it fixes it, and other moves cost minutes | 19, 30 |
| **Call:** "The calendar on the booking page is blank" | An extension is changing the page. Disabling one at a time finds it; removing all of them also works and loses what the others did | 24, 30 |
| **Call:** "Is this link from the bank all right?" | Slide 9's rule on a generated address, real or lookalike; a bookmark for that site means they did not need the link | 9, 10, 22 |
| **Call:** "It says the connection is not private" | The student opens the certificate card and finds one of four things: expired, wrong name, unknown issuer, or a good certificate and a wrong date on the device. Slide 15's steps decide the right move | 14, 15 |

*The judge.* Any setup, and any answer to a call, is scored on three counts that the log
keeps:
- **Minutes lost** by the person: a blocked sign-in, a password reset, retyping on the
  phone, a wrong browser, a call answered the slow way. Each has a fixed number of
  minutes in a table in the game's code.
- **Exposures:** each time someone else could see what they should not. A colleague
  finds the browser signed in. An extension that may "read and change all your data on
  all websites" is enabled while the person uses the accounts application. A password
  is typed into a lookalike site. They go on past an invalid certificate.
- **Needs unmet:** each thing the person finds hard that no setting answers.
- **Score, 0 to 100:** start at 100; 10 off for each exposure, 10 off for each need
  unmet, and 1 off for every 2 minutes lost beyond the least that any setup loses on
  that code (found by search). Every deduction names a rule on a slide.
- Two different setups with the same three counts get the same score. For example, read
  aloud can come from the browser's own setting or from an extension whose card says it
  reads only the page you ask it to.

*Trade-offs.*
- **Convenience against privacy.** Synchronization and saved passwords pass the phone
  and supplier events, and on the shared computer they are an exposure. A private
  window there is safe and costs the minutes of typing a password.
- **Blocking against things that need pop-ups.** Blocker off: the sign-in works and the
  news site's windows cost minutes. Blocker on with nothing allowed: the reverse. One
  site allowed passes both, and the student has to find out which site needs it.
- **Helpful extensions against what they can read.** Each extension saves minutes or
  meets a need. Some may read every page. The card is the only place that says so.
- "Turn everything on" collects exposures. "Turn everything off" loses minutes and
  leaves needs unmet. "Add every extension" breaks the booking page and exposes the
  accounts application. None of the three reaches the mastery target on any code.

*What the first run usually gets wrong.* A first setup tends to treat both devices
alike and to add whatever sounds helpful. The log then says, for example: "Tuesday.
Sam sat down at the front desk after Dana. The browser was still signed in as Dana.
Sam could open Dana's bookmarks, history, and saved sign-ins." And: "Thursday. The
booking system tried to open its sign-in window. The browser blocked it. Dana waited,
then phoned you." The log says what happened, in the slides' words. It does not name
the setting to change.

*Length.* Reading the person and their devices, 1 to 2 minutes; a first setup,
including opening the extension cards and the supported-browser lines, 3 to 4; the week,
with three calls, 3 to 4; one or two revisions and reruns, 2 to 3. A first play is
about 9 to 13 minutes. On a rerun the calls already answered keep their answers unless
the student changes them. The times are estimates until three first-time players have
been timed. Handed in: a completion code for a week with no exposures, no needs unmet,
and a score of 85 or more; a new code gives a new person.

*Tests.*
- For every game code a search over the settings and the call answers finds a setup
  that scores 100.
- Shortcut strategies are played over thousands of codes and must score clearly below
  the target: everything on, everything off, every extension added, no extension
  added, the same settings on both devices, "proceed" at every warning, "leave" at
  every warning (wrong when the device's date is the fault).
- Every log line is one of a fixed list, each tied to a slide number.
- The lookalike event uses the `url` practice problem's generator and its checker, so
  the two cannot disagree. Half of the generated links are real.
- Every address in the game comes from the vetted list and is shown as text, never as
  a link.

*How it keeps the two rules.* The person describes what they do and what they find
hard, never the setting. Every setting is right for someone, so nothing can be crossed
off unread. Guessing costs: each run adds to the run counter shown beside the score,
and a wrong answer to a call costs the person minutes or an exposure. Reasons appear in
the log only after the student has run the week or answered the call.

**Activity, slide 28** (not a widget). The checklist is done in the student's own
browser, so each student's answers ("where I found it") are their own. In the reading
it is a table to fill in. It needs no code. It and the game do different jobs: the
checklist shows where the real settings are, and the game shows what they cost.

**Help Desk ticket** (added to `theme/games/helpdesk-tickets.js`; must pass
`node tools/check_tickets.js` and the blind reading).
- Opening: "The school site looks wrong since this morning."
- Setup: a student's laptop with the school's course site open; the page loads, but
  not the way it should. Other students nearby are using the same site.
- Asks (the user's memory): Did you change or add anything in your browser lately? Is
  this the computer and browser you normally use? What were you doing when you
  noticed?
- Causes, grouped by story:
  - *"I added something yesterday"*: an extension is changing the page; the zoom for
    this site was set very high.
  - *"I changed nothing"*: the site was updated last night and the cache holds stale
    copies; the sign-in window is a pop-up and the blocker stopped it.
  - *"I am on a different browser today"*: the application does not support this
    browser; (shared with the first story) synchronization brought an extension from
    another device.
- Checks (what a technician can see): reload the page without the cache; open the
  extensions list and disable them; look for the blocked pop-up mark in the address bar
  after pressing Sign in; read the zoom level for this site; read the site's
  supported-browsers page beside this browser's name and version; open the site in a
  second browser. Each cause has one check whose finding no other cause shares.
- Verify: the student signs in and opens the page they needed, and it still looks right
  after the browser is closed and opened again.
- Everything used is on slides 19, 22, and 24–27.

## CyberLab companion (optional, outside the lecture)

`cc-padlock`, in CyberLab's planned "Computing Concepts" course: 10 to 15 minutes, 3 or
4 tasks. The student uses the lab's browser panel on a real Linux machine to visit
three sites served by a second machine: one over HTTP (the panel says "Not secure", and
the traffic viewer shows the page's words crossing the network), one with a valid
certificate (the words are scrambled in the traffic; the student opens the certificate
and reads its name, issuer, and dates), and one with a faulty certificate (the student
reads the warning and names the fault). It gives procedure 2 real practice, which the
slides can only describe.

The lecture does not depend on it and no slide links to it; the reading's "Go further"
block does. The lab's browser panel is not a real browser: it has no extensions, cache
settings, or synchronization, so the 3.4 items stay with slide 28's checklist in the
student's own browser. D3's three faults use the same names as the lab's warnings so
that the two agree.

## Problem set

These slides supply the second half of set 6, `techplus_06_network_hardware_and_web.json`
(25 questions), appended when the lecture exists; with Lecture 11's half the set is
complete (50). Scenario multiple choice carries most of 3.4, as the objective is "given
a scenario": which feature fits this need (a shared computer, a page that looks old, a
blocked sign-in window, text too small, the same bookmarks on two devices, an
application that fails in one browser). Matching pairs each feature with what it does,
and each certificate fault with its warning. Cloze covers the parts of a URL. Ordering
puts the certificate-warning steps and the ticket's actions in order. Questions with a
picture show an address (drawn like D1) and ask for the owner. "What does private
browsing not hide?" and "what does the padlock not promise?" are asked directly, since
both are common wrong beliefs. Scenes with Tariq, the second in the game's small office: Tariq receives
a message with a link that has their bank's name in it and reads the host from the right,
before a paired "whose site is it?" question; Tariq sets up the browser on the office's
shared front-desk computer for a colleague, and weighs signing in to synchronize,
before a paired "which setting fits a shared computer?" question. Questions do not
depend on having played the game.

## Draft notes (2026-12-27)

AI update, December 2026: added one slide after the search engine slide (AI summaries
in search; an AI assistant's permissions and prompt injection), and a short glossary
slide with two terms. Publisher traffic effects were cut because
neither Pew's study nor Google's reply could be opened. Sources: `ai-update-l12.yml`.

The first draft is `lectures/12-web-and-browser.qmd`: 42 slides (the plan's 40, with two
more glossary slides). Slides 1 to 36 keep the plan's numbers, because the game's log
names slides 9 to 30 by number (`RULES` in `setup.js`). Do not insert or remove a slide
before 31 without changing `RULES`. What changed from the table above, and why:

- **Research reach.** MDN, Chromium, Firefox, Edge developer, GitHub, W3C, and Microsoft
  Security-101 source files were read on GitHub, and CERN's history pages on home.cern.
  Not read: support.mozilla.org (a bot check), www.ftc.gov and github.com issue pages
  (403), and info.cern.ch (did not load). So the browsers' own interface text is
  quoted in place of their help pages, and Safari has no source of its own.
- **Slide 1:** the deck title is "What the Padlock Promises" (open question 5).
- **Slides 9, 12 to 15, 19 to 22, 25 to 27, 29:** titles shortened.
- **Slide 13:** says that Chrome's code uses a mark that is not a padlock. No date: the
  announcement could not be opened. The certificate's limit is quoted from Microsoft.
- **Slide 14:** the three faults are one drawing (`certificate_card.py --fault all`).
- **Slide 15:** the drawing of the warning moved to the reading. The slide has a table of
  dates, since the game asks students to compare the certificate's dates with the laptop's.
- **Slide 16:** no market shares and no court case (no source opened).
- **Slide 19:** the slide shows the stale copy; the normal second visit is in the reading.
  D4 became three drawings: `--part request`, `cache`, and `stale`.
- **Slide 22:** says that extensions synchronize too, for the Help Desk ticket's shared cause.
- **Slide 24:** says that an extension belongs to one browser; slide 29 says that ads cost
  reading time. The prototype note listed both as missing.
- **Slide 26:** "software you install" became "an extension" can change the search engine,
  which is what Chromium's text says. The version rule ("131 or later") is new, for the game.
- **Slide 29:** no case of an extension that *sold* browsing history: the FTC's 2024 Avast
  case is the documented one, and its page could not be opened. The slide uses The Great
  Suspender, on the word of the programmer who made a cleaned copy. Replace it if the FTC
  page can be read.
- **Slide 30:** the reading has a table with one test for each of the five theories.
- **Slide 32:** pay and growth are the 2025 to 2035 figures already in
  `bls-computer-it-occupations.yml`. Duties and entry come from a saved copy of the older
  edition (`bls-web-developers.yml`): re-check them.
- **Open questions:** 1 to 5 as recommended; 6 to 9 were settled when the game was built.
- **Images:** all four tiles of sheet `images/sheets/s16-l12-scenes.md` are in: the title,
  slides 16 (until photo P34 is found) and 32, and the reading under slide 29.
- **Photos needed** (public domain, CC0, CC BY, or CC BY-SA): P34, "first web server NeXT
  CERN" (slide 16); P35, "Tim Berners-Lee CERN 1990s" (16, optional); P36, "first web page
  line mode browser" (16, optional; check CERN's terms).

## Open questions

1. **The padlock is disappearing.** At least one major browser has replaced the padlock
   with another mark, and the driving question names the padlock. Recommended: keep the
   question (students and the exam still say "padlock"), have slide 13 say that some
   browsers now show a different mark and why, once the research confirms it, and draw
   D2 as a plain address bar that belongs to no one browser.
2. **Names in examples, the practice, and the game.** Generated lookalike addresses could, by
   chance, be real sites. Recommended: invented brand names under the endings reserved
   for examples (`.example`, `.test`), kept in one vetted list in
   `url-structure.yml`, with links shown as text only. The cost is that the endings
   look less like real ones; a `.more` block shows the same rule on two well-known real
   addresses.
3. **Two-part endings.** Slide 9's "last two parts" rule is wrong for addresses such as
   `.co.uk`. Recommended: teach the two-part rule on the slides, say in one line that
   some countries' endings have two parts, explain it in a `.more` block, and generate
   only single-part endings in the practice and in the game's link event.
4. **Cookies.** They are not in objective 3.4, but clearing the cache, private
   browsing, and tracking cannot be explained without them. Recommended: one sentence
   on slide 19, used again on slides 20 and 29, and a glossary entry; no slide of their
   own.
5. **Deck title.** Recommended: "What the Padlock Promises", with the outline title
   kept in the outline.
6. **Scope of the first version of `setup`.** Ten groups of settings on two devices
   is a large first screen. Recommended: the first version has one person type who uses
   two devices, five extensions, and ten events with three calls; the settings page
   shows the ten groups as collapsed rows, with sensible starting values, so that a
   student changes what they have a reason to change. Time it before adding more.
7. **Calls inside the run.** Four events ask the student to act with tools, which is a
   small investigation inside a build, run, revise game. Recommended: keep them, since a
   certificate warning and a stale page are things a person does, not settings; cap them
   at three per week so that the run stays under 4 minutes.
8. **How the mock page relates to real browsers.** It must not look like any one
   browser, and real browsers word these settings differently. Recommended: name each
   setting by what it does, in the slides' words, and let slide 28's checklist carry
   "where is this in mine?".
9. **`setup` depends on the shared shell.** `theme/games/run.js` is to be written with
   Lecture 7's game. Recommended: build Lecture 7's game first.
