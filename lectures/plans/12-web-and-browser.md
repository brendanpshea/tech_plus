# Lecture 12 plan: The Web and Your Browser

Outline entry: `web-and-browser` · teaches Tech+ **3.4**, configure and use web
browser features (private browsing; browser add-ons/extensions: add, remove,
enable/disable; caching/clearing cache; pop-up blockers; compatible browser for
application(s); profile synchronization; organizing features: bookmarks; default
search engine; password management; accessibility; appearance), and **6.2** safe
browsing practices (certificates: valid, invalid) · reinforces 2.8 secure web browsing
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
   problem and the game give each student their own.
2. **What to do at a certificate warning** (stop, read which fault it names, decide):
   three common faults worked (expired, wrong name, unknown issuer); practice comes in
   the reading's checks, the problem set, and the companion lab.

Two threads add depth: **every convenience is something the browser keeps** (cache,
history, passwords, a synced profile: each is a setting with a cost and a way to clear
it), and **the browser runs other people's code** (pages and extensions), which leads
into the ethics slide on tracking.

Most of 3.4 is "given a scenario, configure", so students do it in their own browser:
slide 28 is a checklist they work through on their own device. Browser screens are not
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
| 21 | A password manager remembers so that you do not reuse | Password management: the browser offers to save each sign-in and fills it only on the site it was saved for, which is one more check on the name in the address bar. It can suggest a long random password. Protect it: lock the device and the browser profile. Lecture 22 has the full story on passwords | - |
| 22 | Synchronization and bookmarks follow you between devices | Bookmarks save an address under a name, in folders or on a bar. Profile synchronization: sign in to the browser, and bookmarks, saved passwords, history, extensions, and settings copy to your other devices. The cost: on a shared or public computer, never sign in to the browser itself, or sign out and remove the profile after | - |
| 23 | **Part 3: What the Browser Runs and Shows** | Section slide | - |
| 24 | Extensions add features, and get permissions | Browser add-ons/extensions: small programs inside the browser (ad blockers, password managers, translators). Four moves: add (from the browser's own store, after reading what it may access), enable/disable (switch it off without removing it, the troubleshooting move), and remove. An extension allowed to "read and change all your data on all websites" sees everything you do there | T the four moves |
| 25 | A pop-up blocker stops windows you did not ask for | Pop-up blockers are on by default. Some sites need a pop-up for a real job (a sign-in window, a payment page, a printable form). The browser shows a small notice that it blocked one; allow pop-ups for that one site, not for every site | D2 `--state popup-blocked` |
| 26 | Choose your default search engine, and the browser the application supports | Default search engine: what the address bar uses when you type words and not an address; it is a setting, and software you install sometimes changes it. Compatible browser for an application: some web applications (school systems, older business tools) list the browsers and versions they support. If a page misbehaves, read that list and keep a second browser installed | - |
| 27 | Accessibility and appearance fit the browser to the person | Accessibility: zoom, a minimum text size, reader view, read aloud, captions, keyboard navigation, high contrast. Appearance: light or dark theme, the toolbar, the start page, the bookmarks bar. Zoom is kept per site, so one site can look "too big" while the rest look right | - |
| 28 | Try it in your own browser | A checklist on the student's own device: open a private window; find where to clear the cache; list your extensions and disable one; find the pop-up setting; name your default search engine; set zoom to 125% and back; switch to dark and back; find the password manager; add a bookmark to a folder; find whether you are signed in to synchronize. Write where you found each one | - |
| 29 | If it's free, are you the product? *(ethics)* | Most browsers, search engines, and sites cost nothing because advertising pays. Tracking: a site and its partners record what you view so that ads can follow you; cookies are one tool. Some free extensions have sold their users' browsing history (cases from the research file). Questions to weigh: what do you get, what do you give, and were you told? | G2 optional metaphor: a shop where the price tag is a mirror |
| 30 | Troubleshooting ticket | "The school site looks wrong since this morning." Which step first, and what is the obvious theory? (identify: what changed, and does it look wrong in another browser or a private window? The obvious theories: a stale cache, an extension, the pop-up blocker, a browser the site does not support) | - |
| 31 | Play: Whose Site Is It? | `::: {.game kind="urls"}`. A message and a link each round: real, or a lookalike? Then name the owner. Help Desk (Lecture 6) gains this lecture's ticket | game |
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

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 3.4 private browsing | 20, 28, 30 |
| 3.4 browser add-ons/extensions: add | 24 |
| 3.4 browser add-ons/extensions: remove | 24 |
| 3.4 browser add-ons/extensions: enable/disable | 24, 28, 30 |
| 3.4 caching/clearing cache | 19, 28, 30 |
| 3.4 pop-up blockers | 25, 28, 30 |
| 3.4 compatible browser for application(s) | 26, 30 |
| 3.4 profile synchronization | 22, 28 |
| 3.4 organizing features: bookmarks | 22, 28 |
| 3.4 default search engine | 26, 28 |
| 3.4 password management | 21, 28 |
| 3.4 accessibility | 27, 28 |
| 3.4 appearance | 27, 28 |
| 6.2 safe browsing practices, certificates: valid | 12–14 |
| 6.2 safe browsing practices, certificates: invalid | 14, 15 |
| Reinforces 2.8 secure web browsing (7, 12, 13), 3.3 web-browsing software (7), 1.4 (30, 31) | |

Acronyms by slide: URL 8. (HTTP, HTTPS, DNS, and IP are Lecture 10's and are used, not
defined again.)

Same-concept notes from `curriculum/relations.yml`: web browsers were introduced in
Lecture 9 (3.3) and are built on here; password managers are first taught here (3.4)
and Lecture 22 (6.3) builds on this slide; secure web browsing (2.8) was taught in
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
  holds the list of invented site names for the slides, practice, and game, each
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
slide 9's rule is always right.

**Game `urls`, "Whose Site Is It?"** (slide 31; `theme/games/urls.js`, `urls.css`,
`tests/game-urls.test.js`). Generated per play from the game code: ten rounds. Each
round shows a short message that says who it claims to be from ("Riverbank: your
statement is ready") and one link, displayed as text and never clickable. The student
answers "real" or "lookalike", then picks the owner from four names.
- **One correct answer, computed.** The owner is the last two parts of the host; the
  link is real only if that owner equals the sender's own site, letter for letter.
- **Tricks, each a real mistake named in the feedback:** the brand as a label to the
  left of another owner; the brand in the path; a hyphen added to the brand; one
  letter swapped for a lookalike (`rn` for `m`, `0` for `o`, `1` for `l`); the right
  name with a different ending.
- **No shortcut works.** Half of the links are real, and many real ones are long, with
  several labels and a long path, while some lookalikes are short and tidy. "The brand
  appears somewhere", "it has https", and "long means fake" are each right about half
  the time; the tests play each shortcut through thousands of games. Every link in the
  game uses `https`, so the padlock decides nothing, which is slide 13's point.
- **Options look alike:** the four owner names have the same form and similar length.
- **Guessing costs** a life (three lives). Feedback comes after the student commits and
  shows the host with its last two parts bracketed, as D1 does.
- A completion code is given for ten rounds with at least one life left.

**Activity, slide 28** (not a widget). The checklist is done in the student's own
browser, so each student's answers ("where I found it") are their own. In the reading
it is a table to fill in. It needs no code.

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
both are common wrong beliefs. Scenes with Ada: Ada receives a message with a link that
has her bank's name in it and reads the host from the right, before a paired
"whose site is it?" question; Ada helps a classmate whose course page looks broken and
tries a private window, then the extensions list, before a paired "what do you try
next?" question.

## Open questions

1. **The padlock is disappearing.** At least one major browser has replaced the padlock
   with another mark, and the driving question names the padlock. Recommended: keep the
   question (students and the exam still say "padlock"), have slide 13 say that some
   browsers now show a different mark and why, once the research confirms it, and draw
   D2 as a plain address bar that belongs to no one browser.
2. **Names in examples and in the game.** Generated lookalike addresses could, by
   chance, be real sites. Recommended: invented brand names under the endings reserved
   for examples (`.example`, `.test`), kept in one vetted list in
   `url-structure.yml`, with links shown as text only. The cost is that the endings
   look less like real ones; a `.more` block shows the same rule on two well-known real
   addresses.
3. **Two-part endings.** Slide 9's "last two parts" rule is wrong for addresses such as
   `.co.uk`. Recommended: teach the two-part rule on the slides, say in one line that
   some countries' endings have two parts, explain it in a `.more` block, and generate
   only single-part endings in the practice and the game.
4. **Cookies.** They are not in objective 3.4, but clearing the cache, private
   browsing, and tracking cannot be explained without them. Recommended: one sentence
   on slide 19, used again on slides 20 and 29, and a glossary entry; no slide of their
   own.
5. **Deck title.** Recommended: "What the Padlock Promises", with the outline title
   kept in the outline.
