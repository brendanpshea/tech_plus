# Lecture 10 plan: How Networks Communicate: Addresses, Ports, and Protocols

Outline entry: `network-fundamentals` · teaches Tech+ **2.8**: basics of network
communication; network identifiers (IP address, MAC address, ports); basic network services
(secure web browsing, file transfer, email); networking models (client/server,
peer-to-peer); local area network (LAN); wide area network (WAN) · reinforces 1.2 (binary
and hex), 2.2 NIC, 3.3 email client · previews 2.8 router · acronyms IP, TCP, TCP/IP, MAC, LAN, WAN, MAN, PAN,
DHCP, DNS, HTTP, HTTPS, FTP, FTPS, SFTP, SSH, SMTP, SMTPS, POP, POP3, POP3S, IMAP, IMAPS ·
history: ARPANET's first message (1969) was "LO"; the system crashed before "LOGIN" got
through · career: computer network architects (BLS). Networking devices (2.8: modem,
router, switch, access point, firewall) wait for Lecture 11; certificates and the padlock
wait for Lecture 12; wireless networks (WLAN, WPAN) wait for Lecture 13.

The driving question, "How does a message find exactly one phone among billions?", is posed
on slide 5, answered in outline on slide 14, and answered in full on slide 30. The lecture's
spine: **three identifiers answer three questions: MAC, which device on this network; IP,
which device on any network; port, which program on that device. A protocol is the agreed
rules for the conversation.**

**One message is followed through the lecture:** a student emails a photo from a phone to a
classmate. Slide 5 sends it. Each part adds a piece: it is cut into packets (8), it needs
three identifiers (14), a name must become an address (21), and three protocols carry it
(28). Slide 30 puts the whole path on one diagram.

Two procedures get the method → worked example → practice treatment:
1. **Reading an IPv4 address** (four octets, each one byte, each 0 to 255): worked on slide
   16; "Your turn" reuses Lecture 2's own `dec2bin` practice for one octet, and adds one
   new problem, `ipcheck` (find the part that makes an address invalid).
2. **Reading a computer's network settings** (find the IP address, the MAC address, the
   gateway, and the DNS server in `ipconfig /all`, then test with `ping` and `nslookup`):
   method on slide 22, worked on slide 23 from text output. The game is its practice:
   every device in it has a listing to read.

The 23 acronyms are kept from becoming a list by giving each group one idea: sizes of
network (one slide), the three identifiers and their two helpers (one slide each, because
each is a concept), and the services (three concept slides, then **one table**, slide 29,
that holds the whole protocol family). The game practices the table by having the
student read captured packets against it.

The game, **"The Message That Never Arrived"** (slide 31), is an investigation in the
manner of Lecture 6's Help Desk: one message is missing on the office network, the student
has five tools that each cost minutes, and must report what is wrong. It is planned for 5
to 15 minutes, started in class and finished as homework. It replaces the first draft's
"Packet Post", a set of pick-the-protocol rounds that one rule per round could finish
(`docs/games.md`, "A game takes 5 to 15 minutes").

