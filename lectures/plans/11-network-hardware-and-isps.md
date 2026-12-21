# Lecture 11 plan: Network Hardware and Internet Service

Outline entry: `network-hardware-and-isps` · teaches Tech+ **2.8** networking devices
(modem, router, switch, access point, firewall); **2.5** networking, wired (Ethernet
connector RJ45, fiber connector SFP) and networking devices and tools (crimpers, cable
testers); and **2.7** internet service types (fiber optic, cable, DSL, and wireless: RF,
satellite, cellular) · reinforces 2.8 network identifiers, 1.3 throughput, 2.2 NIC,
2.5 RF (Lecture 5), and 1.4 · acronyms ISP, DSL, LTE, RJ, RJ11, RJ45, SFP, NAT, EMI,
SNMP · history: undersea cables, from the 1858 transatlantic telegraph to the cables
that carry today's internet · ethics: the digital divide and net neutrality · career:
telecommunications equipment installers and repairers (BLS). Wireless networking
(802.11, bands, Bluetooth and NFC as networks, Wi-Fi security) waits for Lecture 13;
the access point is named here and set up there. Firewalls as a security control
(6.2) wait for the security unit.

The driving question, "What's in the box your internet provider installed, and what do
the blinking lights mean?", is posed on slide 5 and answered on slide 13. The lecture's
spine: **follow the path from your laptop to the internet; each box on it has one job,
and a home "router" is several of them in one case.** Part 1 walks the path box by box
and says which of Lecture 10's identifiers each box reads. Part 2 continues the path
out of the building: the last mile, and the kinds of service an ISP sells over it.
Part 3 comes back to the cables and tools that join the boxes.

One procedure gets the method → worked example → practice treatment:
1. **Choosing an internet service for a client** (what reaches the address, how much is
   needed, does delay matter, what it costs): a family of four worked; the practice
   problem gives each student their own household.

Three threads add depth without new procedures: **which identifier each box reads**
(a switch reads MAC addresses, a router reads IP addresses, a firewall reads addresses
and ports, a modem reads none of them), which ties every box to Lecture 10; **the
lights as a troubleshooting tool** (each light answers one question, and the ticket
uses them); and **the path does not end at the wall** (the provider's line, then
cables under the sea).

