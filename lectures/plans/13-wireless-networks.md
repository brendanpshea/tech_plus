# Lecture 13 plan: Building a Small Wireless Network

Outline entry: `wireless-networks` · teaches Tech+ **2.9**, the basic capabilities of a
small wireless network (802.11n/ac/ax: speed considerations, interference and attenuation
factors; older vs. newer standards; band options: 2.4GHz, 5GHz, 6GHz); **2.5** wireless
networking interfaces (Bluetooth, NFC, 802.11X); **6.5**, security settings for a small
wireless network (changing the SSID, changing the default password, encrypted vs.
unencrypted: open, pre-shared key, WPA, WPA2, WPA3); and **2.4** installation types:
IP-based peripherals and web-based configuration steps · reinforces 2.8 networking
devices and the IP address, 2.5 Bluetooth as a peripheral interface (Lecture 5), 1.3
throughput, and 1.4 · previews 6.4 plain text vs. cipher text · acronyms WLAN, WPAN, NFC,
SSID, WEP, WPA, WPA2, WPA3 · history: Hedy Lamarr, film star and co-inventor of frequency
hopping (1942), and how much credit she deserves for Wi-Fi · ethics: is it OK to use a
neighbor's open Wi-Fi? · career: computer network support specialists (O*NET).
Encryption itself (how cipher text is made, and its other uses) waits for Lecture 24;
this lecture only shows what a neighbor can and cannot read.

This is a scenario lecture. The owner (from the cast) has rented a small office: a front
room, a back room, six people, one printer, and a new wireless router still in its box.
Every part of the lecture is a step in setting it up.

The driving question, "You're setting up Wi-Fi for a small office. Which settings matter,
and why?", is posed on slide 5 and answered by the summary on slide 32. The lecture's
spine: **four decisions: where to put it, which standard and band, how to lock it, and
how to add devices.** Part 1 covers the first two (radio), Part 2 the third (security),
Part 3 the fourth (web-based configuration and an IP-based printer).

Two procedures get the method → worked example → practice treatment:
1. **Choosing a band for a device** (what the device and the access point both support;
   how far and through what; what else is on the band): the back-room laptop worked;
   practice in the `wifi` game, where every student has their own rooms.
2. **Securing a new router** (sign in at its address, change the default password,
   change the SSID, choose the security mode, set the passphrase): worked on the slides,
   then done by each student in the `router` lab.

