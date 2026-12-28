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
Encryption itself (how cipher text is made, and its other uses) waits for Lecture 25;
this lecture only shows what a neighbor can and cannot read.

This is a scenario lecture. The owner (from the cast) has rented a small office: a front
room, a back room, six people, one printer, and a new wireless router still in its box.
Every part of the lecture is a step in setting it up, and the game at the end hands each
student an office of their own to set up and run for a week.

The driving question, "You're setting up Wi-Fi for a small office. Which settings matter,
and why?", is posed on slide 5 and answered by the summary on slide 30. The lecture's
spine: **four decisions: where to put it, which standard and band, how to lock it, and
how to add devices.** Part 1 covers the first two (radio), Part 2 the third (security),
Part 3 the fourth (web-based configuration and an IP-based printer).

Two procedures get the method → worked example → practice treatment:
1. **Choosing a band for a device** (what the device and the access point both support;
   how far and through what; what else is on the band): the back-room laptop worked.
2. **Securing a new router** (sign in at its address, change the default password,
   change the SSID, choose the security mode, set the passphrase): worked on the slides.

Both are practiced in one place: the game "Open the Office's Wi-Fi" (slide 32), where
every student places an access point on their own floor plan, works through a mock
router settings page, adds the printer, and then watches a week of events test the
choices. It replaces the two small pieces of the first draft (a `router` lab widget and
a six-round `wifi` game), which could each be finished in a minute or two by applying
one rule (`docs/games.md`, "A game takes 5 to 15 minutes and leaves room to explore").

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
| 5 | Think about it | The owner's new router works the moment it is plugged in. List every setting you would change before the staff arrive. Keep the list; answered on slide 30 | E prop `router` |
| 6 | The job: Wi-Fi for a six-person office | The scenario: two rooms, a wall between them, six laptops, phones, one printer, a microwave in the back room. Four decisions: where, which standard and band, how to lock it, how to add devices | D1 `office_plan.py` |
| 7 | **Part 1: Radio** | Section slide | - |
| 8 | A wireless router is three boxes, and one of them is an access point | Recap of Lecture 11: router, switch, access point in one case. The access point turns the wired network into radio. A network joined by Wi-Fi is a wireless local area network (WLAN) | E prop `router` |
| 9 | Wi-Fi is the 802.11 family, and each generation is faster | 802.11 is the standard's number at the IEEE; "Wi-Fi" is the trade name. CompTIA writes the family as 802.11X. Table: standard · Wi-Fi name · bands · top speed on paper: 802.11n is Wi-Fi 4, 802.11ac is Wi-Fi 5, 802.11ax is Wi-Fi 6 (and 6E). Older vs. newer: a device and an access point use the newest standard both support, so old devices still connect. A real connection is slower than the number on the box: the speed is shared by every device, and it falls with distance (Lecture 3's Mbps) (names, dates, and rates to be confirmed in the research file) | T |
| 10 | Three bands: farther, or faster | 2.4 GHz: reaches farthest, passes walls best, slowest, most crowded. 5 GHz: faster, shorter reach. 6 GHz: fastest and least crowded, shortest reach, and only for Wi-Fi 6E and newer devices using WPA3 (slide 23). Which standard uses which band (research file) | D2 `wifi_bands.py` |
| 11 | Walls weaken the signal; other radios talk over it | Attenuation: the signal gets weaker with distance and through walls, floors, metal, and water. Interference: other signals on the same band, such as neighbors' networks, microwave ovens, and Bluetooth on 2.4 GHz (list to be confirmed in the research file) | D3 `office_plan.py --signal` |
| 12 | Put the access point where the devices are | High, central, in the open; not in a cabinet, not beside the microwave, not at one end of the building. For a far room: move it, or add a second access point, which costs money | D1 with placements marked |
| 13 | How to choose a band for a device | 1. List the bands the device and the access point both support. 2. Far away or behind walls? Prefer 2.4 GHz. 3. Close, and needs speed? Prefer 5 GHz, or 6 GHz if both support it. 4. Trouble on 2.4 GHz? Look for other radios nearby. (A device does this by itself: it joins the fastest band that reaches it. Your part is where the access point goes and which bands are on) | - |
| 14 | Worked example: the back-room laptop | `.steps` table through the four steps: a Wi-Fi 5 laptop, one wall, 12 m from the router; 6 GHz is out (step 1); try 5 GHz; if the signal is weak, 2.4 GHz, but the microwave is in that room, so the better fix is to move the access point | T `.steps` |
| 15 | Bluetooth and NFC are the short-range relatives | Wi-Fi joins a building (WLAN). Bluetooth joins the devices around one person, about 10 m: a wireless personal area network (WPAN); Lecture 5 used it for peripherals. Near-field communication (NFC) works at a few centimeters: tap to pay, badges, tap to pair. Table: reach · speed · typical use (figures from the research file) | T · D4 `sprite_row.py`: headset, smartwatch, smartphone |
| 16 | A film star helped invent frequency hopping *(history)* | Hedy Lamarr and the composer George Antheil patented a "secret communication system" in 1942: a radio signal that hops between frequencies so it is hard to jam. The Navy did not use it then. Bluetooth hops between frequencies; most Wi-Fi does not work this way. So "she invented Wi-Fi" claims too much, and "she had nothing to do with it" claims too little (all details to be confirmed in the research file) | P37 the 1942 patent drawing |
| 17 | Discuss | "Lamarr got little credit for decades. Think of an idea that many people built on. Who should get the credit: the first person with the idea, or the people who made it work?" | - |
| 18 | **Part 2: Locking It** | Section slide | - |
| 19 | Radio goes through walls, so anyone nearby can listen | On an open (unencrypted) network, what you send travels as plain text: a nearby radio can read it. On an encrypted network it travels as cipher text, which is unreadable without the key. (Lecture 25 explains how.) Sites that use HTTPS (Lecture 12) are protected a second time | D5 `wifi_listener.py` |
| 20 | The router's settings are a web page at its own address | Web-based configuration: connect to the router, type its IP address (Lecture 10) in a browser, and sign in. The address and the default user name and password are printed on a sticker on the router | D6 `router_sticker.py` |
| 21 | Change the default password first | The default sign-in is the same on every router of that model, and lists of them are public. Whoever signs in controls the network. This password protects the settings page; it is not the Wi-Fi password | - |
| 22 | Change the SSID to a name that gives nothing away | The service set identifier (SSID) is the network's name, the one in the list on your phone. The default often names the maker or model. Choose a name that does not say the model, the address, or the owner, and that the staff will know as theirs: a nearby network can have a name that looks almost the same, and it is someone else's | - |
| 23 | Choose the newest security mode every device supports | Table, oldest to newest: open (no encryption); WEP (broken, never use); WPA (outdated); WPA2 (acceptable); WPA3 (best). WPA is outdated because attacks on it are known, so don't trust it with anything private. The 6 GHz band takes only WPA3 (confirm the exact rule, with its passwordless exception, in the research file): in mixed mode the router uses WPA3 there and allows WPA2 on its other bands. Home and small-office modes use a pre-shared key: one passphrase that everyone types. Long passphrases resist guessing. Everyone who was ever told the passphrase still knows it, so change it when one of them should no longer have it. An old device that knows only an outdated mode is a choice: lower the mode for everyone, or keep that device off the Wi-Fi (a cable, Lecture 11, or a newer adapter). CompTIA prints WPA as "Wireless Protected Access"; the name is Wi-Fi Protected Access (dates and status from the research file) | T |
| 24 | How to secure a new router | 1. Connect, and open its address in a browser. 2. Sign in with the sticker's defaults, and change that password. 3. Change the SSID. 4. Choose WPA3, or WPA2/WPA3 mixed if an older device needs it. 5. Set a long passphrase. 6. Save, then reconnect with the new name and passphrase. For visitors: many routers offer a guest network, a second SSID with its own passphrase that reaches the internet but not the office's own devices | - |
| 25 | Is it OK to use a neighbor's open Wi-Fi? *(ethics)* | An open network can be joined without a password. Does "no lock" mean "come in"? Arguments each way: no harm done and the owner could lock it; it uses what someone else pays for, the owner may not know it is open, and the owner can be blamed for what you do. Laws differ by place (only what the research file supports) | - |
| 26 | Discuss | "Your neighbor's Wi-Fi has no password. Is using it more like reading by the light from their window, or like plugging into their outdoor socket? What would change your answer?" | - |
| 27 | **Part 3: Adding Devices** | Section slide | - |
| 28 | A network printer has its own IP address and its own settings page | An IP-based peripheral joins the network, not one computer; every computer on the same network can use it (a laptop on the guest network cannot: that is a separate network). Setup: join it to the Wi-Fi (its panel, or a button), find its IP address (its panel, a printed network page, or the router's device list), then add it on each computer by that address. The router lends addresses (Lecture 10's DHCP), so the printer's can change; most routers can reserve one address for a device so it stays the same. Its settings are a web page too, with a default password of its own. Lecture 6's other steps still apply | D7 `office_plan.py --printer` |
| 29 | Worked example: adding the office printer | `.steps` table: join the printer to the office SSID; read its address from the router's device list and reserve it; open that address in a browser and change the printer's own default password; add the printer on one laptop; print a test page | T `.steps` |
| 30 | The four decisions, answered | Summary table: decision · what we chose · why. Where: central, high, away from the microwave. Standard and band: Wi-Fi 6 router; 5 GHz near, 2.4 GHz far. Lock: new admin password, new SSID, WPA3 with a long passphrase, a guest network for visitors. Devices: the printer by a reserved IP address. Answers slide 5 | T |
| 31 | Troubleshooting ticket | "The new printer won't print over Wi-Fi. It printed from my laptop this morning." Which step first, and what is the obvious theory? (identify: what changed, and is it one laptop or all of them; then question the obvious: is the printer on, and is it on the same network as the laptop) | - |
| 32 | Play: Open the Office's Wi-Fi | `::: {.game kind="openwifi"}`. In class: about 5 minutes to place the access point and start on the router's page; pairs may share a screen and one game code. Homework: finish the setup, run the week, revise, and hand in the completion code of the best run | game |
| 33 | Career spotlight: computer network support specialists | O*NET: what they do, education, pay and outlook, with scope noted (research file). "Why here": they do today's four decisions for a living | G2 network support specialist |
| 34 | Exit ticket | One setting you will check on your own network; one thing still muddy | - |
| 35 | Coming up next | Lecture 14: Network Storage, Virtualization, and the Cloud. "When you save to the cloud, whose computer is your file actually on?" | E prop `server-rack` |
| 36 | **Review** | Section slide | - |
| 37–38 | Glossary | WLAN, access point, 802.11, Wi-Fi 4/5/6, band, attenuation, interference · WPAN, Bluetooth, NFC · SSID, default password, open network, pre-shared key, passphrase, guest network, WEP, WPA, WPA2, WPA3, plain text, cipher text · web-based configuration, IP-based peripheral, reserved address | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides. The first draft had 43: the two slides on the 802.11 family are now one
(slide 9), the `router` lab's slide is gone (the game holds the settings page), and the
glossary is two slides.

