# Lecture 10 plan: How Networks Communicate: Addresses, Ports, and Protocols

Outline entry: `network-fundamentals` · teaches Tech+ **2.8**: basics of network
communication; network identifiers (IP address, MAC address, ports); basic network services
(secure web browsing, file transfer, email); networking models (client/server,
peer-to-peer); local area network (LAN); wide area network (WAN) · reinforces 1.2 (binary
and hex), 2.2 NIC, 3.3 email client · acronyms IP, TCP, TCP/IP, MAC, LAN, WAN, MAN, PAN,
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
   16; "Your turn" is the `octets` practice with each student's own numbers. It reuses
   Lecture 2's binary method and adds nothing new to it.
2. **Reading a computer's network settings** (find the IP address, the MAC address, the
   gateway, and the DNS server in `ipconfig /all`): method on slide 22, worked on slide 23
   from text output; its practice is in the reading and in the CyberLab companion.

The 23 acronyms are kept from becoming a list by giving each group one idea: sizes of
network (one slide), the three identifiers and their two helpers (one slide each, because
each is a concept), and the services (three concept slides, then **one table**, slide 29,
that holds the whole protocol family). The game practices the table.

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
| 17 | Your turn: your own address | `::: {.game kind="practice" problem="octet2bin"}` and `::: {.game kind="practice" problem="ipcheck"}`: write one octet in binary; find the part that makes an address invalid | - |
| 18 | A MAC address names the network card itself | Media access control (**MAC**) address: 12 hex digits (48 bits; Lecture 2's hex), such as `00-1A-2B-3C-4D-5E`, set by the maker of the NIC; the first half identifies the maker. It is used only inside the local network. The IP address is like a mailing address, which changes when you move; the MAC address is like a name on the device | D5 highlighted (device on this network) |
| 19 | A port number says which program gets the data | One device runs many network programs at once. Each conversation is labeled with a port number, 0 to 65,535. Servers listen on well-known ports: web pages on 80, secure web pages on 443. Written after the address: `192.168.1.24:443`. (A network port is a number, not Lecture 5's socket.) | D5 highlighted (program on that device) |
| 20 | DHCP gives your device its address | The Dynamic Host Configuration Protocol (**DHCP**): a new device asks "may I have an address?", and a DHCP server on the network lends it one for a set time, along with the other settings it needs. It is why you can join a network without typing numbers | D6a `net_helpers.py --part dhcp`, in the style of `device_talk.py` |
| 21 | DNS turns a name into an address | People remember names; packets need numbers. The Domain Name System (**DNS**) is the internet's directory: the device asks a DNS server "what is the address of this name?" and gets an IP address back. For the photo: the phone must first find the address of the classmate's mail service | D6b `net_helpers.py --part dns` |
| 22 | How to read a computer's network settings | 1. Open a command line (Lecture 8) and run `ipconfig /all` (Windows; `ifconfig` or `ip addr` on macOS and Linux). 2. Find the adapter that is connected. 3. Read four lines: Physical Address (MAC), IPv4 Address, Default Gateway (the way out of the local network; Lecture 11), DNS Servers. 4. Note whether DHCP is enabled | - |
| 23 | Worked example: one laptop's settings | The output of `ipconfig /all` as text in a code block, about twelve lines, with the four lines picked out one at a time in a `.steps` table: this laptop's MAC, its IP, who lent the address (DHCP), where it asks for names (DNS) | text in a code block |
| 24 | Discuss | "Your IP address shows websites roughly where you are, and your MAC address can show which device you are. Who can see each one? Does that change how you feel about joining public Wi-Fi?" | - |
| 25 | **Part 3: Services and Their Protocols** | Section slide | - |
| 26 | Secure web browsing: HTTP asks for a page; HTTPS asks in private | The Hypertext Transfer Protocol (**HTTP**): the browser (client) sends a request, the web server answers with the page. HTTP sends everything as readable text. **HTTPS** is HTTP inside an encrypted connection (HTTP Secure; CompTIA's list prints "over Secure Sockets Layer," the older name for today's TLS). Ports 80 and 443. What the padlock promises is Lecture 12 | D7 `request_response.py`: a browser and a server, with the same request readable and scrambled |
| 27 | File transfer: one plain protocol and two secure ones | The File Transfer Protocol (**FTP**) copies files to and from a server, in readable text, passwords included. **FTPS** is FTP inside the same encryption HTTPS uses (FTP Secure; CompTIA's list prints a different expansion). Secure Shell (**SSH**) is an encrypted connection for typing commands on a distant computer (Lecture 8's command line), and **SFTP**, the Secure File Transfer Protocol, moves files through SSH. FTPS and SFTP sound alike and are unrelated | - |
| 28 | Email: one protocol sends, another fetches | The Simple Mail Transfer Protocol (**SMTP**) sends mail from a client to a server, and from server to server. To read mail, the client (Lecture 9) fetches it one of two ways. Post Office Protocol (**POP**; version 3 is **POP3**): download the mail to this device, usually removing it from the server. **IMAP** (Internet Message Access Protocol; CompTIA prints "Internet Mail Access Protocol"): the mail stays on the server, so every device shows the same mailbox | D8 `mail_path.py`: sender's phone, two mail servers, receiver's phone, each hop labeled |
| 29 | The protocol family at a glance | One table: service · plain protocol · secure form · what it is for. Web: HTTP · HTTPS. File transfer: FTP · FTPS, SFTP (over SSH). Remote command line: (none taught) · SSH. Sending mail: SMTP · **SMTPS**. Fetching mail, download: POP3 · **POP3S**. Fetching mail, keep on server: IMAP · **IMAPS**. Rule: the secure form does the same job inside encryption; when a server offers it, use it. Port numbers for the whole table are in the reading | T |
| 30 | One photo, start to finish | The whole path on D8, built up in steps: the phone has an address from DHCP; DNS finds the mail server; the photo leaves as packets (TCP/IP) to that IP address and the mail port, by SMTPS; server to server by SMTP; the classmate's phone fetches it by IMAPS; on the last local network the packets reach the phone by its MAC address. Answers slide 5 | D8 in fragments |
| 31 | Play: Packet Post | `::: {.game kind="deliver"}`: address each message on a small network | - |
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

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.8 basics of network communication | 7, 8, 9, 25, 30 |
| 2.8 network identifiers: IP address | 14–17, 20–23, 30 |
| 2.8 network identifiers: MAC address | 14, 18, 22, 23, 30 |
| 2.8 network identifiers: ports | 14, 19, 26, 30 |
| 2.8 basic network services: secure web browsing | 26, 29 |
| 2.8 basic network services: file transfer | 27, 29 |
| 2.8 basic network services: email | 5, 28, 29, 30 |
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
  documentation for each field name it shows. The addresses are private or documentation
  ranges.
- Career: `bls-computer-it-occupations.yml` already has computer network architects;
  confirm the figures are current when the lecture is written.

## Interactive pieces

**Practice `octet2bin`** (`PROBLEMS.octet2bin` in `theme/games/practice.js`;
`tests/game-practice-l10.test.js`). Generated: an IPv4 address with one octet marked. The
student types that octet as 8 bits. Computed. Named mistakes: leading zeros dropped (fewer
than 8 digits), the bits reversed, a neighboring octet converted. The worked steps are
Lecture 2's own rows.

**Practice `ipcheck`** (same files). Generated: a dotted number that is a valid address, or
has exactly one fault: an octet above 255, three parts, or five. The student types the
position of the faulty part, or 0 if it is valid. Computed. Named mistakes: taking 255 as
invalid, taking 0 as invalid, and not counting the parts.

**Game `deliver`, "Packet Post"** (`theme/games/deliver.js`, `deliver.css`;
`tests/game-deliver.test.js`). One per lecture, on slide 31.
- *Generated per play:* a small network on one screen: five or six named devices with their
  IP and MAC addresses, a DNS table (names to addresses), and, for each server, the list of
  services it offers. Then eight messages, each a person's job in plain words: "Send this
  form, with a password in it, to the school site," "Read mail on this laptop and keep it
  in step with the phone."
- *The move:* the student addresses the envelope: the destination's IP address (found
  through the DNS table), the protocol, and, in "last step" rounds, the device on the local
  network that should accept a packet (by MAC) and the program that should get it (by
  port).
- *One clearly correct answer:* every answer is computed from the generated tables and
  slide 29's table: the job names the service; the server's list says which forms it
  offers; slide 29's rule ("when a server offers the secure form, use it") picks one.
  Rounds are built so that exactly one offered protocol fits.
- *Not given away:* jobs say what the person wants to do, never the protocol's name or
  the word "secure." Every wrong option is a named mistake: the sender's own address as the
  destination, the DNS server's address, a MAC address used for a device on another
  network, POP3 where the mailbox must stay in step, SFTP offered where the server only
  speaks FTPS. Options are the same form and length. "Always pick the one ending in S" is
  right about half the time, because wrong-job secure protocols are among the options and
  some servers offer only the plain form; the tests play that shortcut and "always the
  first address in the table" through thousands of games. A wrong address returns the
  packet to the sender and costs a stamp (three stamps a game); the explanation comes
  after the student commits.
- Game code and completion code as in `docs/games.md`.

**Lab widget:** none. The `homenet` widget in Lecture 11 shows which identifier each box
reads; this lecture only names the three.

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
but the vocabulary. The lecture borrows one thing from it: slide 23's `ipconfig /all`
listing is captured as text from this machine, so the slide and the lab show the same
output.

## Problem set

These slides supply the second half of set 5, `techplus_05_software_and_networks.json`:
25 questions plus two scenes with Ada, appended to Lecture 9's half. Matching pairs
identifiers with the questions they answer and protocols with their jobs; multiple choice
covers LAN vs. WAN, client/server vs. peer-to-peer, DHCP vs. DNS, POP3 vs. IMAP, FTPS vs.
SFTP, and reading a short `ipconfig` listing shown as text; numeric questions ask for an
octet in binary or the number of bits in an address; ordering puts the photo's path in
order; cloze covers the acronyms' expansions in their corrected forms. Scenes: Ada follows
a lost packet through the three identifiers before a "which identifier?" question; Ada
sets up a mail app and must choose between POP3 and IMAP before a paired question.
Once both halves exist, set 5 is complete (50).

## Open questions

1. **How many port numbers to teach.** Recommended: 80 and 443 on the slides (19, 26); the
   full table for slide 29's protocols in the reading and available to the problem set as
   harder questions. Tech+ 2.8 lists "ports" as an identifier and does not list numbers.
2. **The default gateway on slides 22 and 23.** It appears in every `ipconfig` listing, but
   routers are Lecture 11's (2.8 devices). Recommended: keep the line, describe it as "the
   way out of the local network," and add `2.8/devices/router` to this lecture's `previews`
   in `outline.yml` so the forward reference is recorded.
3. **Windows-first commands.** Recommended: `ipconfig /all` on the slides, with the macOS
   and Linux commands named once on slide 22 and shown in the reading.
4. **How much IPv6.** Recommended: two sentences on slide 15 and one `.more` block. The
   objective says "IP address" without a version, and every worked example is IPv4.
5. **The secure mail acronyms.** SMTPS, POP3S, and IMAPS are on CompTIA's acronym list but
   get only a table row here. Recommended: accept that; the game and the problem set give
   them their practice, and a slide each would turn Part 3 into a list.