Two threads add depth without new procedures: **Wi-Fi is radio, and radio is shared**
(anyone in range receives the signal, which is why both interference and encryption
matter), and **the router's own address is just an IP address** (Lecture 10), which is
what makes web-based configuration and IP-based printers make sense.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated pixel art, **T** a Markdown table on the slide. A dash means
text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Building a Small Wireless Network** | Title slide | G1 small office with a router on a shelf |
| 2 | Bell ringer | "Where is the Wi-Fi worst in your home or school? What do you think is in the way?" | - |
| 3 | Where we left off | Recap of Lecture 12: the browser's settings decide what it remembers, what it runs, and whom it trusts. Quick check: what two things does the padlock promise? What does it not promise? (the connection is encrypted and the certificate matches the name in the address bar; not that the site is honest) | - |
| 4 | Learning outcomes | Compare 802.11n, ac, and ax, and the 2.4, 5, and 6 GHz bands (2.9); explain what slows or weakens a wireless signal (2.9); compare Wi-Fi, Bluetooth, and NFC (2.5); configure a small wireless network's security settings (6.5); set up an IP-based peripheral through a web page (2.4); apply the troubleshooting method to a wireless problem (1.4) | - |
| 5 | Think about it | The owner's new router works the moment it is plugged in. List every setting you would change before the staff arrive. Keep the list; answered on slide 32 | E prop `router` |
| 6 | The job: Wi-Fi for a six-person office | The scenario: two rooms, a wall between them, six laptops, phones, one printer, a microwave in the back room. Four decisions: where, which standard and band, how to lock it, how to add devices | D1 `office_plan.py` |
| 7 | **Part 1: Radio** | Section slide | - |
| 8 | A wireless router is three boxes, and one of them is an access point | Recap of Lecture 11: router, switch, access point in one case. The access point turns the wired network into radio. A network joined by Wi-Fi is a wireless local area network (WLAN) | E prop `router` |
| 9 | Wi-Fi is the 802.11 family of standards | 802.11 is the standard's number at the IEEE; "Wi-Fi" is the trade name. CompTIA writes the family as 802.11X. Each generation has a letter and, since 2018, a number: 802.11n is Wi-Fi 4, 802.11ac is Wi-Fi 5, 802.11ax is Wi-Fi 6 (and 6E) (dates and names to be confirmed in the research file) | T |
| 10 | Newer standards are faster, and old devices still connect | Table: standard · Wi-Fi name · bands · top speed on paper (research file). A device and an access point use the newest standard both support. A real connection is slower than the number on the box: the speed is shared by every device, and it falls with distance (Lecture 3's Mbps) | T |
| 11 | Three bands: farther, or faster | 2.4 GHz: reaches farthest, passes walls best, slowest, most crowded. 5 GHz: faster, shorter reach. 6 GHz: fastest and least crowded, shortest reach, and only for Wi-Fi 6E and newer devices. Which standard uses which band (research file) | D2 `wifi_bands.py` |
| 12 | Walls weaken the signal; other radios talk over it | Attenuation: the signal gets weaker with distance and through walls, floors, metal, and water. Interference: other signals on the same band, such as neighbors' networks, microwave ovens, and Bluetooth on 2.4 GHz (list to be confirmed in the research file) | D3 `office_plan.py --signal` |
| 13 | Put the access point where the devices are | High, central, in the open; not in a cabinet, not beside the microwave, not at one end of the building. For a far room: move it, or add a second access point | D1 with placements marked |
| 14 | How to choose a band for a device | 1. List the bands the device and the access point both support. 2. Far away or behind walls? Prefer 2.4 GHz. 3. Close, and needs speed? Prefer 5 GHz, or 6 GHz if both support it. 4. Trouble on 2.4 GHz? Look for other radios nearby | - |
| 15 | Worked example: the back-room laptop | `.steps` table through the four steps: a Wi-Fi 5 laptop, one wall, 12 m from the router; 6 GHz is out (step 1); try 5 GHz; if the signal is weak, 2.4 GHz, but the microwave is in that room, so the better fix is to move the access point | T `.steps` |
| 16 | Bluetooth and NFC are the short-range relatives | Wi-Fi joins a building (WLAN). Bluetooth joins the devices around one person, about 10 m: a wireless personal area network (WPAN); Lecture 5 used it for peripherals. Near-field communication (NFC) works at a few centimeters: tap to pay, badges, tap to pair. Table: reach · speed · typical use (figures from the research file) | T · D4 `sprite_row.py`: headset, smartwatch, smartphone |
| 17 | A film star helped invent frequency hopping *(history)* | Hedy Lamarr and the composer George Antheil patented a "secret communication system" in 1942: a radio signal that hops between frequencies so it is hard to jam. The Navy did not use it then. Bluetooth hops between frequencies; most Wi-Fi does not work this way. So "she invented Wi-Fi" claims too much, and "she had nothing to do with it" claims too little (all details to be confirmed in the research file) | P37 the 1942 patent drawing |
| 18 | Discuss | "Lamarr got little credit for decades. Think of an idea that many people built on. Who should get the credit: the first person with the idea, or the people who made it work?" | - |
| 19 | **Part 2: Locking It** | Section slide | - |
| 20 | Radio goes through walls, so anyone nearby can listen | On an open (unencrypted) network, what you send travels as plain text: a nearby radio can read it. On an encrypted network it travels as cipher text, which is unreadable without the key. (Lecture 24 explains how.) Sites that use HTTPS (Lecture 12) are protected a second time | D5 `wifi_listener.py` |
| 21 | The router's settings are a web page at its own address | Web-based configuration: connect to the router, type its IP address (Lecture 10) in a browser, and sign in. The address and the default user name and password are printed on a sticker on the router | D6 `router_sticker.py` |
| 22 | Change the default password first | The default sign-in is the same on every router of that model, and lists of them are public. Whoever signs in controls the network. This password protects the settings page; it is not the Wi-Fi password | - |
| 23 | Change the SSID to a name that gives nothing away | The service set identifier (SSID) is the network's name, the one in the list on your phone. The default often names the maker or model. Choose a name that does not say the model, the address, or the owner | - |
| 24 | Choose the newest security mode every device supports | Table, oldest to newest: open (no encryption); WEP (broken, never use); WPA (outdated); WPA2 (acceptable); WPA3 (best). Home and small-office modes use a pre-shared key: one passphrase that everyone types. Long passphrases resist guessing. CompTIA prints WPA as "Wireless Protected Access"; the name is Wi-Fi Protected Access (dates and status from the research file) | T |
| 25 | How to secure a new router | 1. Connect, and open its address in a browser. 2. Sign in with the sticker's defaults, and change that password. 3. Change the SSID. 4. Choose WPA3, or WPA2/WPA3 mixed if an older device needs it. 5. Set a long passphrase. 6. Save, then reconnect with the new name and passphrase | - |
| 26 | Try it: set up the office router | `::: {.lab kind="router"}`: the mock settings page. Each student signs in from the sticker and makes the five changes; a panel shows what a stranger in the car park can do before and after | lab |
| 27 | Is it OK to use a neighbor's open Wi-Fi? *(ethics)* | An open network can be joined without a password. Does "no lock" mean "come in"? Arguments each way: no harm done and the owner could lock it; it uses what someone else pays for, the owner may not know it is open, and the owner can be blamed for what you do. Laws differ by place (only what the research file supports) | - |
| 28 | Discuss | "Your neighbor's Wi-Fi has no password. Is using it more like reading by the light from their window, or like plugging into their outdoor socket? What would change your answer?" | - |
| 29 | **Part 3: Adding Devices** | Section slide | - |
| 30 | A network printer has its own IP address and its own settings page | An IP-based peripheral joins the network, not one computer; every computer on the network can use it. Setup: join it to the Wi-Fi (its panel, or a button), find its IP address (its panel, a printed network page, or the router's device list), then add it on each computer by that address. Its settings are a web page too. Lecture 6's other steps still apply | D7 `office_plan.py --printer` |
| 31 | Worked example: adding the office printer | `.steps` table: join the printer to the office SSID; read its address from the router's device list; open that address in a browser and change the printer's own default password; add the printer on one laptop; print a test page | T `.steps` |
| 32 | The four decisions, answered | Summary table: decision · what we chose · why. Where: central, high, away from the microwave. Standard and band: Wi-Fi 6 router; 5 GHz near, 2.4 GHz far. Lock: new admin password, new SSID, WPA3 with a long passphrase. Devices: the printer by IP address. Answers slide 5 | T |
| 33 | Troubleshooting ticket | "The new printer won't print over Wi-Fi. It printed from my laptop this morning." Which step first, and what is the obvious theory? (identify: what changed, and is it one laptop or all of them; then question the obvious: is the printer on, and is it on the same network as the laptop) | - |
| 34 | Play: Signal Check | `::: {.game kind="wifi"}` | game |
| 35 | Career spotlight: computer network support specialists | O*NET: what they do, education, pay and outlook, with scope noted (research file). "Why here": they do today's four decisions for a living | G2 network support specialist |
| 36 | Exit ticket | One setting you will check on your own network; one thing still muddy | - |
| 37 | Coming up next | Lecture 14: Network Storage, Virtualization, and the Cloud. "When you save to the cloud, whose computer is your file actually on?" | E prop `server-rack` |
| 38 | **Review** | Section slide | - |
| 39–41 | Glossary | WLAN, access point, 802.11, Wi-Fi 4/5/6, band, attenuation, interference · WPAN, Bluetooth, NFC · SSID, default password, open network, pre-shared key, passphrase, WEP, WPA, WPA2, WPA3, plain text, cipher text · web-based configuration, IP-based peripheral | - |
| 42 | References | | - |
| 43 | Image credits | | - |

43 slides as numbered; 40 once the three multiple-choice checks below are placed as
`{.check .reading-only}` (they are not in the table) and the glossary is held to two
slides. If it still runs long, slides 9 and 10 merge.

Reading-only checks (`{.check .reading-only}`): after slide 13, "A Wi-Fi 5 laptop sits
beside a Wi-Fi 6E router. Which bands can it use?" (2.4 and 5 GHz); after slide 24,
"Which is which: the password on the sticker, and the passphrase for the Wi-Fi?"; after
slide 30, "Why can three laptops use one network printer, but only one could use the USB
printer?"

Reading-version `.more` blocks: channels, and why neighbors' networks slow each other;
what "dual-band" and "tri-band" mean on a router's box; why the speed on the box is never
the speed you get; mesh systems and extenders for a far room; guest networks, and why the
printer must not be on one; hiding the SSID, and why it adds little (only if the research
supports it); why WEP failed, in one paragraph; WPA2/WPA3 mixed mode; Wi-Fi 7 (802.11be),
by name only; the full Lamarr and Antheil story, and what later engineers said about it;
"Go further" (see the CyberLab section: none for this lecture).

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.9 802.11n/ac/ax: speed considerations | 9, 10, 15 |
| 2.9 802.11n/ac/ax: interference and attenuation factors | 12, 13, 15, 34 |
| 2.9 older vs. newer standards | 9, 10, 11 |
| 2.9 band options: 2.4GHz | 11, 14, 15, 34 |
| 2.9 band options: 5GHz | 11, 14, 15, 34 |
| 2.9 band options: 6GHz | 11, 14, 15, 34 |
| 2.5 networking, wireless: Bluetooth | 16, 17 |
| 2.5 networking, wireless: near-field communication (NFC) | 16 |
| 2.5 networking, wireless: 802.11X | 8, 9 |
| 6.5 changing the service set identifier (SSID) | 23, 25, 26 |
| 6.5 changing the default password | 21, 22, 25, 26, 31 |
| 6.5 encrypted vs. unencrypted: open | 20, 24, 27 |
| 6.5 encrypted vs. unencrypted: pre-shared key | 24, 25, 26 |
| 6.5 Wireless Protected Access (WPA) | 24 |
| 6.5 Wireless Protected Access 2 (WPA2) | 24, 25 |
| 6.5 Wireless Protected Access 3 (WPA3) | 24, 25, 26 |
| 2.4 installation: IP-based peripherals | 30, 31, 33 |
| 2.4 installation: web-based configuration steps | 21, 25, 26, 30, 31 |
| Previews 6.4 plain text vs. cipher text | 20 |
| Reinforces 2.8 devices (access point, router), 2.8 IP address, 2.5 Bluetooth (peripheral), 1.3 throughput, 1.4 | 8, 21, 30 · 16 · 10 · 33 |

Acronyms by slide: WLAN 8 · WPAN 16 · NFC 16 · SSID 23 · WEP 24 · WPA 24 · WPA2 24 ·
WPA3 24. (IEEE, on slide 9, isn't on this lecture's list; it is named in words. WEP is
taught as Wired Equivalent Privacy and WPA as Wi-Fi Protected Access, per
`curriculum/acronyms.yml`, with CompTIA's printed form noted on slide 24.)

## Image work

**Existing (E):** props `router`, `printer`, `laptop`, `smartphone`, `headset`,
`smartwatch`, `server-rack`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | The office floor plan: front room, back room, the wall, six desks, the printer, the microwave, and the router's place. A `--place` option marks good and bad placements for slide 13 | new `office_plan.py` |
| D2 | Three bands as three rings around one access point: 2.4 GHz widest, 6 GHz smallest, each labeled with reach and speed in words, not numbers | new `wifi_bands.py` |
| D3 | The floor plan with the signal fading through the wall, and the microwave and a neighbor's network drawn as competing rings | `office_plan.py --signal` |
| D4 | Short-range devices: headset, smartwatch, smartphone | existing `sprite_row.py` |
| D5 | A laptop, an access point, and a listener outside the wall. Two versions: open (the listener reads the words) and encrypted (the listener sees scrambled characters) | new `wifi_listener.py` |
| D6 | A router's sticker, drawn: model, default SSID, default address, default user name and password. All values invented and marked as examples | new `router_sticker.py` |
| D7 | The floor plan with the printer joined to the network, its IP address shown, and three laptops printing to it | `office_plan.py --printer` |

The router's settings page is not drawn as an image: the `router` lab is the picture.
No screenshots of any real router's page.

**Photos (P):** **P37**, a page of drawings from U.S. patent 2,292,387 (public domain;
confirm the source file and number). No photo of Lamarr unless a public-domain one is
found and its license recorded. Optional: a real router's sticker, if one is found with
a free license and no real password visible; D6 covers it otherwise.

**Generated (G):** **G1**, a small office with a wireless router on a shelf, literal,
no people needed, no text. **G2**, a network support specialist at a wiring cabinet with
a laptop, literal, no text.

**Data (research files):**
- `curriculum/data/wifi-standards.yml`: 802.11n, ac, ax: IEEE names, Wi-Fi Alliance
  generation names and when the numbering began, bands each uses, the top rate each
  claims, what 6E added, and one source on why real speeds are lower.
- `curriculum/data/wifi-bands.yml`: 2.4, 5, and 6 GHz compared (reach, speed,
  crowding) from a maker's or regulator's page; common sources of interference;
  materials that weaken a signal; placement advice from at least two makers.
- `curriculum/data/short-range-wireless.yml`: Bluetooth's typical reach and its use of
  frequency hopping (Bluetooth SIG); NFC's reach and uses (NFC Forum).
- `curriculum/data/wifi-security.yml`: WEP, WPA, WPA2, WPA3: years, status, and the
  Wi-Fi Alliance's current requirement; pre-shared key and passphrase length; default
  passwords (a government or agency advisory, such as CISA or NCSC); SSID advice.
- `curriculum/data/network-printer-setup.yml`: a printer maker's steps for joining
  Wi-Fi, finding the IP address, and the printer's own web page and password; Microsoft's
  and Apple's steps for adding a printer by IP address.
- `curriculum/data/hedy-lamarr.yml`: the patent number, date, and co-inventor; what the
  Navy did with it; which later technologies use frequency hopping; what historians and
  engineers say about the link to Wi-Fi; the later award, if confirmed.
- `curriculum/data/open-wifi-ethics.yml`: one or two sources on the law of using an
  unsecured network (kept general), and on an owner's risk.
- `curriculum/data/onet-network-support-specialists.yml`: tasks, education, pay, and
  outlook, with the date accessed.

## Interactive pieces

**Lab `router`** (slide 26): `theme/labs/router.js`, `router.css`,
`tests/lab-router.test.js`. A mock settings page inside the slide, in the course's own
style, for a made-up router. It is not a copy of any maker's page.
- *What the student does:* reads the address and default sign-in from the sticker (D6's
  values), signs in, and then changes the admin password, the SSID, the security mode,
  and the passphrase. Then opens the device list, finds the printer's IP address, opens
  the printer's page, and changes its default password.
- *Feedback:* a side panel, "What a stranger in the car park can do", recomputed after
  every save: join the network; read what is sent; sign in to the router; learn the
  router's model from its name. Each line turns off only when the setting that causes it
  is fixed. Choosing WEP or WPA saves, and the panel says why it is still weak.
- *Rules for input:* the passphrase rule is the slide's (long); the lab states its own
  minimum (the standard's, from the research file). The lab never asks for, and never
  accepts a hint to use, a student's real password; it says so.
- *Logic as plain functions* (`exposure(settings)`, `validate(field, value)`), tested.
  A lab is for exploring, so there is no score and no code.

**Game `wifi`, "Signal Check"** (slide 34): `theme/games/wifi.js`, `wifi.css`,
`tests/game-wifi.test.js`.
- *Generated per play:* six rounds from the game code. Each round draws a small floor
  plan (two to four rooms, walls, one or two access-point places), an access point with
  a standard, a device with a standard, and sometimes a microwave or a neighbor's
  network. Two round types: choose the band for this device, or choose which of two
  places for the access point serves all the devices.
- *How the answer is computed:* a simple model stated on the slides, not real radio
  physics: each band has a reach in "steps", each wall costs steps, more for higher
  bands; a band both ends do not support is out; a band with a named interferer in the
  room loses to a clean band that still reaches. The best answer is the fastest band
  that reaches. The model's numbers are the course's own and the game says so, as the
  UPS lab does for its wattages.
- *Rule 1:* every round is generated so that the best band beats the next by a clear
  margin (no ties at the edge of reach); the tests check thousands of rounds for a
  single best answer.
- *Rule 2:* the shortcuts "always pick the highest band", "always pick 2.4", and "pick
  the newest standard's band" are each recorded as `traps` and must be right in about
  half the rounds. A wrong choice costs a star. The explanation (which step of slide 14
  decided it) appears after the student commits.
- *Mastery:* finish six rounds with at least five stars.

**Practice:** none with numbers. This lecture's procedures are choices, not sums; the
`wifi` game gives every student their own instance of procedure 1, and the `router` lab
their own run of procedure 2. (See open question 3.)

**Help Desk ticket** (added to `theme/games/helpdesk-tickets.js`; slide 33 is its
`{.ticket}` slide):
- *Opening:* "The new printer won't print over Wi-Fi."
- *Setup:* a wireless printer on a shelf in the back room, its power light on; the
  office router in the front room; the user's laptop.
- *Causes, grouped by story:*
  - "We changed the Wi-Fi settings yesterday" (slide 25): (a) the printer still has the
    old passphrase and is not joined; (b) the printer joined, but the laptop is on the
    guest network. (The guest network is named in the lab's device list and in a `.more`
    block; it must be on a slide before this cause is used.)
  - "We moved the printer to the back room" (slides 12, 13): (c) the printer is too far
    away, behind the wall, and has dropped off the network; (d) it is beside the
    microwave and drops off when the microwave runs.
  - "It was fine until this morning" (slides 30, 31): (e) the printer's IP address has
    changed and the laptop still has the old one; (f) the printer is out of paper
    (Lecture 6's obvious check).
- *Asks:* what changed lately; does anyone else's laptop print; does it fail every time
  or only sometimes.
- *Checks:* the printer's panel (joined or not, and to which SSID); the router's device
  list (is the printer there, and at what address); the laptop's Wi-Fi name; the
  printer's address as saved on the laptop; the printer's paper tray; the signal bars on
  the printer's panel.
- Each cause has one confirming check; (e) is the slow one to find. To pass
  `node tools/check_tickets.js` and the blind reading before it goes in.

## CyberLab companion (optional, outside the lecture)

None. CyberLab's machines are joined by a virtual Ethernet switch and have no Wi-Fi
radio, so nothing in this lecture can be done there. The `router` lab widget does the
hands-on job inside the lecture.

## Problem set

These slides supply the first half of set 7, `techplus_07_wireless_and_cloud.json`:
25 questions plus two scenes with Ada. Lecture 14 supplies the second half.
Matching pairs standards with Wi-Fi names, and bands with their trade-offs; ordering
puts the steps of securing a router in order, and the security modes from weakest to
strongest; multiple choice covers "which band for this device?" scenarios, interference
vs. attenuation, Bluetooth vs. NFC vs. Wi-Fi, the default password vs. the Wi-Fi
passphrase, open vs. encrypted, and adding a printer by IP address; cloze covers SSID,
WLAN, WPAN, and pre-shared key.
Scenes: (1) Ada unboxes a router for a small shop and reads its sticker, before a
paired question on what to change first; (2) Ada walks a laptop from the front room to
the back room and watches the signal fall, before a "which band?" question.

## Open questions

1. **How much radio detail?** Channels and channel width explain most real slowdowns
   but are not in 2.9. Recommended: bands, attenuation, and interference on the slides;
   channels only in a `.more` block.
2. **Speed figures on slide 10.** The "on paper" rates are large and misleading.
   Recommended: show them once, in one table, next to the sentence that real speeds are
   lower, and never ask a question that turns on them.
3. **No numeric practice problem.** Every earlier lecture with a method has one.
   Recommended: accept it here; a made-up "signal budget" sum would teach the game's
   model as if it were physics.
4. **Guest network.** It is not a Tech+ item, but the ticket's cause (b) and good
   practice both want it. Recommended: one line on slide 30 ("the printer and the laptops
   must be on the same network; a guest network is a separate one"), and keep cause (b).
5. **The ethics slide and the law.** Laws on using open Wi-Fi differ and change.
   Recommended: keep the slide to the arguments, and state no law unless the research
   file has a current primary source.