No troubleshooting ticket: this lecture does not list 1.4 under `reinforces`.

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated, **T** a Markdown table on the slide. A dash means text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **How Networks Communicate** | Title slide | G1 a city at night with lit lines joining buildings |
| 2 | Bell ringer | "How many devices in your home are on the network right now? Count them, then guess how each one knows which messages are its own." | - |
| 3 | Where we left off | Recap of Lecture 9: choose software by the job, then check the license. Quick check: which kind of software keeps one copy that several people edit? What does a license answer that a working product key does not? (document sharing; whether you have the right to use it) | - |
| 4 | Learning outcomes | Describe how devices communicate over a network, in packets and by protocols (2.8); tell a LAN from a WAN, and client/server from peer-to-peer (2.8); explain what an IP address, a MAC address, and a port each identify (2.8); read a computer's network settings (2.8); match the basic services (secure web browsing, file transfer, email) to their protocols (2.8) | - |
| 5 | Think about it | "You email a photo from your phone to a classmate across town. Billions of devices are on the internet. How does the photo reach that one phone, and the right app on it?" Write a guess; answered on slide 30 | - |
| 6 | **Part 1: What a Network Is** | Section slide | - |
| 7 | A network is devices that agree on how to talk | Every exchange needs a sender, a receiver, a message, a medium (cable or radio), and a protocol: the agreed rules for who speaks, in what form, and what happens when something is lost. A device joins through its network interface card (Lecture 4's NIC) | D1 `net_talk.py`: sender, medium, receiver, with the rules between them |
| 8 | A message travels as small packets | The photo is cut into packets. Each carries a piece of the data plus a label: where it is from, where it is going, and its number in the order. The Internet Protocol (**IP**) addresses and routes each packet; the Transmission Control Protocol (**TCP**) numbers them, asks again for any that are lost, and puts them back in order. Together they are **TCP/IP**, the internet's protocol family | D2 `packets.py`: a photo cut into numbered packets and rebuilt |
| 9 | The first message on the ARPANET was "LO" *(history)* | 29 October 1969: a computer at UCLA tried to log in to one at the Stanford Research Institute. Two letters arrived, then the system crashed; "LOGIN" got through about an hour later (date, places, and timing to be confirmed in the research file). Four computers then; billions of devices now | P27 the IMP log page or the Interface Message Processor |
| 10 | Networks are named by the area they cover | Personal area network (**PAN**): around one person, such as a phone and earbuds (Lecture 5's Bluetooth). Local area network (**LAN**): one home, office, or building, owned by the people who use it. Metropolitan area network (**MAN**): a city or campus. Wide area network (**WAN**): joins LANs across long distances over links rented from a provider; the internet is the largest | D3 `network_sizes.py`: PAN, LAN, MAN, WAN nested, drawn with stock sprites |
| 11 | Client/server or peer-to-peer: who serves whom? | Client/server: a server waits and answers; clients ask (web, email, the school's file store; Lecture 1's servers). Peer-to-peer: each device both asks and answers, with no central server (sharing a file between two laptops, some calls and games). One device can be a client in one conversation and a server in another | D4 `net_models.py`: a server with clients beside a ring of peers |
| 12 | Discuss | "Name something you do every day that would stop if one company's servers went down. Would a peer-to-peer design be better? What would you lose?" | - |
| 13 | **Part 2: Three Identifiers** | Section slide | - |
| 14 | Three identifiers answer three questions | Which device on this local network? The MAC address. Which device on any network? The IP address. Which program on that device? The port. The photo needs all three: the IP address gets it across town, the MAC address gets it across the last local network, and the port hands it to the mail program. First answer to slide 5 | D5 `three_identifiers.py`: network → device → program, one identifier on each step |
| 15 | An IP address says where a device is on any network | IPv4: four numbers joined by dots, such as `192.168.1.24` (dotted decimal). Assigned by the network you join, so it changes when you move. Some ranges are private, reused in every home (Lecture 11 explains how they share one public address). IPv6 exists because IPv4 ran out; it is longer and written in hex | - |
| 16 | Each part of an IPv4 address is one byte | How to read one: four octets; each is 8 bits, so each is 0 to 255 (Lecture 2). 4 × 8 = 32 bits in all. Worked example in a `.steps` table: 192 → `11000000`; and why `192.168.300.5` cannot be an address | T `.steps` · E `byte-...` strip from `byte_lanterns.py` for 192 |
| 17 | Your turn: your own address | `::: {.game kind="practice" problem="dec2bin"}` (Lecture 2's problem, unchanged, introduced as "one octet of your address") and `::: {.game kind="practice" problem="ipcheck"}`: find the part that makes an address invalid | - |
| 18 | A MAC address names the network card itself | Media access control (**MAC**) address: 12 hex digits (48 bits; Lecture 2's hex), such as `00-1A-2B-3C-4D-5E`, set by the maker of the NIC; the first half identifies the maker. It is used only inside the local network. The IP address is like a mailing address, which changes when you move; the MAC address is like a name on the device | D5 highlighted (device on this network) |
| 19 | A port number says which program gets the data | One device runs many network programs at once. Each conversation is labeled with a port number, 0 to 65,535. Servers listen on well-known ports: web pages on 80, secure web pages on 443. Written after the address: `192.168.1.24:443`. (A network port is a number, not Lecture 5's socket.) | D5 highlighted (program on that device) |
| 20 | DHCP gives your device its address | The Dynamic Host Configuration Protocol (**DHCP**): a new device asks "may I have an address?", and a DHCP server on the network lends it one for a set time, along with the other settings it needs. It is why you can join a network without typing numbers. The server keeps a list of which address it lent to which MAC address, so no two devices get the same one. Printers and servers are often given a fixed address on purpose, so others can always find them. But an address typed in by hand is outside the list and can clash with a lent one; two devices with one address both lose packets | D6a `net_helpers.py --part dhcp`, in the style of `device_talk.py` |
| 21 | DNS turns a name into an address | People remember names; packets need numbers. The Domain Name System (**DNS**) is the internet's directory: the device asks a DNS server "what is the address of this name?" and gets an IP address back. For the photo: the phone must first find the address of the classmate's mail service. A wrong or old entry in the directory sends packets to the wrong address | D6b `net_helpers.py --part dns` |
| 22 | How to read a computer's network settings | 1. Open a command line (Lecture 8) and run `ipconfig /all` (Windows; `ifconfig` or `ip addr` on macOS and Linux). 2. Find the adapter that is connected. 3. Read four lines: Physical Address (MAC), IPv4 Address, Default Gateway (the way out of the local network; Lecture 11), DNS Servers. 4. Note whether DHCP is enabled. 5. Test: `ping` followed by an address asks "are you there?" and reports whether an answer came back; `nslookup` followed by a name asks the DNS server for its address | - |
| 23 | Worked example: one laptop's settings | The output of `ipconfig /all` as text in a code block, about twelve lines, with the four lines picked out one at a time in a `.steps` table: this laptop's MAC, its IP, who lent the address (DHCP), where it asks for names (DNS). Then two more short listings as text: a `ping` that is answered, and an `nslookup` that returns an address | text in a code block |
| 24 | Discuss | "Your IP address shows websites roughly where you are, and your MAC address can show which device you are. Who can see each one? Does that change how you feel about joining public Wi-Fi?" | - |
| 25 | **Part 3: Services and Their Protocols** | Section slide | - |
| 26 | Secure web browsing: HTTP asks for a page; HTTPS asks in private | The Hypertext Transfer Protocol (**HTTP**): the browser (client) sends a request, the web server answers with the page. HTTP sends everything as readable text. **HTTPS** is HTTP inside an encrypted connection (HTTP Secure; CompTIA's list prints "over Secure Sockets Layer," the older name for today's TLS). Ports 80 and 443. What the padlock promises is Lecture 12 | D7 `request_response.py`: a browser and a server, with the same request readable and scrambled |
| 27 | File transfer: one plain protocol and two secure ones | The File Transfer Protocol (**FTP**) copies files to and from a server, in readable text, passwords included. **FTPS** is FTP inside the same encryption HTTPS uses (FTP Secure; CompTIA's list prints a different expansion). Secure Shell (**SSH**) is an encrypted connection for typing commands on a distant computer (Lecture 8's command line), and **SFTP**, the Secure File Transfer Protocol, moves files through SSH. FTPS and SFTP sound alike and are unrelated | - |
| 28 | Email: one protocol sends, another fetches | The Simple Mail Transfer Protocol (**SMTP**) sends mail from a client to a server, and from server to server. To read mail, the client (Lecture 9) fetches it one of two ways. Post Office Protocol (**POP**; version 3 is **POP3**): download the mail to this device, usually removing it from the server. **IMAP** (Internet Message Access Protocol; CompTIA prints "Internet Mail Access Protocol"): the mail stays on the server, so every device shows the same mailbox | D8 `mail_path.py`: sender's phone, two mail servers, receiver's phone, each hop labeled |
| 29 | The protocol family at a glance | One table: service · plain protocol · secure form · what it is for. Web: HTTP · HTTPS. File transfer: FTP · FTPS, SFTP (over SSH). Remote command line: (none taught) · SSH. Sending mail: SMTP · **SMTPS**. Fetching mail, download: POP3 · **POP3S**. Fetching mail, keep on server: IMAP · **IMAPS**. Rule: the secure form does the same job inside encryption; when a server offers it, use it. Port numbers for the whole table are in the reading | T |
| 30 | One photo, start to finish | The whole path on D8, built up in steps: the phone has an address from DHCP; DNS finds the mail server; the photo leaves as packets (TCP/IP) to that IP address and the mail port, by SMTPS; server to server by SMTP; the classmate's phone fetches it by IMAPS; on the last local network the packets reach the phone by its MAC address. Under the diagram, the same path as a list of captured packets, one row per hop: from (IP), to (IP), port, protocol, readable or encrypted. Reading such a list is how a technician sees what really went over the network. Answers slide 5 | D8 in fragments · T packet list |
| 31 | Play: The Message That Never Arrived | `::: {.game kind="lostmsg"}`: one message is missing on the office network; use the tools, find what is wrong, file the report. In class: about 5 minutes to read the network and use the first tools; pairs may share a screen. Homework: close the case inside the time allowed, and hand in the completion code | - |
| 32 | Career spotlight: computer network architects | BLS: what they do (design and build data communication networks: LANs, WANs, and intranets); education; median pay and outlook from `bls-computer-it-occupations.yml`. "Why here": every design starts from this lecture's questions: who talks to whom, by which protocol, over what size of network | G2 a network architect at a desk with a wall map of linked sites |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 11: Network Hardware and Internet Service. "What's in the box your internet provider installed, and what do the blinking lights mean?" | E props `router` |
| 35 | **Review** | Section slide | - |
| 36–38 | Glossary | Network, protocol, packet, TCP, IP, TCP/IP, NIC · PAN, LAN, MAN, WAN, client/server, peer-to-peer, server, client · IP address, IPv4, octet, IPv6, MAC address, port, DHCP, DNS, default gateway · HTTP, HTTPS, FTP, FTPS, SSH, SFTP, SMTP, SMTPS, POP, POP3, POP3S, IMAP, IMAPS | - |
| 39 | References | | - |
| 40 | Image credits | | - |

40 slides, the top of the template's 30–40.

Reading-only checks (`{.check .reading-only}`, not numbered above): "LAN or WAN?" for four
situations (after slide 10); "which identifier?" for four statements, such as "it changes
when you take your laptop to a café" (after slide 19); a second `ipconfig /all` listing with
four questions and their answers (after slide 23); "your phone and your laptop must show the
same inbox: which protocol?" (after slide 28).

Reading-version `.more` blocks: the full table of well-known ports for slide 29's
protocols; why IPv4 ran out and what an IPv6 address looks like; private address ranges,
named only; how a device learns a neighbor's MAC address, in two sentences, without naming
ARP as a term to learn; what a subnet mask is for, in one sentence, since it appears in the
listing; MAC address randomizing on phones; UDP, named once as TCP's faster, less careful
relative; why SMTP alone cannot deliver to a phone that is switched off; SSL and TLS, and
why the old name persists; the full ARPANET story and the four first sites.

**If class is 50 minutes.** Forty slides and 23 acronyms are too many for one 50-minute
class. In class, teach Parts 1 and 2 through slide 21, then slides 26, 29, and 30, and
start the game. Leave for the reading: slides 9, 12, and 24 (history and discussion), 27
and 28 (the file-transfer and mail protocols, which slide 29's table covers), and 32.
Slides 22 and 23 (the commands) work better as the lab than as a lecture: assign them
with `cc-find-your-address`, or show slide 23 once before the game, which uses `ping` and
`nslookup`. In a 75-minute class, keep 22 to 24 and drop the rest of that list.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.8 basics of network communication | 7, 8, 9, 25, 30, 31 |
| 2.8 network identifiers: IP address | 14–17, 20–23, 30, 31 |
| 2.8 network identifiers: MAC address | 14, 18, 20, 22, 23, 30, 31 |
| 2.8 network identifiers: ports | 14, 19, 26, 30, 31 |
| 2.8 basic network services: secure web browsing | 26, 29 |
| 2.8 basic network services: file transfer | 27, 29 |
| 2.8 basic network services: email | 5, 28, 29, 30, 31 |
| 2.8 networking models: client/server | 11, 26, 28 |
| 2.8 networking models: peer-to-peer | 11, 12 |
| 2.8 local area network (LAN) | 10, 14, 18 |
| 2.8 wide area network (WAN) | 10 |
| Reinforces 1.2 (binary octets, hex MAC addresses), 2.2 NIC, 3.3 email client | 7, 16–18, 28 |

Acronyms by slide: IP, TCP, TCP/IP 8 · PAN, LAN, MAN, WAN 10 · MAC 18 · DHCP 20 · DNS 21 ·
HTTP, HTTPS 26 · FTP, FTPS, SSH, SFTP 27 · SMTP, POP, POP3, IMAP 28 · SMTPS, POP3S, IMAPS 29.
All 23, each defined once. Corrections taught in place of CompTIA's printed forms, each
noted on its slide: HTTPS (26), FTPS (27), IMAP (28), IMAPS (29).

## Image work

**Existing (E):** props `router`, `laptop`, `smartphone`, `server-rack`, `printer`,
`desktop-tower` as diagram sprites; a byte strip from `byte_lanterns.py` for slide 16;
`smart-home-network` (from `smart_home.py`) as a ready example of a LAN, if slide 10 needs
a second picture.

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | The parts of any exchange: sender, medium, receiver, and the rules between them | new `net_talk.py` |
| D2 | A photo cut into numbered packets, sent, and rebuilt in order, one arriving late | new `packets.py` |
| D3 | PAN, LAN, MAN, and WAN as nested areas, each with one example | new `network_sizes.py` |
| D4 | Client/server beside peer-to-peer | new `net_models.py` |
| D5 | Three identifiers on three steps: any network → this device → this program; `--highlight` for slides 18 and 19 | new `three_identifiers.py` |
| D6a, D6b | DHCP ("may I have an address?") and DNS ("what is the address of this name?") as two short conversations | new `net_helpers.py --part dhcp|dns`, in the style of `device_talk.py` |
| D7 | One web request and its answer, shown readable (HTTP) and scrambled (HTTPS) | new `request_response.py` |
| D8 | The photo's path: phone, sender's mail server, receiver's mail server, phone; each hop labeled with its protocol; `--step` builds it up for slide 30 | new `mail_path.py` |

**Photos (P):** **P27**, the UCLA Interface Message Processor log page with the first entry,
or a photo of an IMP (source and license to be recorded; if neither has a usable license,
the slide is text-only).

**Generated (G):** both literal, no text, no real people.
- **G1**, title: a town at night with lit lines running between houses, a school, and a
  tower.
- **G2**, career: a network architect at a desk, with a wall map of sites joined by lines.

No operating-system screenshots. Slide 23's listing is text in a code block.

**Data (research files):**
- `curriculum/data/arpanet.yml`: the date, the two sites, who typed, what arrived, how
  long until the full login, the first four sites, and the source for each (UCLA, the
  Computer History Museum, or Kleinrock's own account).
- `curriculum/data/network-identifiers.yml`: IPv4's form and size and IPv6's (the RFCs);
  the private ranges; the MAC address's length, format, and maker prefix (IEEE); the port
  range and the well-known ports for every protocol on slide 29 (IANA's registry); current
  counts of connected devices only if a dated source gives one.
- `curriculum/data/network-services.yml`: one sourced line on what each protocol does and
  its current standard: TCP, IP, DHCP, DNS, HTTP, HTTPS, FTP, FTPS, SSH, SFTP, SMTP, POP3,
  IMAP, and the secure mail forms (which ports, and that "SMTPS" and its relatives are
  names for the protocol inside TLS). The correct expansions against CompTIA's list.
- `curriculum/data/network-types.yml`: definitions of PAN, LAN, MAN, and WAN, and of
  client/server and peer-to-peer, from a standards body or a major vendor's glossary.
- `curriculum/data/ipconfig-sample.yml`: the listing for slide 23, captured as text from
  the CyberLab companion's Windows-style machine (see below), with Microsoft's
  documentation for each field name it shows, and the `ping` and `nslookup` listings for
  slide 23, captured the same way. The addresses are private or documentation ranges.
  The game's tool output follows these listings' form exactly.
- Career: `bls-computer-it-occupations.yml` already has computer network architects;
  confirm the figures are current when the lecture is written.

## Interactive pieces

**Practice: Lecture 2's `dec2bin`, reused** (no new code). Slide 17 shows the existing
"Decimal to binary" problem under the heading "one octet of your address." The first
draft's `octet2bin` was the same problem with an address around it, so it is dropped.

**Practice `ipcheck`** (`PROBLEMS.ipcheck` in `theme/games/practice.js`;
`tests/game-practice-l10.test.js`). Generated: a dotted number that is a valid address, or
has exactly one fault: an octet above 255, three parts, or five. The student types the
position of the faulty part, or 0 if it is valid. Computed. Named mistakes: taking 255 as
invalid, taking 0 as invalid, and not counting the parts.

**Game `lostmsg`, "The Message That Never Arrived"** (investigate; `theme/games/lostmsg.js`,
`lostmsg.css`, cases in `lostmsg-cases.js`; `tests/game-lostmsg.test.js`; a checker,
`tools/check_cases.js`, in the manner of `check_tickets.js`). It does not use the
build-run-revise shell `run.js`; it shares Help Desk's clock and completion code through
`play.js`. One per lecture, on slide 31.

*Built 2026-12-27* (`theme/games/lostmsg.js`; the cases are drawn by code, so there is no
`lostmsg-cases.js`). Changed from the design below: the report has two parts, place and fix
(the fix implies the kind); packets are captured at the mail server only; a look at the
designer's mailbox was added; the second wrong report ends the case; the top mark needs the
shortest route plus 25% and a look that showed each fault before it was reported; a student's
first game has one fault. Over 1,000 cases a careful player closes all and earns the top mark
on 92%; blind guessing closes about 15% and never earns it. Two simulated first-time players
closed four of four cases with no wrong report, in 15 to 25 of the 30 minutes on the clock,
and called it about right. Not yet timed with a real student.

- **The setting.** The small office of Lectures 7 to 14. Yesterday the owner emailed a
  price quote to the designer. It never appeared on the designer's phone. The student
  looks after the office's computers and has the afternoon's first half hour to find out
  why. The first screen is a map of the office network: five or six devices (the owner's
  laptop, the designer's desktop and phone, a front-desk PC, a printer) and two servers
  (one that runs DHCP and DNS, one that runs mail and the office web page), each with its
  name only. Addresses are not on the map; the student has to look them up.
- **The tools.** Each is used on one device or one name, shows text in the form slide 23
  uses, and costs minutes on the clock.

  | Tool | What it shows | Minutes | Slide |
  |---|---|---|---|
  | Read a device's settings | Its `ipconfig /all` listing: MAC, IPv4 address, whether DHCP is enabled, DNS servers | 2 | 22, 23 |
  | Ask the DNS server for a name | `nslookup`: the address the directory holds for that name | 1 | 21, 22 |
  | Ping an address from a device | Whether an answer came back | 1 | 22, 23 |
  | Read the DHCP server's list | Each address it has lent, and the MAC address it lent it to | 2 | 20 |
  | Read a server's services | Which program listens on which port, and which protocols it offers | 2 | 19, 29 |
  | Read the captured packets | Eight to twelve rows from yesterday: from, to, port, protocol, readable or encrypted, answered or not | 3 | 8, 19, 26, 30 |
  | Read a mail program's account settings (on a laptop, desktop, or phone) | The server's name, the port, and the protocol it sends and fetches with | 2 | 12 (Lecture 9), 28, 29 |

- **The hidden truth, drawn per game code.** One fault on the message's path, and on about
  two codes in three a second fault further along, so that the first fix is not enough.
  The path has four links: the laptop gets an address; the laptop finds the mail server
  by name; the laptop hands the message to the mail server; the phone fetches it.

  | Fault | Where | What a tool shows, and only for this fault | Slide |
  |---|---|---|---|
  | Two devices with one address | The laptop or the phone, and one other device | Two settings listings with the same IPv4 address; one has DHCP off; the DHCP list shows that address lent to the other device's MAC | 15, 18, 20 |
  | The laptop asks the wrong DNS server | The laptop | Its DNS Servers line is not the DNS server's address; `nslookup` from the server works; ping by address works from the laptop | 21, 22 |
  | The directory holds an old address for the mail server | The DNS server | `nslookup` returns an address that differs from the mail server's own IPv4 line; ping to the old address gets no answer | 21 |
  | The mail program sends to the wrong port | The laptop's mail program | A captured packet to the mail server's address on a port no mail program listens on, not answered; the server's services list shows the port mail does listen on | 19, 29 |
  | The desktop fetches with POP3 | The designer's desktop | Captured packets show the desktop fetching with POP3 before the phone asked with IMAP; the desktop's account settings say POP3 | 28, 29 |
  | The message travels readable (second fault only) | The laptop's mail program | The captured packet that carries the quote is SMTP and marked readable, though the server's services list offers SMTPS | 26, 29 |

  The student never has to remember a port number: the server's services list gives the
  numbers, and the fault is that two lists disagree. A second fault is drawn from a later
  link than the first, or is the readable message.
- **The report.** When ready, the student files a report of three parts, each chosen from
  a short list: the device or server where the fault is; what kind of thing is wrong
  there (an IP address, a MAC address, a name in the directory, a port, a protocol); and
  the fix, from six to eight fixes of like length ("set the laptop to get its address
  from DHCP," "correct the mail server's entry in the directory," "change the desktop's
  mail program from POP3 to IMAP"). The game applies the fix and sends a test message.
  - Right, and no second fault: the test message arrives. Then the owner asks one
    question drawn from two: "Could anyone on the way have read it?" or "Will the old
    message turn up now?" The answer is in the packet list or the server's mailbox; a
    student who has not looked must spend the minutes to look. This is Lecture 6's step
    5, verify.
  - Right, and a second fault: the test message still does not arrive, or arrives
    readable. The log says only what was seen ("The laptop now has its own address. The
    test message left the laptop. The phone does not show it."). The investigation goes
    on with the clock running.
  - Wrong: the fix is applied, nothing improves, and it must be undone: the fix's own
    minutes plus 3, as in Help Desk.
- **The judge.** The case is closed when every fault is reported with the right place,
  kind, and fix, and the verify question is answered. The score is the time on the clock
  against the half hour: closed inside 30 minutes is a pass; inside a par time, which the
  game computes for each code as the shortest tool path that confirms every fault plus
  25%, earns the top mark. Every finding a tool prints is computed from the drawn
  network and faults, so no tool ever contradicts another.
- **Trade-offs.** Time against certainty: the packet list settles the most and costs the
  most, and it must be read against slide 29's table to mean anything. Breadth against
  depth: there are seven places to look and seven tools, about forty possible looks, and
  the half hour pays for about twelve. "Use every tool on everything" runs out of time.
  "Report the likeliest fault at once" is wrong on at least three codes in four and
  costs 5 minutes or more each time. Stopping at the first fix misses the second fault
  or the verify question.
- **What the first play usually gets wrong, and what the log says.** A first-time player
  reads settings on every device in turn and runs short of time, or reports the first odd
  thing seen (the printer's hand-typed address is odd on every code, and is the fault on
  none: slide 20 says printers are often given fixed addresses on purpose). The
  log states findings and never causes: "The fix was applied. The test message did not
  arrive. 6 minutes used." "Case not closed: the half hour is over. Two of your looks
  showed the same fact." At the end, and only then, the game shows the path with the
  faults marked and the shortest route that would have found them.
- **Length.** A first play, by parts: read the story and the map, 2 minutes; six to ten
  looks at text listings, about 40 seconds each to read, 5 minutes; the first report and
  its result, 1 minute; the second fault or the verify question, 3 minutes. About 11
  minutes for a first play, 6 to 8 for later ones. (The clock in the game counts the
  tools' minutes, not real time.) The mastery target handed in: a completion code for a
  case closed inside the half hour. A new game code deals a new network and new faults,
  so replaying carries over only the method.
- **Tests.**
  - For every game code a search finds the shortest confirming path, and it fits inside
    the half hour with room to spare; the test fails if any of 5,000 codes has none.
  - An audit like Help Desk's, run by `tools/check_cases.js`: the opening symptom is the
    same for every fault; each fault has at least one finding no other fault shares; no
    single look confirms a fault unless it is the look that fault's row names; every
    finding outside the faults is the same on every code with that network.
  - Shortcut strategies over 5,000 codes: report the most common fault first; always
    read the packets first and report from them alone; read every device's settings in
    map order; stop after the first fix. None closes the case inside par on more than a
    small share of codes, and the first and last fail outright on most.
  - Every fault and every tool's wording is traced to a slide number in the case file,
    and the test fails if a slide named there is missing from the lecture.
- **How it keeps the two rules.**
  - *One clearly correct answer:* the faults are drawn, the findings are computed from
    them, and exactly one report fits all the findings. The audit proves it for every
    code.
  - *Symptoms, not diagnoses:* the owner says "it never arrived"; the designer says "my
    phone shows nothing new." Tools print listings, not conclusions.
  - *Every wrong option is a real mistake:* the wrong fixes on the report are the fixes
    for the other faults, and the wrong "kinds" are the lecture's other identifiers. A
    student who mixes up the DNS setting on a device with the entry in the directory
    gets feedback that names that mix-up, after committing.
  - *Options look alike, and guessing costs:* the fixes are alike in length and form; a
    wrong report costs its minutes plus 3.
- **Scope of the first version.** One office layout with drawn names and addresses; six
  faults; IPv4 only; one mail path. Wi-Fi, routers, and anything outside the office wait
  for Lectures 11 and 13, and the map draws the network as one LAN with no boxes between
  the devices.

**Lab widget:** none. Lecture 11's game shows which identifier each box on the path
reads; this lecture's game treats the office as one local network.

**Help Desk ticket:** none (1.4 is not reinforced here).

## CyberLab companion (optional, outside the lecture)

`cc-find-your-address`, a new short lab (10 to 15 minutes, 3 or 4 tasks) in CyberLab's
planned "Computing Concepts" course. It is homework that goes further; the slides do not
link to it, and the reading page links to it once, in its "Go further" block. On a
Windows-style machine the student:

1. runs `ipconfig /all` and reports the machine's IP address and MAC address;
2. runs `ping` against a neighbor machine by name and by address;
3. opens the neighbor's web page in the lab's browser panel;
4. finds that request in the traffic viewer and reads its port and protocol.

The lab teaches each command in its own task text, so it needs nothing from the lecture
but the vocabulary. The lecture borrows one thing from it: slide 23's `ipconfig /all`,
`ping`, and `nslookup` listings are captured as text from this machine, so the slide, the
game's tools, and the lab all show output of the same form. The game is the simulated
version of what the lab does on real machines.

## Problem set

These slides supply the second half of set 5, `techplus_05_software_and_networks.json`:
25 questions plus two scenes with Tariq, appended to Lecture 9's half. Matching pairs
identifiers with the questions they answer and protocols with their jobs; multiple choice
covers LAN vs. WAN, client/server vs. peer-to-peer, DHCP vs. DNS, POP3 vs. IMAP, FTPS vs.
SFTP, and reading a short `ipconfig` listing shown as text; numeric questions ask for an
octet in binary or the number of bits in an address; ordering puts the photo's path in
order; cloze covers the acronyms' expansions in their corrected forms. Scenes, both set in the game's small office: Tariq
reads two devices' settings and finds the same address on both, before a "which
identifier, and who hands it out?" question; Tariq sets up the designer's mail on a phone
and a desktop and must choose between POP3 and IMAP before a paired question.
Pick-the-protocol items, the first draft's game, live here as multiple-choice questions.
Once both halves exist, set 5 is complete (50).

## Open questions

1. **How many port numbers to teach.** Recommended: 80 and 443 on the slides (19, 26); the
   full table for slide 29's protocols in the reading and available to the problem set as
   harder questions. Tech+ 2.8 lists "ports" as an identifier and does not list numbers.
2. **The default gateway on slides 22 and 23.** It appears in every `ipconfig` listing, but
   routers are Lecture 11's (2.8 devices). Recommended: keep the line, describe it as "the
   way out of the local network." The forward reference is recorded: `2.8/devices/router`
   is in this lecture's `previews` in `outline.yml`.
3. **Windows-first commands.** Recommended: `ipconfig /all` on the slides, with the macOS
   and Linux commands named once on slide 22 and shown in the reading.
4. **How much IPv6.** Recommended: two sentences on slide 15 and one `.more` block. The
   objective says "IP address" without a version, and every worked example is IPv4.
5. **The secure mail acronyms.** SMTPS, POP3S, and IMAPS are on CompTIA's acronym list but
   get only a table row here. Recommended: accept that; the game's packet lists and
   services lists show them on every code, the problem set asks about them, and a slide
   each would turn Part 3 into a list.
6. **Two more commands on the slides.** The game needs `ping` and `nslookup`, which the
   first draft did not teach; they are now step 5 of slide 22 and two short listings on
   slide 23. Recommended: keep them. They are the two tests every later network lecture
   and the CyberLab lab use, and without them the game has nothing to test a theory with.
7. **The packet list.** Reading captured packets is not a Tech+ item. Recommended: keep
   it as one table on slide 30 and one tool in the game, described in plain words
   ("a list of what went over the network"), with no capture program named.
8. **How hard the second fault makes it.** Two faults on two codes in three may be too
   much for a first play. Recommended: the first game code a student is dealt always has
   one fault and the verify question; later codes draw two. Decide after timing three
   first-time players, as `docs/games.md` asks.
9. **Cases written by hand or generated.** Help Desk's tickets are written and audited;
   here the network and faults can be drawn by code. Recommended: generate them, but
   write the people's words by hand, a small set per fault, and audit both.

## Draft notes (2026-12-27)

The first draft is `lectures/10-network-fundamentals.qmd`: 41 slides, plus five
reading-only sections (four checks and the `dec2bin` practice). Research is in
`curriculum/data/` (`arpanet.yml`, `network-identifiers.yml`, `network-services.yml`,
`network-types.yml`, `ipconfig-sample.yml`). New diagrams: `net_talk.py`, `packets.py`,
`network_sizes.py`, `net_models.py`, `three_identifiers.py`, `net_helpers.py`,
`request_response.py`, `mail_path.py`. The slides table above is unchanged. From row 23 on,
the slide numbers here are the draft's (one higher from row 24). What changed, and why:

- **Research reach.** Only GitHub-hosted text, developer.android.com, and
  developer.apple.com could be reached. rfc-editor.org, ietf.org, iana.org,
  learn.microsoft.com, bls.gov, and every archive were refused. RFCs, the port registry,
  Microsoft Learn, and the ARPANET account were read as copies on GitHub; `refs.bib` says
  so for each.
- **Slide 1:** no G1 yet; the city street scene (s09) stands in.
- **Slide 9:** "about an hour later" is cut (its page could not be opened); the slide says
  the team "restarted." The G stopped the other computer. No picture (P27).
- **Slide 10:** "links rented from a provider" and "the internet is the largest WAN" are
  cut (no source). The PAN line is the course's wording, and the slide says so.
- **Slide 11:** "some calls and games" is cut (no source); the example is two laptops
  sharing a file.
- **Slide 17:** `ipcheck` is on the slide; `dec2bin` is reading-only, because two practice
  problems do not fit on one slide.
- **Slide 18:** the maker's part is "the first part," not the first half: a prefix can be
  24, 28, or 36 bits.
- **Slides 19 to 21:** added for the game: both ends must use the same port; the DHCP
  server keeps a list; a hand-typed address can clash; a device asks the DNS server named
  in its own settings; an old directory entry misleads everyone who asks.
- **Slide 21 and 31:** the plan has the phone look up the classmate's mail service. It
  does not: the phone looks up its own mail server, and that server finds the classmate's.
- **Slides 23 and 24:** the worked example is two slides: the settings listing, then
  `ping` and `nslookup`. The listings have the game's form. They are examples built from
  Microsoft's field names with documentation addresses, and the slides say so.
- **Slide 27, 28, 30:** CompTIA's three odd expansions are one exam tip on slide 30.
- **Slide 29:** POP3 "usually removes" mail from the server.
- **Slide 30:** adds "When a server offers SMTPS, POP3S, or IMAPS, use it." The ports are a
  table in the reading.
- **Slide 31:** the packet table has the game's columns. Its reading block explains Yes, No,
  and Only some, and why a capture at a server shows only what reached it.
- **Slide 33:** BLS figures from `bls-computer-it-occupations.yml` (accessed 2026-10-22);
  bls.gov could not be reached to re-check them. "What they do" has no source.
- **CyberLab link:** left out, because `cc-find-your-address` is not built.
- **Stated without a source:** "Billions of devices" (slide 5); that two devices with one
  address each miss some packets (reasoned from RFC 5227, which says only that problems
  follow); that a mail program may have a setting that leaves POP3 mail on the server.

**Open questions 1 to 7** follow the recommendations above. 8 and 9 belong to the game,
which is built.

**What the game uses that no slide teaches.** Its own page explains the clock and the top
mark. The mailbox look (messages held on the server) has no slide of its own; slide 29's
"stays on the server" covers it. The second try in `nslookup` is in slide 24's reading only.

**Images.** G1 (title), G2 (career), and the 1960s cabinet (slide 9, until photo P27 is
found) are in, from sheet `images/sheets/s14-l10-scenes.md`. The office network is a spare.

**Photos needed.**

| ID | Slide | Search terms | Licence needed |
|---|---|---|---|
| P27 | 9 | "Interface Message Processor" UCLA, or "IMP log 29 October 1969", Wikimedia Commons or UCLA's open-access collection | CC BY, CC BY-SA, CC0, or public domain; record the source and the creator |