Reading-only checks (`{.check .reading-only}`), not in the table: after slide 12, "A
Wi-Fi 5 laptop sits beside a Wi-Fi 6E router. Which bands can it use?" (2.4 and 5 GHz);
after slide 23, "Which is which: the password on the sticker, and the passphrase for the
Wi-Fi?"; after slide 28, "Why can three laptops use one network printer, but only one
could use the USB printer?"

Reading-version `.more` blocks: channels, and why neighbors' networks slow each other;
what "dual-band" and "tri-band" mean on a router's box; why the speed on the box is never
the speed you get; mesh systems and extenders for a far room; more on guest networks;
hiding the SSID, and why it adds little (only if the research supports it); why WEP
failed, in one paragraph; WPA2/WPA3 mixed mode; Wi-Fi 7 (802.11be), by name only; the
full Lamarr and Antheil story, and what later engineers said about it; "Go further" (see
the CyberLab section: none for this lecture).

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.9 802.11n/ac/ax: speed considerations | 9, 14, 32 |
| 2.9 802.11n/ac/ax: interference and attenuation factors | 11, 12, 14, 32 |
| 2.9 older vs. newer standards | 9, 10, 32 |
| 2.9 band options: 2.4GHz | 10, 13, 14, 32 |
| 2.9 band options: 5GHz | 10, 13, 14, 32 |
| 2.9 band options: 6GHz | 10, 13, 14, 32 |
| 2.5 networking, wireless: Bluetooth | 15, 16 |
| 2.5 networking, wireless: near-field communication (NFC) | 15 |
| 2.5 networking, wireless: 802.11X | 8, 9 |
| 6.5 changing the service set identifier (SSID) | 22, 24, 32 |
| 6.5 changing the default password | 20, 21, 24, 29, 32 |
| 6.5 encrypted vs. unencrypted: open | 19, 23, 25 |
| 6.5 encrypted vs. unencrypted: pre-shared key | 23, 24, 32 |
| 6.5 Wireless Protected Access (WPA) | 23 |
| 6.5 Wireless Protected Access 2 (WPA2) | 23, 24, 32 |
| 6.5 Wireless Protected Access 3 (WPA3) | 23, 24, 32 |
| 2.4 installation: IP-based peripherals | 28, 29, 31, 32 |
| 2.4 installation: web-based configuration steps | 20, 24, 28, 29, 32 |
| Previews 6.4 plain text vs. cipher text | 19 |
| Reinforces 2.8 devices (access point, router), 2.8 IP address, 2.5 Bluetooth (peripheral), 1.3 throughput, 1.4 | 8, 20, 28 · 15 · 9 · 31 |

