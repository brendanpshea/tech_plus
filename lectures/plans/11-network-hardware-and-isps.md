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

Two procedures get a method slide:
1. **Choosing an internet service for a client** (what reaches the address, how much is
   needed, does delay matter, what it costs): a family of four worked; the practice
   problem gives each student their own household.
2. **Planning the boxes for a network** (count the wired devices and the ports, add an
   access point for wireless devices, one router at the edge, a firewall on the way out,
   a modem that suits the service): method on slide 14. It has no worked example of its
   own, because slides 7 to 13 have just walked the same path. The game, "Wire Up the
   Office", is where each student uses both procedures on their own office.

The game was redesigned on 2026-12-21 to the standard in `docs/games.md` ("A game takes
5 to 15 minutes and leaves room to explore"). The first draft had a pick-the-plan game
(`lastmile`) and a separate drag-the-boxes lab (`homenet`). Both are replaced by one
build, run, revise game, `wireup`, and the lab's slide now holds the planning method.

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
| 8 | A switch joins the devices on one network | A switch has a set number of ports (often 5, 8, 16, or 24), and each wired device needs a port of its own. Say once that this is a different "port" from Lecture 10's port number: a switch port is a socket you plug a cable into, and a port number is a label on the data. It learns which MAC address is on which port and sends each message only to that port. An access point does the same job without wires: it joins wireless devices to the network (set up in Lecture 13). Both stay inside the LAN | D1 `--highlight switch,ap` |
| 9 | A router joins networks, and reads IP addresses | A router has one foot in your LAN and one in the provider's network. It reads the destination IP address and passes the message toward it. On your devices it is the "default gateway" from Lecture 10's settings. One network needs one router; a second router makes a second network behind it | D1 `--highlight router` |
| 10 | NAT lets a whole home share one public address | The provider gives the home one public IP address. Network address translation (NAT): the router swaps each device's private address for the public one on the way out, and remembers who asked so that the reply gets back. One line of history: there are not enough IPv4 addresses for every device (figures from the research file) | D2 `nat_swap.py` |
| 11 | A modem translates for the provider's line | Inside the building, data travels as Ethernet or Wi-Fi signals. The provider's line carries a different signal (light in fiber, radio-frequency signals in a TV cable, tones on a phone line). The modem changes one into the other. It reads no addresses. Fiber service uses a box that does this job under another name (the name from the research file) | D1 `--highlight modem` |
| 12 | A firewall decides which traffic may pass | A firewall checks each message against rules: where it is from, where it is going, and which port number (Lecture 10's, not a socket). By default a home firewall lets replies in and keeps uninvited traffic out. It can be a box, a part of the router, or software on the computer. More in the security unit | D1 `--highlight firewall` |
| 13 | A home "router" is several boxes in one case | The provider's box is usually a modem, a router (with NAT), a firewall, a small switch (the ports on the back), and an access point together. Each light answers one question: Power (is it on?), Internet or WAN (is the provider's line working?), Wi-Fi (is the access point on?), and one light per port (is a cable connected, and is data moving? a blink means traffic). Light names and colors differ by maker. In larger networks software asks the boxes the same questions with SNMP (Simple Network Management Protocol; CompTIA prints "Single"). Answers slide 5 | D3 `router_lights.py` |
| 14 | How to plan the boxes for a network | 1. Count the wired devices: each needs a switch port, and one spare port costs little. 2. Any wireless devices? Add an access point, on a switch port of its own. 3. One router, at the edge of the network. 4. A firewall on the way out, so that nothing reaches the internet around it. 5. A modem that suits the service. A combined box (slide 13) may cover steps 2 to 5 for a small network; check its port count. Then trace one device's path to the internet, box by box (D1) | D1, all boxes lit |
| 15 | **Part 2: The Last Mile** | Section slide | - |
| 16 | An ISP sells the link from your building to the internet | An internet service provider (ISP) connects many buildings to the rest of the internet. "The last mile" is the link from the provider to you. Three things to compare: speed (download and upload, in Mbps or Gbps, Lecture 3), delay (how long a message takes to arrive), and whether the service reaches your address at all | D4 `last_mile.py` |
| 17 | Wired service: fiber optic, cable, and DSL | Fiber optic: light in glass; the fastest, with equal upload and download on many plans. Cable: the cable-TV line; fast download, slower upload. DSL (digital subscriber line): the phone line; slower, and slower again far from the provider's equipment. Upload matters when you send: video calls, backups, sharing large files. Typical speeds from the research file | D4 `--highlight fiber,cable,dsl` |
| 18 | Wireless service: RF, satellite, and cellular | RF, often sold as fixed wireless: a radio link from a tower to an antenna on the building (Lecture 5's RF, over miles, not feet). Satellite: reaches almost anywhere; the signal's long trip adds delay, less for low-orbit systems (to be confirmed in the research file). Cellular: the phone network (LTE, long-term evolution, and 5G), on a phone, a hotspot, or a home receiver. A radio link can weaken in heavy rain or snow, and a busy tower is shared (both to be confirmed in the research file; the game's storm event depends on this line) | D4 `--highlight rf,satellite,cellular` |
| 19 | Internet services at a glance | Table: service · travels over · typical download · delay · where you can get it. Six rows. Every figure from the research file; ranges, not single numbers | T |
| 20 | How to choose an internet service | 1. List what reaches the address. 2. Add up what the household needs at its busiest moment, in Mbps. 3. Ask whether delay matters (video calls and games: yes; streaming and downloads: little). 4. Among the plans that pass, compare cost | - |
| 21 | Worked example: a family of four | `.steps` table through the four steps. Two video calls, one 4K stream and one game at the same time (per-activity figures from the research file); the address has cable, DSL, and satellite; DSL fails step 2, satellite fails step 3, cable passes | T `.steps` |
| 22 | Practice: how much does this household need? | `::: {.game kind="practice" problem="planneed"}`. Each student gets a household, adds up its needs, and picks the smallest plan that fits | practice |
| 23 | The internet crosses oceans in cables on the sea floor *(history)* | 1858: the first transatlantic telegraph cable carried a message between Queen Victoria and President Buchanan and failed within weeks. A lasting cable followed in 1866. Today fiber-optic cables on the sea floor carry nearly all traffic between continents (the share, the number of cables, and the 1858 details from the research file) | P32 a section of early Atlantic cable |
| 24 | Is internet access a right? *(ethics)* | The digital divide: who has fast service at home and who does not, by place and by income (figures from the research file). Net neutrality: should a provider be allowed to slow down, block, or charge more for some traffic? The arguments on each side, and the current state of the rule in the United States, stated with its date | - |
| 25 | Discuss | "Think of something you could not do, or could barely do, without internet at home: school, work, a benefit, a doctor. Should the service be treated like water and electricity? Who should pay to reach the last house on a long road?" | - |
| 26 | **Part 3: Cables and Tools** | Section slide | - |
| 27 | RJ45 is the Ethernet plug; RJ11 is the smaller phone plug | RJ means registered jack. RJ45: eight contacts, a clip, on Ethernet cable. RJ11: smaller, fewer contacts, on phone lines, so it is the plug on a DSL line. An RJ11 plug fits loosely in an RJ45 port and does not belong there. Inside an Ethernet cable the wires are twisted in pairs, which resists electromagnetic interference (EMI): noise from motors, power lines, and other cables. Fiber carries light, so EMI does not affect it. Keep copper cable away from motors and power lines, or use fiber there | D5 `connector_faces.py --group network` · P28 RJ45 and RJ11 plugs side by side |
| 28 | SFP: a small module that gives a switch a fiber port | Small form-factor pluggable (SFP): a module about the size of a finger that slides into an SFP slot on a switch or router. A fiber cable plugs into the module. Different modules suit different distances and speeds. A copper Ethernet cable run has a length limit (about 100 meters; the figure from the research file); fiber runs much farther, so the long run between buildings or floors is fiber. Seen on business switches, not on most home equipment | D5 · P29 an SFP module with a fiber cable |
| 29 | Crimpers attach a plug; cable testers prove it works | A crimper presses an RJ45 plug onto the eight wires at a cable's end. The wires must be in a set order (named in the reading). A cable tester sends a signal down each wire and shows which ones arrive, so it finds a broken wire or two wires that are crossed. Test a cable you made before you rely on it | P30 a crimper · P31 a cable tester |
| 30 | Troubleshooting ticket | "The internet is down." Which step first, and what is the first thing to find out? (identify the problem: is it one device or every device? One device points at that device and its cable; every device points at the boxes and the provider's line. Then the obvious: power, cables, and the lights) | - |
| 31 | Play: Wire Up the Office | `::: {.game kind="wireup"}`. A small office, a floor plan, a budget, and a parts shelf. The student chooses the service, places and connects the boxes, switches it on, reads the log, and revises; then the office runs for a month. Class time: start it in class (about 5 minutes; pairs may share a screen), finish it as homework, and hand in the completion code. Help Desk (Lecture 6) gains this lecture's ticket, on the reading page | game |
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
| 2.8 networking devices: modem | 7, 11, 13, 14, 31 |
| 2.8 networking devices: router | 7, 9, 10, 13, 14, 31 |
| 2.8 networking devices: switch | 7, 8, 13, 14, 31 |
| 2.8 networking devices: access point | 7, 8, 13, 14, 31 |
| 2.8 networking devices: firewall | 7, 12, 13, 14, 31 |
| 2.5 networking, wired: Ethernet connector (RJ45) | 27, 29, 31 |
| 2.5 networking, wired: fiber connector small form-factor pluggable (SFP) | 28, 31 |
| 2.5 networking devices and tools: crimpers | 29, 31 |
| 2.5 networking devices and tools: cable testers | 29, 30, 31 |
| 2.7 fiber optic | 16, 17, 19–22, 31 |
| 2.7 cable | 17, 19–22, 31 |
| 2.7 digital subscriber line (DSL) | 17, 19–22, 27, 31 |
| 2.7 wireless: RF | 18, 19, 31 |
| 2.7 wireless: satellite | 18, 19, 21, 31 |
| 2.7 wireless: cellular | 18, 19, 31 |
| Reinforces 2.8 identifiers (3, 8–10, 12, 31), 1.3 throughput (16–22, 31), 2.2 NIC (7), 2.5 RF (18), 1.4 (13, 30, 31) | |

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
  measured-performance reports; whether and how weather affects fixed wireless and
  satellite links; the per-activity speed guidance, download and upload, used in the
  worked example, practice, and game (a regulator's household guide).
- `network-cabling-tools.yml`: RJ45 and RJ11 (contacts, uses, and the standards' own
  names for them), twisted pair and EMI, the length limit of a copper Ethernet run and
  the standard that sets it, SFP (what it is, who defines it), crimpers, cable testers,
  T568A and T568B.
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

**Game `wireup`, "Wire Up the Office"** (slide 31; `theme/games/wireup.js`,
`wireup.css`, `tests/game-wireup.test.js`; a build, run, revise game on the shared shell
`theme/games/run.js`). It replaces the first draft's `lastmile` game and `homenet` lab.

*Prototype, 2026-12-21.* Built with the game kit (`docs/games.md`, "Building a run game")
and on the unlinked page `prototypes.qmd`. It scores in stars, not points. Two first-time
playtests by simulated readers: every star on the second setup for one (8 to 10 minutes)
and on the fifth for the other (10 to 15 minutes). Cut from the design: where each box
goes, the second-router trap, the visitor. The month became one working day. Not on a
slide yet: the Mbps each activity needs, the plans' speeds, delays and prices, and
satellite's delay. Not yet timed with a real student.

*The setting.* The small office that the games of Lectures 7 to 14 share has moved to
new rooms. Nothing is connected. The student is the person the owner asked to get the
office online, with a budget. The game explains this itself; nothing is carried over
from another game.

*What the student sets up.* Five kinds of choice, on one screen with a floor plan:
1. **The service and plan:** one of the plans that reach this address.
2. **The boxes:** bought from a parts shelf, each with a price: a modem for each kind of
   service, a router, switches with 5, 8, or 16 ports (one model with an SFP slot), an
   access point, a firewall, and a combined box (modem, router, firewall, four ports,
   and an access point in one case, slide 13).
3. **Where each box goes:** the server cupboard, or a shelf in any room.
4. **The cables:** for each link, ready-made Ethernet cable (dearer), cable cut from a
   reel with RJ45 plugs crimped on (cheaper), or fiber with two SFP modules; and, where
   the plan shows two routes, which route the cable takes.
5. **Whether to run the cable tester** over the cables made on site (a few minutes each).

*What is generated per game code.*
- A floor plan drawn from a small set of shapes: three to five rooms, the server
  cupboard, the wall where the provider's line comes in, and a number of meters for each
  possible cable route. In about half of the codes one room is far enough away that a
  copper run exceeds the slide 28 limit. In about half, the shortest route to one room
  passes the lift motor.
- Six to ten devices at desks, each wired or wireless: desktops, laptops, a printer, a
  file server in the cupboard, phones.
- What the people do at the busiest moment, in their words ("three of us are on video
  calls most mornings"), never in Mbps.
- Two to four services that reach the address, two plans each: download, upload, a
  delay class (low, medium, high) printed on the plan, a monthly price, and whether the
  link is a radio link.
- Prices on the parts shelf, and a budget for parts plus twelve months of service.
- Which one of the cables made on site has two wires crossed (hidden until tested or
  switched on).
- The month's events, in a seeded order.

*Run, part 1: switch it on.* The log walks each device's path to the internet, box by
box, in D1's words, and stops at the first thing that cannot do its job. This is where
the old lab's idea lives: each line names the identifier the box read.
- "The switch read the printer's MAC address and sent the message to port 3." (slide 8)
- "Desk 5 has a cable and no port to put it in. The switch's ports are all in use."
  (slides 8, 14)
- "The phones found no access point to join." (slides 8, 14)
- "The router read the destination IP address and swapped the private address for the
  public one." (slides 9, 10)
- "The desks behind the second router are on a network of their own. They cannot reach
  the printer." (slide 9)
- "The modem cannot change the signal for this line. It was made for another kind of
  service." (slide 11)
- "Nothing on the path checks traffic coming in from the internet." (slides 12, 14)
- "The port light for desk 4 is off. Data is not moving on that cable." (slide 13; the
  crossed cable, or a run past the length limit, slide 28)

*Run, part 2: the month.* Ten events are drawn from this pool per code, so that every
code tests the service, the ports, the cables, and the firewall at least once:

| Event | What it tests | Slide |
|---|---|---|
| The busiest morning: everyone does their usual work at once | The plan's download against the summed need | 20, 21 |
| Video call day with a client | Upload, and the delay class | 17, 20 |
| The weekly backup is sent to the head office | Upload | 17 |
| A storm passes over | A radio link weakens; a wired service does not | 18 |
| A new hire arrives with a desktop | A free switch port | 8, 14 |
| A second printer is delivered | A free switch port | 8, 14 |
| A visitor needs the internet on a phone | An access point | 8, 14 |
| Uninvited traffic arrives from the internet | A firewall on the path | 12, 14 |
| The lift runs all afternoon | EMI on a copper cable routed past the motor | 27 |
| A desk moves to the far room | The copper length limit, or fiber | 28 |
| A cleaner knocks a cable out | Reading the lights: the log shows which light went off, and the student says which cable to reseat (wrong picks cost minutes) | 13, 30 |
| The provider's line fails for an hour | Nothing the student can prevent; the log shows the Internet light off and every device affected, slide 30's first split | 13, 30 |

*The judge.* Any setup can be scored; none is "the answer".
- **Works:** devices that reach the internet at switch-on, and events passed, counted
  in hours of work lost. Each failure has a fixed cost in hours from a table in the
  game's code (for example, a device with no port loses that person the day).
- **Cost:** parts plus twelve months of service. Over budget is allowed to run, so that
  the student can see a setup that works, but it cannot earn a completion code.
- **Score, 0 to 100:** 70 points for work (all 70 when no hours are lost), 30 for cost
  (all 30 when the cost is within 10% of the cheapest setup that loses no hours, which
  the game finds by search for that code; fewer as the cost rises toward the budget).
- The need is computed from slide 21's per-activity table. Delay matters only for uses
  slide 20 names. A plan clears or misses a need by at least 20%, and prices that
  decide between two setups differ by at least 20%.

*Trade-offs.*
- **Budget against headroom.** The cheapest plan and the smallest switch pass
  switch-on and fail the busiest morning or the new hire. The largest of everything
  loses the cost points and, in most codes, breaks the budget.
- **One combined box against separate boxes.** The combined box is the cheapest way to
  get five jobs, and its four ports and fixed place are its limit. Separate boxes cost
  more and fit more desks and the far room.
- **Cheapest service against delay, upload, and weather.** In most codes the cheapest
  plan that meets the download need is a radio link or has a high delay class or a low
  upload speed.
- **Cut cable against ready-made.** Cut cable saves money and needs the crimper and the
  tester's minutes; skipping the tester leaves the crossed cable to be found by its
  dark port light.
- "Buy the biggest" is over budget. "Buy the cheapest" loses hours. "One combined box
  and nothing else" fails wherever there are more than four wired devices or a far room.

*What the first run usually gets wrong.* A first setup tends to be sized for today's
desks and for download only. The log then says, for example, "A new hire arrived.
Every switch port already has a cable in it. They worked from the meeting room on
their phone," and "Video call day: your plan sends 10 Mbps upward and the calls needed
more. The picture froze." The log states what happened and the rule from the slide. It
does not say which part to buy.

*Length.* Reading the office and the shelf, 2 minutes; a first setup, 3 to 4; switch-on
and fixing what the log shows, 2 to 3; the month and one or two revisions, 3 to 5. A
first play is about 10 to 14 minutes, so the first version keeps the office small (see
the open questions). The times are estimates until three first-time players have been
timed. Handed in: a completion code for a run that is on budget and scores 85 or more;
replaying with a new code is expected.

*Tests.*
- For every game code a search over services, boxes, places, and cables finds a setup
  that is on budget and scores 100.
- Shortcut strategies are played over thousands of codes and must score clearly below
  the target: cheapest of everything, dearest of everything, the combined box alone,
  the fastest download whatever else, never testing a cable.
- Every log line is one of a fixed list, each tied to a slide number, and the judge
  never fails a setup for a reason the slides do not give.
- Two different setups that both lose no hours and cost the same get the same score.

*How it keeps the two rules.* The people say what they do, not what they need. No
option is a joke: every part on the shelf is right for some office. Guessing costs,
because each run of the month counts toward the run counter shown beside the score and
a setup over budget earns no code. The reason for each failure appears only after the
student has switched on or run the month.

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
read. The game "Wire Up the Office" does this lecture's job inside the slides. A student who wants
more can go back to Lecture 10's companion lab (`cc-find-your-address`) and run
`tracert`, which lists the routers on a path; the reading's "Go further" block may say
so in one line.

## Problem set

These slides supply the first half of set 6, `techplus_06_network_hardware_and_web.json`
(25 questions), written when the lecture exists; Lecture 12 supplies the second half.
Matching pairs each box with its job and with the identifier it reads; multiple choice
covers which box is missing from a described network, what a named light means, RJ45
against RJ11, what an SFP module is for, copper or fiber for a long run, and which tool
finds a broken wire;
`dynamic_numeric` questions reuse `planneed` (a household's need in Mbps) and
Lecture 3's download-time method on a named plan; ordering puts the boxes on the path
in order; scenario questions choose a service for a client and choose the first check
for "the internet is down". Scenes with Tariq, the first in the game's small office: Tariq follows a
message from a laptop to the internet through the office's cupboard of boxes, before a
paired "which box reads the IP address?" question; Tariq visits a farmhouse with no cable
or fiber line and weighs fixed wireless, satellite, and cellular, before a paired
service-choice question. Questions do not depend on having played the game.

## Draft notes (2026-12-27)

The first draft is `lectures/11-network-hardware-and-isps.qmd`: 43 slides (the plan's 40,
with one new slide and two more glossary slides). What changed from the table above, and
why. Slide numbers here are the draft's; from 30 on they are one higher than the plan's.

- **Research reach.** The drafting session could open GitHub-hosted text and Apple's and
  Android's developer sites only. RFC text was read in copies on GitHub, and refs.bib says
  so. The FCC, BLS, Pew, and cable-history sites were blocked. Every claim that could not
  be opened is under `unverified:` in its research file (`network-devices`,
  `internet-service-types`, `network-cabling-tools`, `undersea-cables`,
  `digital-divide-net-neutrality`, `bls-telecom-installers`).
- **Slide 1:** the deck title is "The Box With the Blinking Lights" (open question 1).
- **Slides 7, 16, 23, 27:** titles shortened to one line.
- **Slides 19 and 20:** the speeds are the game's own numbers, marked "this course's
  planning figures". Slide 20 gained the activity table, equal to `ACTS` in `wireup.js`.
  Change them together. Sources differ: HD video 3 to 8 Mbps (RFC 9317), a video call 2.5
  (Jitsi). Slide 19 has upload as well.
- **Slide 21:** the 4K stream and the game became one HD video and one person on the web,
  so that every need is in the table. The answer turns on upload and delay. Prices are made up.
- **Slide 23:** the share of traffic carried by cable and the number of cables were cut.
- **Slide 24:** income figures from the 2025 NTIA survey. The digital divide by place is in the
  reading, with no percentage. No statement of the present net neutrality rule in the
  United States, because none could be opened: students look it up. The two arguments are
  the course's summary.
- **Slide 27:** "RJ11 fits loosely in an RJ45 port" was cut (no source). Fiber's freedom
  from interference and its longer reach (slide 28) have no citation.
- **Slide 28:** a new diagram, `fiber_run.py`, shows the run as the game sells it.
- **Slide 29:** a new diagram, `cable_test.py`.
- **Slide 30 (new): How to start when "the internet is down".** One device or every device,
  the lights, the port light, the cable tester, the outage page over cellular. The game
  and the later Help Desk ticket both need it. The ticket is now slide 31.
- **Slide 33:** BLS now calls the group "telecommunications technicians", and the title
  follows. The figures are the 2024 to 2034 edition, from a saved copy; check for a newer one.
- **Exam list errors:** CompTIA prints "Single Network Management Protocol" and
  "Registered Jack Function"; the lecture gives the usual names and says what CompTIA prints.
- **Open questions:** 2 and 5 as recommended; 3 as recommended but without the dated
  sentence (see slide 24); 4, 6, and 7 were settled when the game was built.
- **Images:** G1, G2, and the undersea cable (slide 23, until photo P32 is found) are in,
  from sheet `images/sheets/s15-l11-scenes.md`. The server cupboard is a spare.
- **Photos needed** (public domain, CC0, CC BY, or CC BY-SA; Wikimedia Commons was blocked):
  P28, "RJ45 RJ11 plug comparison" (slide 27); P29, "SFP transceiver fiber LC" (28); P30,
  "RJ45 crimping tool" and P31, "network cable tester RJ45" (29); P32, "Atlantic telegraph
  cable 1858 section" or "1866" (23); P33, "home router back ports" (13, optional).

## Open questions

1. **Deck title.** Lectures 2 to 6 have short deck titles. Recommended: "The Box With
   the Blinking Lights", with the outline title kept in the outline.
2. **How much satellite detail.** Low-orbit service has much less delay than older
   satellite service, so "satellite means long delay" is no longer simply true.
   Recommended: slide 18 says delay is longer and "less for low-orbit systems", the
   table gives one row with a range, and the game's delay rule uses a delay class
   printed on each generated plan, so no run depends on which kind of satellite the
   student assumes.
3. **Net neutrality on a slide.** The rule in the United States has changed several
   times. Recommended: keep slide 24 to the two arguments and one dated sentence on
   the current state, with the history in a `.more` block, so the slide does not go
   stale with the next ruling.
4. **Scope of the first version of `wireup`.** A free-drawing floor plan is a large
   build. Recommended: fixed places for boxes (the cupboard and one shelf per room) and
   fixed sockets at desks, so that the student chooses and connects but does not draw;
   three or four rooms; and no access point range, which is Lecture 13's. Add the far
   room and the lift motor only after the small version has been timed.
5. **The fiber "modem".** Makers and providers call fiber's box by another name, and
   Tech+ lists only "modem". Recommended: teach "modem" as the job, name fiber's box
   in one line once the research confirms the term, and keep it out of the game.
6. **Cable making in the game.** Crimping and testing are the only place 2.5's tools
   appear in play, but they add a fifth kind of choice. Recommended: keep them as one
   switch ("cut cable, tested or not") in the first version, and drop them if the timed
   plays run past 15 minutes; slides 29 and 30 and the Help Desk ticket still cover the
   tools.
7. **`wireup` depends on the shared shell.** `theme/games/run.js` is to be written with
   Lecture 7's game. Recommended: build Lecture 7's game first; if this lecture is built
   earlier, write the shell here and move Lecture 7 onto it.