RF was taught in Lecture 5 as a way to connect a mouse. Here the same idea carries
internet service to a building (same concept, built on, not re-taught).

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated, **T** a Markdown table on the slide. A dash means
text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Network Hardware and Internet Service** | Title slide. A shorter deck title is an open question | G1 a home's network shelf |
| 2 | Bell ringer | "Where is the internet box where you live? What is plugged into it, and who put it there?" | - |
| 3 | Where we left off | Recap of Lecture 10: a MAC address names a device on this network, an IP address names it on any network, a port names the program, and a protocol is the agreed rules. Quick check: which identifier changes when you carry your laptop to a café? Which service turns a name into an IP address? (the IP address; DNS) | - |
| 4 | Learning outcomes | Explain the job of a modem, router, switch, access point, and firewall (2.8); say which identifier each one reads (2.8); compare fiber optic, cable, DSL, and wireless internet service (2.7); choose a service for a client (2.7); identify RJ45 and SFP connectors, crimpers, and cable testers (2.5); use a box's lights to start troubleshooting (1.4) | - |
| 5 | Think about it | "Your provider installed one box with a row of blinking lights. What is inside it? Guess what two of the lights mean." Answered on slide 13 | - |
| 6 | **Part 1: The Boxes on the Path** | Section slide | - |
| 7 | A message passes through several boxes on its way out | The path, left to right: laptop (its NIC, Lecture 4), switch or access point, router, firewall, modem, the provider's line, the internet. Each box does one job. The next slides take them in order | D1 `net_path.py` |
| 8 | A switch joins the devices on one network | A switch has many ports. It learns which MAC address is on which port and sends each message only to that port. An access point does the same job without wires: it joins wireless devices to the network (set up in Lecture 13). Both stay inside the LAN | D1 `--highlight switch,ap` |
| 9 | A router joins networks, and reads IP addresses | A router has one foot in your LAN and one in the provider's network. It reads the destination IP address and passes the message toward it. On your devices it is the "default gateway" from Lecture 10's settings | D1 `--highlight router` |
| 10 | NAT lets a whole home share one public address | The provider gives the home one public IP address. Network address translation (NAT): the router swaps each device's private address for the public one on the way out, and remembers who asked so that the reply gets back. One line of history: there are not enough IPv4 addresses for every device (figures from the research file) | D2 `nat_swap.py` |
| 11 | A modem translates for the provider's line | Inside the building, data travels as Ethernet or Wi-Fi signals. The provider's line carries a different signal (light in fiber, radio-frequency signals in a TV cable, tones on a phone line). The modem changes one into the other. It reads no addresses. Fiber service uses a box that does this job under another name (the name from the research file) | D1 `--highlight modem` |
| 12 | A firewall decides which traffic may pass | A firewall checks each message against rules: where it is from, where it is going, and which port. By default a home firewall lets replies in and keeps uninvited traffic out. It can be a box, a part of the router, or software on the computer. More in the security unit | D1 `--highlight firewall` |
| 13 | A home "router" is several boxes in one case | The provider's box is usually a modem, a router (with NAT), a firewall, a small switch (the ports on the back), and an access point together. Each light answers one question: Power (is it on?), Internet or WAN (is the provider's line working?), Wi-Fi (is the access point on?), and one light per port (is a cable connected, and is data moving? a blink means traffic). Light names and colors differ by maker. In larger networks software asks the boxes the same questions with SNMP (Simple Network Management Protocol; CompTIA prints "Single"). Answers slide 5 | D3 `router_lights.py` |
| 14 | Try it: put the boxes in order | `::: {.lab kind="homenet"}`. Students place the boxes between a laptop and the internet, send a message, and watch which identifier each box reads | lab |
| 15 | **Part 2: The Last Mile** | Section slide | - |
| 16 | An ISP sells the link from your building to the internet | An internet service provider (ISP) connects many buildings to the rest of the internet. "The last mile" is the link from the provider to you. Three things to compare: speed (download and upload, in Mbps or Gbps, Lecture 3), delay (how long a message takes to arrive), and whether the service reaches your address at all | D4 `last_mile.py` |
| 17 | Wired service: fiber optic, cable, and DSL | Fiber optic: light in glass; the fastest, with equal upload and download on many plans. Cable: the cable-TV line; fast download, slower upload. DSL (digital subscriber line): the phone line; slower, and slower again far from the provider's equipment. Typical speeds from the research file | D4 `--highlight fiber,cable,dsl` |
| 18 | Wireless service: RF, satellite, and cellular | RF, often sold as fixed wireless: a radio link from a tower to an antenna on the building (Lecture 5's RF, over miles, not feet). Satellite: reaches almost anywhere; the signal's long trip adds delay, less for low-orbit systems (to be confirmed in the research file). Cellular: the phone network (LTE, long-term evolution, and 5G), on a phone, a hotspot, or a home receiver | D4 `--highlight rf,satellite,cellular` |
| 19 | Internet services at a glance | Table: service · travels over · typical download · delay · where you can get it. Six rows. Every figure from the research file; ranges, not single numbers | T |
| 20 | How to choose an internet service | 1. List what reaches the address. 2. Add up what the household needs at its busiest moment, in Mbps. 3. Ask whether delay matters (video calls and games: yes; streaming and downloads: little). 4. Among the plans that pass, compare cost | - |
| 21 | Worked example: a family of four | `.steps` table through the four steps. Two video calls, one 4K stream and one game at the same time (per-activity figures from the research file); the address has cable, DSL, and satellite; DSL fails step 2, satellite fails step 3, cable passes | T `.steps` |
| 22 | Practice: how much does this household need? | `::: {.game kind="practice" problem="planneed"}`. Each student gets a household, adds up its needs, and picks the smallest plan that fits | practice |
| 23 | The internet crosses oceans in cables on the sea floor *(history)* | 1858: the first transatlantic telegraph cable carried a message between Queen Victoria and President Buchanan and failed within weeks. A lasting cable followed in 1866. Today fiber-optic cables on the sea floor carry nearly all traffic between continents (the share, the number of cables, and the 1858 details from the research file) | P32 a section of early Atlantic cable |
| 24 | Is internet access a right? *(ethics)* | The digital divide: who has fast service at home and who does not, by place and by income (figures from the research file). Net neutrality: should a provider be allowed to slow down, block, or charge more for some traffic? The arguments on each side, and the current state of the rule in the United States, stated with its date | - |
| 25 | Discuss | "Think of something you could not do, or could barely do, without internet at home: school, work, a benefit, a doctor. Should the service be treated like water and electricity? Who should pay to reach the last house on a long road?" | - |
| 26 | **Part 3: Cables and Tools** | Section slide | - |
| 27 | RJ45 is the Ethernet plug; RJ11 is the smaller phone plug | RJ means registered jack. RJ45: eight contacts, a clip, on Ethernet cable. RJ11: smaller, fewer contacts, on phone lines, so it is the plug on a DSL line. An RJ11 plug fits loosely in an RJ45 port and does not belong there. Inside an Ethernet cable the wires are twisted in pairs, which resists electromagnetic interference (EMI): noise from motors, power lines, and other cables. Fiber carries light, so EMI does not affect it | D5 `connector_faces.py --group network` · P28 RJ45 and RJ11 plugs side by side |
| 28 | SFP: a small module that gives a switch a fiber port | Small form-factor pluggable (SFP): a module about the size of a finger that slides into an SFP slot on a switch or router. A fiber cable plugs into the module. Different modules suit different distances and speeds. Seen on business switches, not on most home equipment | D5 · P29 an SFP module with a fiber cable |
| 29 | Crimpers attach a plug; cable testers prove it works | A crimper presses an RJ45 plug onto the eight wires at a cable's end. The wires must be in a set order (named in the reading). A cable tester sends a signal down each wire and shows which ones arrive, so it finds a broken wire or two wires that are crossed. Test a cable you made before you rely on it | P30 a crimper · P31 a cable tester |
| 30 | Troubleshooting ticket | "The internet is down." Which step first, and what is the first thing to find out? (identify the problem: is it one device or every device? One device points at that device and its cable; every device points at the boxes and the provider's line. Then the obvious: power, cables, and the lights) | - |
| 31 | Play: Wire It for the Client | `::: {.game kind="lastmile"}`. A client, an address, and a set of needs; the student picks the service, the plan, and the boxes. Help Desk (Lecture 6) gains this lecture's ticket | game |
| 32 | Career spotlight: telecommunications equipment installers and repairers | BLS: what they do, how people enter the work, median pay, and the projected change, all from the research file with its access date. "Why here": they install and test the last mile and the wiring inside buildings, with this lecture's tools | G2 an installer at a wall panel |
| 33 | Discuss | "Draw the path from your phone to the internet where you live. Which box would you check first if it stopped, and what would you look at? Who owns each box, and who is allowed to change its settings?" | - |
| 34 | Exit ticket | One thing learned; one thing still muddy | - |
| 35 | Coming up next | Lecture 12: The Web and Your Browser. "What does the padlock in the address bar promise, and what doesn't it?" | E props `laptop` (or G for Lecture 12's title scene, once it exists) |
| 36 | **Review** | Section slide | - |
| 37–38 | Glossary | Modem, router, switch, access point, firewall, default gateway, NAT, public and private address, SNMP · ISP, last mile, fiber optic, cable, DSL, fixed wireless (RF), satellite, cellular, LTE, delay (latency) · RJ45, RJ11, SFP, crimper, cable tester, EMI, twisted pair | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides, the top of the template's 30–40.

Checks kept for the reading only (`{.check .reading-only}`), one after each part:
which box reads MAC addresses and which reads IP addresses; a home far from town with
no cable or fiber line, name two services to ask about; a new cable works in the tester
on six wires of eight, what does that tell you.

Reading-version `.more` blocks: private address ranges and why your home address
starts with 192.168 (only as far as the research supports); managed and unmanaged
switches, and what SNMP reports; why upload speed is lower than download on cable and
DSL; low-orbit and geostationary satellites and their delay; 5G beside LTE; the wire
order in an RJ45 plug (T568A and T568B) and straight-through cables; Ethernet cable
categories and their speeds, tied to Lecture 3; how the 1858 cable failed and how a
cable is laid and repaired today; the history of the net neutrality rule in the United
States, with dates.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.8 networking devices: modem | 7, 11, 13, 14 |
| 2.8 networking devices: router | 7, 9, 10, 13, 14 |
| 2.8 networking devices: switch | 7, 8, 13, 14 |
| 2.8 networking devices: access point | 7, 8, 13, 14 |
| 2.8 networking devices: firewall | 7, 12, 13, 14 |
| 2.5 networking, wired: Ethernet connector (RJ45) | 27, 29 |
| 2.5 networking, wired: fiber connector small form-factor pluggable (SFP) | 28 |
| 2.5 networking devices and tools: crimpers | 29 |
| 2.5 networking devices and tools: cable testers | 29, 30 |
| 2.7 fiber optic | 16, 17, 19–22, 31 |
| 2.7 cable | 17, 19–22, 31 |
| 2.7 digital subscriber line (DSL) | 17, 19–22, 27, 31 |
| 2.7 wireless: RF | 18, 19, 31 |
| 2.7 wireless: satellite | 18, 19, 21, 31 |
| 2.7 wireless: cellular | 18, 19, 31 |
| Reinforces 2.8 identifiers (3, 8–10, 12, 14), 1.3 throughput (16–22), 2.2 NIC (7), 2.5 RF (18), 1.4 (13, 30, 31) | |

Acronyms by slide: NAT 10; SNMP 13; ISP 16; DSL 17; LTE 18; RJ, RJ45, RJ11, EMI 27;
SFP 28. (CompTIA's list expands RJ45 and RJ11 as "Registered Jack Function 45" and
"Function 11"; the slide says "registered jack" and the glossary gives CompTIA's form.
5G, WAN as a port label, and T568 are used but are not new acronyms for this lecture:
WAN is Lecture 10's.)

## Image work

**Existing (E):** props `laptop`, `router`, `smartphone`, `desktop-tower`, `printer`,
`server-rack` as icons inside D1, D2, and D4; `diagrams/codex.py` for the palette.
No existing scene fits the title or the career slide.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | The path: laptop, switch and access point, router, firewall, modem, the provider's line, the internet, left to right. `--highlight` lights one or more boxes and shows under each the identifier it reads (MAC, IP, IP and port, none) | new `net_path.py` (stock sprites plus drawn switch, access point, firewall, and modem icons) |
| D2 | NAT: three devices with private addresses on the left, the router in the middle, one public address on the right; one request shown going out with its address swapped and the reply coming back to the right device | new `nat_swap.py`. Addresses from the documentation ranges (192.0.2.0/24 for the public side) |
| D3 | The front of a home internet box: four labeled lights (Power, Internet, Wi-Fi, one port) with a `--state` option (all good; Internet light off; port light off) for slides 13 and 30 | new `router_lights.py` |
| D4 | The last mile: one house with six ways in (fiber, cable, a phone line for DSL, a tower for RF, a satellite, a cell tower). `--highlight` for slides 17 and 18 | new `last_mile.py` |
| D5 | Connector faces, front view and roughly to scale: RJ45, RJ11, and an SFP module with its fiber plug | extend `connector_faces.py` with `--group network` (Lecture 5's script) |

**Photos (P), for sub-agents, after the plan is approved.** IDs continue from P22;
renumber if another lecture's plan takes the same numbers.

| ID | Slide | Looking for |
|---|---|---|
| P28 | 27 | An RJ45 plug beside an RJ11 plug, clips visible, same scale |
| P29 | 28 | An SFP module, alone or half-inserted in a switch, with a fiber cable |
| P30 | 29 | A crimping tool for RJ45 plugs, ideally with a plug and cable |
| P31 | 29 | A simple cable tester with its row of lights |
| P32 | 23 | A section of 1858 or 1866 Atlantic telegraph cable (museum specimen, public domain), or a cable-laying ship |
| P33 | 13 | The back of a home router or gateway showing its WAN port and LAN ports (optional; D3 covers the front) |

**Generated (G):**
- G1, title: a shelf in a home with one internet box, its lights glowing, and cables
  leaving it. Literal, no text, no brand marks.
- G2, career: a telecommunications installer working at a wall panel or an outdoor
  service box. Literal, no real person.

**Data (research files to create under `curriculum/data/`):**
- `network-devices.yml`: what a switch, access point, router, modem, and firewall do,
  from standards bodies or makers' documentation; what fiber's "modem" is called; NAT
  and private address ranges (the RFCs), and the IPv4 shortage in one sourced line;
  common light names on home gateways from two or three makers' manuals; SNMP's real
  name and purpose.
- `internet-service-types.yml`: definitions and typical download, upload, and delay
  ranges for fiber, cable, DSL, fixed wireless, satellite (geostationary and low
  orbit), and cellular (LTE and 5G), from the FCC or another regulator and from
  measured-performance reports; the per-activity speed guidance used in the worked
  example, practice, and game (a regulator's household guide).
- `network-cabling-tools.yml`: RJ45 and RJ11 (contacts, uses, and the standards' own
  names for them), twisted pair and EMI, SFP (what it is, who defines it), crimpers,
  cable testers, T568A and T568B.
- `undersea-cables.yml`: the 1858 cable (dates, the first messages, how long it
  lasted, why it failed), the 1866 cable, and today's count of cables and their share
  of intercontinental traffic, each with a source and date.
- `digital-divide-net-neutrality.yml`: current home-broadband figures by place and
  income, the main arguments for and against net neutrality rules, and the rule's
  status in the United States with dates. This topic changes; record the access date.
- Career: `bls-telecom-installers.yml` (duties, entry, median pay, outlook, access
  date).

Any figure the research cannot confirm stays off the slides.

## Interactive pieces

**Practice `planneed`** (slide 22; `PROBLEMS` entry in `theme/games/practice.js`,
tests in `tests/game-practice-l11.test.js`). Generated per student: a household (two
to six people), what each is doing at the busiest moment (from the slide 21 list of
activities), and a list of four plans in Mbps. The answer is computed: sum the needs,
then take the smallest plan at or above the sum. The plans are generated so that the
right one clears the need by at least 20% and the one below misses it by at least 20%.
Named mistakes: one activity counted once when three people do it; the plan just under
the need; megabits read as megabytes (Lecture 3); the largest plan chosen when a
smaller one fits. It replaces a fixed "Your turn".

**Lab `homenet`** (slide 14; `theme/labs/homenet.js`, `homenet.css`,
`tests/lab-homenet.test.js`). The student drags five boxes into the path between a
laptop and the internet, then presses Send. A message walks the path; at each box a
caption says what the box read and did (switch: the MAC address, picked a port;
router: the IP address, swapped the private address for the public one; firewall: the
addresses and port, allowed it; modem: changed the signal). A wrong order stops the
message at the first box that cannot do its job, and says why. A second button folds
the boxes into one case, slide 13's point. It is a lab, so it has no score.

**Game `lastmile`, "Wire It for the Client"** (slide 31; `theme/games/lastmile.js`,
`lastmile.css`, `tests/game-lastmile.test.js`). Generated per play from the game code:
a client (a home or a small business) who says what the people there do, never a
number of Mbps or a service name; an address with two to four services available and
two plans for each (speed, delay class, monthly price); and the boxes the client
already owns. Each round the student picks the plan, then the missing boxes.
- **One correct answer, computed.** The need comes from slide 21's per-activity table.
  Delay matters only if the client names a use that slide 20 says it matters for. The
  answer is the cheapest plan that meets the need and the delay rule. Boxes follow
  slide rules: a modem that suits the service; a router if there is more than one
  device; a switch if there are more wired devices than ports; an access point if any
  device is wireless.
- **Gaps.** Plans clear or miss the need by at least 20%, and prices differ by at
  least 20%.
- **No shortcut works.** "Pick the fastest" and "pick the cheapest" are each right in
  about half of the rounds; the tests play both through thousands of games.
- **Guessing costs.** A wrong plan costs a star: too slow and the client calls back,
  too costly and the client has overpaid, satellite for a client who makes video calls
  all day and the calls lag.
- **Symptoms, not diagnoses.** "Three of us are on video calls most of the day" and
  not "we need low latency".
- Feedback comes after the student commits and names the step of slide 20 that was
  missed.

**Help Desk ticket** (added to `theme/games/helpdesk-tickets.js`; must pass
`node tools/check_tickets.js` and the blind reading).
- Opening: "The internet is down."
- Setup: a small office with one internet box on a shelf, a laptop on a cable, and
  other people's phones and laptops nearby.
- Asks (the user's memory): Did anything change in the room today? Is it only your
  computer? When did it last work?
- Causes, grouped by story:
  - *"We moved the furniture yesterday"*: the provider's line has come loose from the
    box; the box's power strip is switched off; this laptop's Ethernet cable was
    pinched and one wire is broken.
  - *"Nothing changed here"*: the provider has an outage; this laptop's Wi-Fi is
    switched off (it has no cable today).
- Checks (what a technician can see): try a second device on the same network; the
  box's Power light; the box's Internet light; the laptop's port light; a cable tester
  on the laptop's cable; the provider's outage page, opened on a phone over cellular.
  Each cause has one check whose finding no other cause shares (for example: Internet
  light off with the line firmly connected, and the outage page lists the area).
- Verify: the user opens the site they needed, and a second person confirms theirs
  works too.
- Everything used is on slides 7–13, 18, and 27–30. Wi-Fi being switched off is
  described in plain words on the ticket; Lecture 13 teaches the rest.

## CyberLab companion (optional, outside the lecture)

None. Cabling, connectors, and service types are hands-on topics, and CyberLab's
machines join through a virtual switch with no modem, no provider, and no lights to
read. The `homenet` lab does this lecture's job inside the slides. A student who wants
more can go back to Lecture 10's companion lab (`cc-find-your-address`) and run
`tracert`, which lists the routers on a path; the reading's "Go further" block may say
so in one line.

## Problem set

These slides supply the first half of set 6, `techplus_06_network_hardware_and_web.json`
(25 questions), written when the lecture exists; Lecture 12 supplies the second half.
Matching pairs each box with its job and with the identifier it reads; multiple choice
covers which box is missing from a described network, what a named light means, RJ45
against RJ11, what an SFP module is for, and which tool finds a broken wire;
`dynamic_numeric` questions reuse `planneed` (a household's need in Mbps) and
Lecture 3's download-time method on a named plan; ordering puts the boxes on the path
in order; scenario questions choose a service for a client and choose the first check
for "the internet is down". Scenes with Ada: Ada follows a message from a laptop to the
internet through a small office's shelf of boxes, before a paired "which box reads the
IP address?" question; Ada visits a farmhouse with no cable or fiber line and weighs
fixed wireless, satellite, and cellular, before a paired service-choice question.

## Open questions

1. **Deck title.** Lectures 2 to 6 have short deck titles. Recommended: "The Box With
   the Blinking Lights", with the outline title kept in the outline.
2. **How much satellite detail.** Low-orbit service has much less delay than older
   satellite service, so "satellite means long delay" is no longer simply true.
   Recommended: slide 18 says delay is longer and "less for low-orbit systems", the
   table gives one row with a range, and the game's delay rule uses a delay class
   printed on each generated plan, so no round depends on which kind of satellite the
   student assumes.
3. **Net neutrality on a slide.** The rule in the United States has changed several
   times. Recommended: keep slide 24 to the two arguments and one dated sentence on
   the current state, with the history in a `.more` block, so the slide does not go
   stale with the next ruling.
4. **A lab and a game in one lecture.** `homenet` is short and has no score.
   Recommended: build both; if time is short, build the game first and show D1 with
   its highlights in place of the lab.
5. **The fiber "modem".** Makers and providers call fiber's box by another name, and
   Tech+ lists only "modem". Recommended: teach "modem" as the job, name fiber's box
   in one line once the research confirms the term, and keep it out of the game.