Acronyms by slide: WLAN 8 · WPAN 15 · NFC 15 · SSID 22 · WEP 23 · WPA 23 · WPA2 23 ·
WPA3 23. (IEEE, on slide 9, isn't on this lecture's list; it is named in words. WEP is
taught as Wired Equivalent Privacy and WPA as Wi-Fi Protected Access, per
`curriculum/acronyms.yml`, with CompTIA's printed form noted on slide 23.)

## Image work

**Existing (E):** props `router`, `printer`, `laptop`, `smartphone`, `headset`,
`smartwatch`, `server-rack`.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | The office floor plan: front room, back room, the wall, six desks, the printer, the microwave, and the router's place. A `--place` option marks good and bad placements for slide 12 | new `office_plan.py` |
| D2 | Three bands as three rings around one access point: 2.4 GHz widest, 6 GHz smallest, each labeled with reach and speed in words, not numbers | new `wifi_bands.py` |
| D3 | The floor plan with the signal fading through the wall, and the microwave and a neighbor's network drawn as competing rings | `office_plan.py --signal` |
| D4 | Short-range devices: headset, smartwatch, smartphone | existing `sprite_row.py` |
| D5 | A laptop, an access point, and a listener outside the wall. Two versions: open (the listener reads the words) and encrypted (the listener sees scrambled characters) | new `wifi_listener.py` |
| D6 | A router's sticker, drawn: model, default SSID, default address, default user name and password. All values invented and marked as examples | new `router_sticker.py` |
| D7 | The floor plan with the printer joined to the network, its IP address shown, and three laptops printing to it | `office_plan.py --printer` |

The router's settings page is not drawn as an image: step 2 of the `openwifi` game is
the picture. No screenshots of any real router's page. The game draws its own floor
plans in the page, in D1's style.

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

**Game `openwifi`, "Open the Office's Wi-Fi"** (slide 32): `theme/games/openwifi.js`,
`openwifi.css`, `tests/game-openwifi.test.js`. A build, run, revise game on the shared
shell `theme/games/run.js` (setup, seeded events, log, score, run counter, completion
code). It is the lecture's one interactive piece: it holds the mock settings page that
the first draft had as a `router` lab, and the band and placement choices that the first
draft had as a six-round `wifi` game.

*Prototype, 2026-12-21.* Built with the game kit (`docs/games.md`, "Building a run game")
and on the unlinked page `prototypes.qmd`. It scores in stars, not points. Two first-time
playtests by simulated readers, after the reading before the first run was cut to about 350
words: every star on the second setup for one and the third for the other (5 to 10 minutes).
Cut from the design: bands on and off, typed SSID and passphrase
(they are choices), the printer's own password, three-room plans. The week became one day.
Not on a slide yet: that a long video call needs 5 or 6 GHz, that a
device knowing a newer mode knows the older ones. Not yet timed with a real student.

- *The setting.* The small office of the Lecture 7 to 14 games. The owner has rented two
  or three rooms and bought a wireless router. The student is the person the owner asked
  to set it up before Monday, and who hears about it all week. The game explains its own
  setting; nothing is carried over from another game.

- *What the student sets up,* in three steps that follow the lecture's three parts:
  1. **Radio** (slides 9 to 14). A floor plan with five to seven marked places for the
     access point (shelf, cupboard, windowsill, beside the microwave, and so on). The
     student picks one place and turns each of the router's bands on or off. A parts
     shelf offers two extras, and the budget pays for only one: a second access point
     (placed at another marked place), or a newer Wi-Fi adapter for one old device.
     Before running, the student can tap any desk to see which bands reach it, as bars;
     the plan does not show what the week will ask of that desk.
  2. **The router's page** (slides 20 to 24). The student reads the address and the
     default sign-in from a drawn sticker (D6's invented values), types the address,
     signs in, and then may change: the admin password, the SSID (typed freely), the
     security mode (open, WEP, WPA, WPA2, WPA2/WPA3 mixed, WPA3), the passphrase (typed
     freely), and a guest network (off, or on with its own SSID and passphrase). Nothing
     forces any change: the router works as it came, as slide 5 says.
  3. **The printer** (slides 28, 29). Join it to an SSID from its panel, find it in the
     router's device list, optionally reserve its address, optionally open its own page
     and change its default password, and add it on the laptops by address.
  The game never asks for a student's real password and says so; any typed passphrase
  is judged only by length and by whether it is the default or the SSID.

- *Generated per game code:* the rooms, wall types (thin wall, thick wall, metal
  shelving), and the marked places; where the microwave is; the router's standard and
  bands (some routers have no 6 GHz); six to eight devices, each with a desk, a standard
  (so a set of bands), the newest security mode it knows, and a job for the week (video
  calls, large uploads, printing, a card reader that only needs to stay connected); one
  old device per code (it knows only 2.4 GHz, or only WPA2, or in harder codes only
  WPA); a neighbor's network with a similar default-style name; the sticker's values;
  and the week's event list with its days and desks.

- *The signal model* is the course's own simple rule, stated on the game's first screen
  and marked as not real radio physics (as the UPS lab does for its wattages): each band
  has a reach in steps on the plan's grid, largest for 2.4 GHz and smallest for 6 GHz
  (slide 10); each wall costs steps, more for higher bands and for thicker walls (slide
  11); a device joins the fastest band that both it and the access point support and
  that still reaches it (slides 9, 13); 2.4 GHz within a few steps of a running
  microwave drops (slide 11). The numbers are generated so that no desk sits within one
  step of the edge of a band's reach.

- *The week: events,* ten per run, drawn from this pool. Each is traced to a slide.

  | Event | What decides it | Slide |
  |---|---|---|
  | Monday, everyone joins | Each device needs a band that reaches and a security mode it knows | 9, 13, 23 |
  | A long video call from the far desk | Needs a fast band at that desk, not only 2.4 GHz | 9, 10, 14 |
  | Lunch: the microwave runs during an upload | Devices left on 2.4 GHz near it drop | 11, 12 |
  | The old device tries to connect | The mode and bands that are on, or the new adapter, or left off Wi-Fi by plan | 10, 23 |
  | A visitor asks for the Wi-Fi | Guest network, or the office passphrase given out, or refused | 24 |
  | Someone in the car park opens the router's address | The admin password: default or changed | 20, 21 |
  | Someone in the car park listens | Open or WEP: what is sent can be read. WPA: outdated and open to attack | 19, 23 |
  | Someone outside tries short and obvious passphrases | Passphrase length; the SSID or the default used as the passphrase | 23, 24 |
  | A staff member joins the neighbor's lookalike network | SSID left at its default or too close to the neighbor's | 22 |
  | The router restarts and lends new addresses | The printer's address: reserved or not | 28, 29 |
  | Someone opens the printer's page from the guest network | The printer's own default password; guest network kept separate | 28, 29 |
  | A laptop on the guest network tries to print | The printer is on the office network, the laptop is not | 28 |
  | A temporary worker leaves on Friday | The passphrase they were told still works | 23 |

- *The judge.* `judge(setup, events)` is a pure function. Each event ends as **fine**,
  **work lost** (a named person could not do a named job), or **exposed** (someone
  outside could read, join, or change something). The score is the number of events
  that end fine, out of ten, and the run is void if the parts cost more than the budget.
  Every reason the log gives is a sentence from a slide. The judge never calls a setup
  broken for a reason the slides do not state: for example, WPA2 passes (slide 23 calls
  it acceptable), and hiding the SSID is not an option at all.

- *Trade-offs.*
  - **Range against speed** (slides 10, 12): the place that gives the front room 5 or 6
    GHz leaves the back room on 2.4 GHz, beside the microwave. A second access point
    fixes it and uses the whole budget.
  - **Strongest security against the one old device** (slide 23): WPA3 only locks the
    old device out, which is work lost; lowering the mode to WPA so that it joins
    exposes everyone. The middle routes are mixed mode (when the device knows WPA2), the
    new adapter (which uses the budget the second access point wanted), or leaving it
    off Wi-Fi when its job allows.
  - **Easy for visitors against keeping people out** (slide 24): giving out the office
    passphrase gets the visitor online and fails Friday's event; refusing the visitor is
    work lost; a guest network with a short passphrase fails the guessing event.
  So no extreme scores best. "Turn on the strongest of everything" loses the old device
  and the visitor. "Make everything connect" (open or WPA, one passphrase for all) loses
  the listening, guessing, and Friday events. "Buy both extras" is over budget.

- *What the first run usually gets wrong,* and what the log says. Most first setups put
  the access point where the provider's line comes in, choose WPA3, and give the visitor
  the office passphrase. The log reports what happened, in the lecture's words, and does
  not name the change: "Tuesday 12:10. The upload from the back-room desk stopped. That
  laptop was on 2.4 GHz, and the microwave was running." "Monday 9:00. The label printer
  could not join. It knows WPA2 and the network accepts only WPA3." "Friday 17:30. The
  temporary worker's phone still joins the office network from the street."

- *Length.* Reading the office and the model: 2 minutes. First setup: 5 minutes (radio
  2, router page 2, printer 1). First run and its log: 2 minutes. Two revisions with
  reruns: 2 minutes each. About 11 minutes for a first play, inside 5 to 15. To be
  measured with at least three first-time players before the game goes into the lecture.
  *Mastery handed in:* the completion code of a run with at least 9 of 10 events fine.
  The code carries the best run and the number of runs; replaying on a new game code is
  welcome.

- *Tests.* (1) For every game code in a large sample, a search over places, bands, the
  two extras, the modes, the guest choice, and the printer choices finds a setup that
  scores 10 within budget. (2) Shortcut setups are played over thousands of codes and
  must average clearly below full: everything at its default; strongest of everything;
  most compatible of everything; access point at the place nearest the line; always buy
  the second access point. None may reach 9 in more than a small share of codes. (3)
  The model's margins: no desk within one step of a band's edge. (4) Every log sentence
  maps to a slide number in a table the test reads, so the judge cannot give a reason
  the lecture lacks. (5) `reach()`, `joins()`, `exposure()`, and `judge()` are pure and
  tested directly.

- *How it keeps the two rules.* One clearly correct judge: outcomes are computed from
  the stated model and the slides' rules, with margins, and a full score is proved to
  exist. Not given away: people in the log say what they noticed ("the call kept
  freezing"), never the cause's name; the event list for a code is not shown before the
  first run, only the people and their jobs; the log comes after the student commits a
  whole setup with "Open the office"; each run is counted in the completion code, so
  trying setups one change at a time is visible, and the first run's score is recorded
  beside the best.

**Practice:** none. The lecture's two procedures are choices, not sums, and no existing
practice problem or game covers them. The game gives every student their own instance of
both. (See open question 3.)

**Help Desk ticket** (added to `theme/games/helpdesk-tickets.js`; slide 31 is its
`{.ticket}` slide):
- *Opening:* "The new printer won't print over Wi-Fi."
- *Setup:* a wireless printer on a shelf in the back room, its power light on; the
  office router in the front room; the user's laptop.
- *Causes, grouped by story:*
  - "We changed the Wi-Fi settings yesterday" (slides 24, 28): (a) the printer still has
    the old passphrase and is not joined; (b) the printer joined, but the laptop is on
    the guest network.
  - "We moved the printer to the back room" (slides 11, 12): (c) the printer is too far
    away, behind the wall, and has dropped off the network; (d) it is beside the
    microwave and drops off when the microwave runs.
  - "It was fine until this morning" (slides 28, 29): (e) the printer's IP address has
    changed and the laptop still has the old one; (f) the printer is out of paper
    (Lecture 6's obvious check).
- *Asks:* what changed lately; does anyone else's laptop print; does it fail every time
  or only sometimes.
- *Checks:* the printer's panel (joined or not, and to which SSID); the router's device
  list (is the printer there, and at what address); the laptop's Wi-Fi name; the
  printer's address as saved on the laptop; the printer's paper tray; the signal bars on
  the printer's panel.
- Each cause has one confirming check; (e) is the slow one to find. To pass
  `node tools/check_tickets.js` and the blind reading before it goes in. The Help Desk
  game with this ticket sits on the reading page, so the slides keep one game.

## CyberLab companion (optional, outside the lecture)

None. CyberLab's machines are joined by a virtual Ethernet switch and have no Wi-Fi
radio, so nothing in this lecture can be done there. The `openwifi` game does the
hands-on job inside the lecture.

## Problem set

These slides supply the first half of set 7, `techplus_07_wireless_and_cloud.json`:
25 questions plus two scenes with Tariq. Lecture 14 supplies the second half.
Matching pairs standards with Wi-Fi names, and bands with their trade-offs; ordering
puts the steps of securing a router in order, and the security modes from weakest to
strongest; multiple choice covers "which band for this device?" scenarios, interference
vs. attenuation, Bluetooth vs. NFC vs. Wi-Fi, the default password vs. the Wi-Fi
passphrase, open vs. encrypted, what to do about one old device, and adding a printer by
IP address; cloze covers SSID, WLAN, WPAN, and pre-shared key.
Scenes, both set in the game's small office: (1) Tariq unboxes the office's router and
reads its sticker, before a paired question on what to change first; (2) a visitor asks
Tariq for the Wi-Fi on the day a temporary worker leaves, before a paired question on the
pre-shared key and the guest network.

## Draft notes (2026-12-27)

The first draft is `lectures/13-wireless-networks.qmd`: 44 slides (the plan's 40, with two
new content slides and two more glossary slides). What changed from the table above, and
why. Slide numbers here are the draft's: 1 to 23 match the plan, 24 is new, the plan's 24 to
30 are now 25 to 31, 32 is new, and the plan's 31 to 40 are 33 to 44.

- **Research reach.** Only GitHub-hosted text and Google's developer site could be opened.
  www.ftc.gov, Google Patents, and O\*NET OnLine refused. Every claim that could not be opened
  is under `unverified:` in its research file.
- **Slides 8, 9, 19, 20, 23, 29:** titles shortened to one line.
- **Slide 9:** the speeds are those of named products, not the standards' maximums, which
  could not be sourced. 802.11ac is 5 GHz only; the reading explains why a Wi-Fi 5 laptop
  still has 2.4 GHz.
- **Slide 10:** adds "a long video call needs 5 or 6 GHz", which the game uses. It is the
  course's rule; Microsoft's advice, in the reading, is softer.
- **Slide 11:** water was cut as a cause of attenuation (no source).
- **Slide 14:** "12 m" was cut; the router starts by the front door, and the call is the
  laptop's job, so that the answer is to move the access point.
- **Slide 15:** Bluetooth's "about 10 m" was cut: its owner gives no single range. No speeds.
- **Slide 16:** "hard to jam" and "most Wi-Fi does not work this way" were cut (not in the
  sources). The Navy's refusal, earlier inventors, and the awards rest on Wikipedia.
- **Slide 17:** "got little credit for decades" became an award in 1997, 55 years after
  the patent.
- **Slide 21:** "the same on every router of that model" became "on many models". The game's
  log still says "every router of that model".
- **Slides 23 and 24:** the plan's slide 23 did not fit. The table and mixed mode stay on 23;
  the old device, the pre-shared key, and the passphrase are on 24. Slide 23 also says that a
  device that knows a newer mode usually knows the older ones; the source covers WPA3 and WPA2.
- **Slide 26:** the arguments are the course's. No law is stated (open question 7).
- **Slide 29:** that a printer has its own page and default password is in the reading,
  marked as not sourced; slide 30's step 4 uses it.
- **Slide 32 (new): How to find out why a wireless device went quiet.** Old passphrase, guest
  network, distance and walls, microwave, changed address. The later Help Desk ticket needs it.
- **Slide 35:** pay and tasks were read in a copy of O\*NET and BLS data; check both sites.
- **`theme/games/openwifi.js`:** the slide numbers in `RULES` need an update. `long` and `told`:
  23 to 24. `mode`: 23 to 23 and 24. `guest`: 24 to 25. `same`, `lend`, `usb`: 28 to 29.
- **Open questions:** all as recommended; 5 and 6 were settled when the game was built.
- **Images:** G1 and G2, with two spares, are prompts in `images/sheets/s17-l13-scenes.md`.
- **Photos needed:** P37 (slide 16), search "US patent 2292387 drawing" or "Secret
  Communication System 1942 Markey Antheil"; public domain. Optional: "router label default
  password" (slide 20); public domain, CC0, CC BY, or CC BY-SA, with no real password in view.

## Open questions

1. **How much radio detail?** Channels and channel width explain most real slowdowns
   but are not in 2.9. Recommended: bands, attenuation, and interference on the slides;
   channels only in a `.more` block, and no channels in the game.
2. **Speed figures on slide 9.** The "on paper" rates are large and misleading.
   Recommended: show them once, in the one table, next to the sentence that real speeds
   are lower, and never ask a question that turns on them. The game uses "slow, fast,
   fastest" for the bands, not Mbps.
3. **No numeric practice problem.** Every earlier lecture with a method has one.
   Recommended: accept it here; a made-up "signal budget" sum would teach the game's
   model as if it were physics.
4. **Three facts added to the slides for the game.** The guest network (slides 24 and
   28), reserving the printer's address (slides 28 and 29), and changing the passphrase
   when someone leaves (slide 23) are not Tech+ items. Each is one sentence, and the
   game and the ticket need them. Recommended: keep all three; none gets a question in
   the problem set that turns on a detail beyond its sentence.
5. **Scope of the first version of the game.** Recommended: build steps 1 and 2 and
   eight of the events first (radio and locking), with one generated floor plan shape of
   two rooms; add the printer step, its three events, and three-room plans once the
   first version has been timed with first-time players. The shared shell `run.js` is
   written with Lecture 7's game and is assumed here.
6. **No free-exploring settings page.** The first draft's `router` lab answered every
   save at once ("what a stranger in the car park can do"). The game answers only after
   a whole week is run. Recommended: accept it, since feedback after the student commits
   is the games' rule; if the class needs a demonstration, the instructor runs one game
   code on the projector with the defaults left in place.
7. **The ethics slide and the law.** Laws on using open Wi-Fi differ and change.
   Recommended: keep the slide to the arguments, and state no law unless the research
   file has a current primary source.
