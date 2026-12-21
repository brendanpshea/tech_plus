# Lecture 14 plan: Network Storage, Virtualization, and the Cloud

Outline entry: `network-storage-and-cloud` · teaches Tech+ **2.3** local network storage
(network-attached storage (NAS), file server, cloud storage service) and **2.6**,
virtualization and cloud technologies: virtualization (hypervisor, guest operating
system), cloud concepts (PaaS, IaaS, SaaS), and deployment models (on premises, cloud,
hybrid) · reinforces 2.3 local storage (Lecture 4), 2.8 client/server, the server OS
type (Lecture 7), and servers as a device type (Lecture 1) · acronyms NAS, IaaS, PaaS,
SaaS, DaaS, vCPU, vRAM, vHDD, vNIC · history: from time-shared mainframes to PCs and
back again, and John McCarthy's 1961 idea of computing as a utility · ethics: the cloud
is a building: data center energy and water use, and whose laws apply to your data ·
career: cloud roles (no dedicated BLS occupation; O*NET's Computer Systems
Engineers/Architects). Backups to the cloud wait for Lecture 18; cloud vs. local
databases wait for Lecture 19.

The driving question, "When you save to the cloud, whose computer is your file actually
on?", is posed on slide 5 and answered on slide 21. The lecture's spine: **the cloud is
someone else's computers, shared by virtualization and rented by the layer.** Part 1
moves storage off your own computer and onto the network. Part 2 shows how one physical
computer becomes many. Part 3 shows what is rented, and who looks after each layer.

Two procedures get the method → worked example → practice treatment:
1. **Do these virtual machines fit on this host?** (add up each resource the guests
   need; leave room for the host; compare with what the host has): three guests on one
   server worked; `practice` problem `vmfit` gives each student their own numbers; the
   `hostfit` game extends it to two hosts.
2. **Which service model fits this need?** (ask what the client wants to look after
   themselves: nothing but their data, their application, or the whole operating
   system): three clients worked; the "who manages what" lab is the practice.

Two threads add depth without new procedures: **it is still client/server** (Lecture
10: your device asks, a server somewhere answers; only the owner of the server changed),
and **every layer rented is a layer you no longer control** (which sets up the ethics
slide and Lecture 18's backups).

Image sources: **E** existing, **D** drawn in code (`diagrams/`), **P** photo found by
a sub-agent, **G** generated pixel art, **T** a Markdown table on the slide. A dash means
text-only.

## Slides

| # | Slide (title states the takeaway) | Content | Image |
|---|---|---|---|
| 1 | **Network Storage, Virtualization, and the Cloud** | Title slide | G1 a data hall of server racks |
| 2 | Bell ringer | "Name one thing you used today that is stored on a computer you have never seen. How do you know it is still there?" | - |
| 3 | Where we left off | Recap of Lecture 13: four decisions for a small wireless network. Quick check: which do you change first on a new router, and why? Which band reaches farthest? (the default password, because it is public and controls everything; 2.4 GHz) | - |
| 4 | Learning outcomes | Compare a NAS, a file server, and a cloud storage service (2.3); explain what a hypervisor and a guest OS are (2.6); work out whether virtual machines fit on a host (2.6); compare SaaS, PaaS, and IaaS by who manages what (2.6); compare on-premises, cloud, and hybrid deployment (2.6) | - |
| 5 | Think about it | You save a photo "to the cloud". Write down where you think it is now, and who could switch that computer off. Answered on slide 21 | E prop `smartphone` |
| 6 | **Part 1: Storage on the Network** | Section slide | - |
| 7 | Local storage belongs to one computer; network storage is shared | Recap of Lecture 4: HDD, SSD, flash drive, each inside or plugged into one computer. Network storage is a drive that many computers reach over the network (Lecture 10's client/server: the laptop asks, the storage answers) | D1 `storage_places.py` |
| 8 | A NAS is a small box of drives that plugs into the network | Network-attached storage (NAS): one or more drives, a small computer, and an Ethernet port, built only to share files. It joins the router or switch (Lecture 11) and appears on each computer as a shared folder. Common in homes and small offices | P38 a small NAS with its drive bays |
| 9 | A file server is a full server that shares files, among other jobs | A file server is a server computer (Lecture 1) with a server OS (Lecture 7) that shares folders and controls who may open them (Lecture 8's permissions). It can do other jobs too, and it needs someone to look after it | E prop `server-rack` |
| 10 | A cloud storage service keeps your files in a provider's data center | You reach it over the internet, through an app or a browser. The provider owns the drives, keeps copies, and charges by the month or by the amount stored. Examples named from the research file | D1 highlighted (cloud) |
| 11 | Three places for shared files | Table: NAS · file server · cloud storage service, by where it sits, who looks after it, what it costs (once, or every month), whether it works when the internet is down, and whether it works away from the building | T |
| 12 | Discuss | "Where are your most important files right now: on a device you own, or on someone else's? If you had to move them all tomorrow, could you?" | - |
| 13 | **Part 2: Virtualization** | Section slide | - |
| 14 | Most servers sit mostly idle | One job per server was the old habit, and each one used a small share of its processor (figure only if the research supports one). Virtualization runs several computers on one set of hardware, so less is wasted | - |
| 15 | A hypervisor shares one computer among several virtual machines | The hypervisor is software that divides the host's real hardware and gives each virtual machine a share. Each virtual machine behaves like a separate computer and cannot see into the others. (Lecture 7: an OS shares hardware among apps; a hypervisor shares it among operating systems) | D2 `vm_stack.py` |
| 16 | Each virtual machine runs its own guest operating system | The guest OS is installed inside the virtual machine and believes it has a computer to itself. One host can run Windows and Linux guests side by side. The host is the real computer underneath | D2 `--highlight guest` |
| 17 | A virtual machine's parts are virtual, too | vCPU: a share of the host's processor. vRAM: a share of its memory. vHDD: a file on the host's storage that the guest sees as a drive. vNIC: a network card made of software, with its own MAC address (Lecture 10). Lecture 4's parts, one layer up | D3 `vm_parts.py` |
| 18 | How to check that virtual machines fit on a host | 1. Add up the guests' vRAM. 2. Add up their vHDD. 3. Add up their vCPUs. 4. Keep some of the host's memory and storage for the host itself (the course's rule, stated on the slide). 5. Every total must be no more than what is left | - |
| 19 | Worked example: three guests on one server | `.steps` table: a host with stated cores, RAM, and storage; a web server, a file server, and a test machine as guests; the totals fit for memory and processors but not for storage; the fix is a smaller vHDD or a second host | T `.steps` |
| 20 | Your turn: your own numbers | `::: {.game kind="practice" problem="vmfit"}` | practice |
| 21 | The cloud is someone else's computers | A cloud provider runs data centers full of hosts, divides them with hypervisors, and rents the pieces over the internet. Your photo is a file on a provider's storage, in one or more of its buildings, and usually in more than one copy. Answers slide 5 | P3 data center (existing photo) |
| 22 | Computing as a utility is a 1961 idea *(history)* | 1960s: one mainframe, many users at terminals, each given a slice of time (time-sharing). John McCarthy, 1961: computing might one day be sold like a public utility, as electricity is. 1980s: the PC puts the computer on your desk. 2000s: fast networks and virtualization send it back to a shared building (quote, date, and place to be confirmed in the research file) | G2 a 1960s mainframe room with terminals, no people |
| 23 | **Part 3: Renting the Cloud** | Section slide | - |
| 24 | Every service is a stack of layers, and someone manages each one | Bottom to top: the building and hardware; virtualization; the operating system; the platform (the tools an application runs on); the application; your data. On premises, you manage all of them | D4 `who_manages.py --model onprem` |
| 25 | IaaS, PaaS, SaaS: how many layers you rent | Infrastructure as a Service (IaaS): you rent virtual machines and manage the OS and everything above. Platform as a Service (PaaS): you bring your application; the provider runs the OS and the platform. Software as a Service (SaaS): you use a finished application and manage only your data and settings | D4 `who_manages.py` (all four columns) |
| 26 | You have used all three, mostly SaaS | Examples for each model from the research file (web mail and online office suites as SaaS; a virtual server as IaaS; a service that runs your code as PaaS). Desktop as a Service (DaaS): a whole desktop, rented and reached over the network; one more thing sold "as a service" | T |
| 27 | How to choose a service model | Ask what the client wants to look after. Only their data: SaaS. Their own application, but no servers: PaaS. Their own operating system and software: IaaS. The hardware too: on premises | - |
| 28 | Worked examples: three clients | `.steps` tables: a dentist's office that needs email and calendars (SaaS); a student team with a web app and no wish to patch servers (PaaS); a company that must run an old program on a particular OS version (IaaS) | T `.steps` |
| 29 | Try it: who manages what? | `::: {.lab kind="sorter" set="cloud"}` (or a new kind; see Interactive pieces): drag each layer to "you" or "the provider" for a named model | lab |
| 30 | On premises, cloud, or hybrid | Deployment models: on premises (your hardware, your building); cloud (the provider's); hybrid (some of each, working together, for example patient records kept on premises and email in the cloud). Trade-offs: cost up front vs. every month, control, who fixes it, what happens when the internet is down | D5 `deployment.py` |
| 31 | The cloud is a building *(ethics)* | Data centers use electricity and, for cooling, water; the figures and their sources come from the research file. A data center stands in one country, so that country's laws reach the data in it, whatever country the customer is in. Renting a layer hands over control of it | P a data center's cooling plant (optional) |
| 32 | Discuss | "A data center is planned near your town. It brings some jobs and uses a lot of power and water. Who should decide whether it is built, and what would you want to know first?" | - |
| 33 | Play: Fit the Guests | `::: {.game kind="hostfit"}` | game |
| 34 | Career spotlight: cloud roles | There is no single "cloud" occupation in the BLS handbook; O*NET's Computer Systems Engineers/Architects is the nearest. Tasks, education, pay, and outlook, with that scope stated (research file) | G3 cloud engineer at a console in a data hall |
| 35 | Exit ticket | One thing learned; one thing still muddy | - |
| 36 | Coming up next | Lecture 15: Talking to Computers: Programming Languages. "Why are there hundreds of programming languages instead of one?" | E prop `laptop` |
| 37 | **Review** | Section slide | - |
| 38–39 | Glossary | Network storage, NAS, file server, cloud storage service, data center · virtualization, host, hypervisor, virtual machine, guest OS, vCPU, vRAM, vHDD, vNIC · cloud, IaaS, PaaS, SaaS, DaaS, on premises, hybrid, time-sharing | - |
| 40 | References | | - |
| 41 | Image credits | | - |

41 slides as numbered. To reach 40, slides 15 and 16 can merge (one diagram, built in
two steps).

Reading-only checks (`{.check .reading-only}`), not in the table: after slide 11, "The
internet is down. Which of the three can the office still reach?" (the NAS and the file
server); after slide 17, "A guest's vHDD is 200 GB. Where is it really?" (a file on the
host's storage); after slide 28, "You use a web mail site. Who updates the mail
software?" (the provider: SaaS).

Reading-version `.more` blocks: a NAS is not a backup by itself (points to Lecture 18);
drives working together in a NAS, in one sentence, without RAID levels; type 1 and type
2 hypervisors, with one example of each, if the research supports it; why a provider can
give guests more vCPUs than the host has cores, and why the course's fit rule does not;
containers, by name only; public, private, and community clouds, which are not Tech+
deployment models; what "regions" are, and why your file is in more than one; the
shared-responsibility idea in a provider's own words; the full time-sharing story;
and the "Go further" note in the CyberLab section below.

## Tech+ coverage

| Objective item | Slides |
|---|---|
| 2.3 local network storage: network-attached storage (NAS) | 7, 8, 11 |
| 2.3 local network storage: file server | 7, 9, 11 |
| 2.3 local network storage: cloud storage service | 10, 11, 21 |
| 2.6 virtualization: hypervisor | 15, 17, 18, 21 |
| 2.6 virtualization: guest operating system (OS) | 16, 17, 19 |
| 2.6 cloud concepts: Platform as a Service (PaaS) | 25–29 |
| 2.6 cloud concepts: Infrastructure as a Service (IaaS) | 25–29 |
| 2.6 cloud concepts: Software as a Service (SaaS) | 25–29 |
| 2.6 deployment models: on premises | 24, 27, 30 |
| 2.6 deployment models: cloud | 21, 30 |
| 2.6 deployment models: hybrid | 30 |
| Reinforces 2.3 local storage · 2.8 client/server · 3.2 server OS type · 2.1 servers | 7, 17 · 7, 21 · 9, 16 · 9, 14 |

Acronyms by slide: NAS 8 · vCPU 17 · vRAM 17 · vHDD 17 · vNIC 17 · IaaS 25 · PaaS 25 ·
SaaS 25 · DaaS 26. (VM, for virtual machine, isn't on CompTIA's list; the slides write
"virtual machine" in full.)

## Image work

**Existing (E):** props `server-rack`, `smartphone`, `laptop`, `ssd`, `router`,
`desktop-tower`; photo `P3-data-center` (slide 21).

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | Where a file can live: inside the laptop, on a NAS in the same building, on a file server in the same building, in a provider's data center across the internet. One strip, with a `--highlight` option | new `storage_places.py` |
| D2 | One host as a stack: hardware, hypervisor, then three virtual machines side by side, each with a guest OS and an app. `--highlight` for hypervisor and guest | new `vm_stack.py` |
| D3 | A virtual machine's parts beside the real ones: CPU and vCPU, RAM and vRAM, drive and vHDD (drawn as a file), NIC and vNIC | new `vm_parts.py` |
| D4 | "Who manages what": the six layers as rows, and on premises, IaaS, PaaS, SaaS as columns, each cell colored "you" or "the provider". `--model` draws one column | new `who_manages.py` |
| D5 | Three deployment models: a building, a cloud provider, and both linked | new `deployment.py` |

**Photos (P):** **P38**, a small NAS with its drive bays open or visible (free license,
credit file). Optional: a data center's cooling equipment for slide 31. P3 already
exists.

**Generated (G):** **G1**, a data hall with rows of racks, literal, no text, no people.
**G2**, a 1960s mainframe room with terminals, literal, no people (history scenes
contain none), no text. **G3**, a cloud engineer at a console in a data hall, literal,
no text. If a metaphor image is wanted for virtualization (the style guide allows one
for an invisible idea), it is one building divided into separate apartments; default is
D2 with no metaphor.

**Data (research files):**
- `curriculum/data/network-storage.yml`: definitions of NAS and file server from a
  maker and a standards or vendor glossary; what a cloud storage service is; two or
  three current examples of each, with dates accessed.
- `curriculum/data/virtualization.yml`: definitions of hypervisor, host, guest OS, and
  virtual machine (a vendor's documentation and NIST, if it has them); what vCPU, vRAM,
  vHDD, and vNIC are; any sourced figure for how idle unvirtualized servers were; type 1
  and type 2, for the `.more` block.
- `curriculum/data/cloud-models.yml`: NIST SP 800-145's definitions of SaaS, PaaS, and
  IaaS and of the deployment models, quoted exactly; how NIST's four deployment models
  map onto CompTIA's three; a definition of DaaS; one current example of each model.
- `curriculum/data/utility-computing.yml`: McCarthy's 1961 remark: its wording, the
  occasion, and the source; time-sharing's dates and one system by name.
- `curriculum/data/data-center-footprint.yml`: electricity and water use from primary
  sources (an energy agency, a national laboratory), each with its year and scope; one
  sourced case on which country's law applies to stored data.
- `curriculum/data/onet-computer-systems-engineers.yml`: tasks, education, pay, and
  outlook, the date accessed, and a note on why this occupation stands in for "cloud".

## Interactive pieces

**Practice `vmfit`** (slide 20): an entry in `PROBLEMS` in `theme/games/practice.js`;
tests in `tests/game-practice-l14.test.js`.
- *Generated:* a host (cores, RAM in GB, storage in GB or TB) and three or four guests,
  each with vCPUs, vRAM, and vHDD. Units mix GB and TB so Lecture 3's conversion is
  needed once.
- *Question:* "How many GB of the host's memory are left after these guests and the
  host's own share?" or, in the second form, "Which resource runs out first?" answered
  by typing the shortfall in GB. The student types a number, so nothing is picked from.
- *Computed* from the generated values by slide 18's steps, including the host's own
  share. The steps shown are the slide's Step | Work rows.
- *Mistakes with notes:* forgot the host's share; added vHDD in TB to GB without
  converting; counted only the largest guest; subtracted in the wrong direction.

**Game `hostfit`, "Fit the Guests"** (slide 33): `theme/games/hostfit.js`,
`hostfit.css`, `tests/game-hostfit.test.js`.
- *Generated per play:* two hosts of different sizes and six to eight guests, each with
  vCPU, vRAM, and vHDD, drawn from the game code. The student places guests on host A or
  host B, or leaves one out when not all can fit. Meters for each host fill as guests
  are placed.
- *How the answer is computed:* a placement is valid when every total on each host is
  within slide 18's rule. The game searches all placements (the sets are small) to find
  the most guests that can be placed, so the target is computed, never written by hand.
- *Rule 1:* each puzzle is generated so that the best count is reachable and the tight
  resource differs between hosts (memory on one, storage on the other). Totals miss or
  meet a limit by a clear margin, so rounding never decides.
- *Rule 2:* the student commits a whole placement with "Power on". A host that is over
  on any resource fails to start its last guest, which costs a star; trying placements
  one by one is not free. The shortcuts "fill the bigger host first" and "sort by memory
  only" are recorded as `traps` and must reach the best count in only about half of the
  generated puzzles. The explanation (which resource ran out, and the sum) comes after
  "Power on".
- *Mastery:* three puzzles, at least seven of nine stars.

**Lab, "Who manages what?"** (slide 29). Preferred: extend the existing `sorter` lab
(`theme/labs/sorter.js`, `tests/lab-sorter.test.js`) with a data set, used as
`::: {.lab kind="sorter" set="cloud" model="paas"}`. The student drags the six layers of
slide 24 into "you manage" or "the provider manages" for the named model, and can switch
model to watch the line move. The key is D4's table, which is slide 25. If the sorter's
code is tied to Lecture 1's four IPOS bins, a new kind `layers` (`theme/labs/layers.js`,
`tests/lab-layers.test.js`) does the same job. A lab is for exploring: no score, no code.

**Help Desk ticket:** none. This lecture does not list 1.4 under `reinforces`.

## CyberLab companion (optional, outside the lecture)

No lab. One `.more` note in the reading's "Go further" block: a CyberLab machine is a
guest operating system running in a browser tab, on a host (the student's own computer)
that keeps working normally beside it, and each machine has its own virtual network
card. The note carries a caveat: CyberLab's engine is not a hypervisor in this
lecture's sense. It runs Linux compiled to WebAssembly, or emulates a processor, and
does not divide the real hardware among guests. The lecture does not depend on it, and
no slide links to it.

## Problem set

These slides supply the second half of set 7, `techplus_07_wireless_and_cloud.json`,
after Lecture 13's half: 25 questions plus two scenes with Ada. Once both halves exist,
set 7 is complete (50).
Matching pairs vCPU, vRAM, vHDD, and vNIC with the real parts, and each service model
with what the customer manages; ordering puts the layers of the stack from bottom to
top, and the models from most to least managed by the customer; multiple choice covers
NAS vs. file server vs. cloud storage scenarios, host vs. guest vs. hypervisor, "which
service model?" clients, and on premises vs. cloud vs. hybrid; a numeric fit question
reuses `vmfit` with fixed numbers and Lecture 3's units; cloze covers the definitions.
Scenes: (1) Ada finds an office keeping its only copy of everything on one desktop, and
weighs a NAS against a cloud storage service, before a paired comparison question;
(2) Ada opens a host's console and sees three guests running on it, before a "which is
the host, which is the guest?" question.

## Open questions

1. **The host's own share in the fit rule.** Real hypervisors can promise more vCPUs
   and memory than the host has; our rule forbids it. Recommended: a simple course rule
   ("keep a stated amount for the host; never promise more than is left"), marked as the
   course's own, with overcommitting explained in a `.more` block.
2. **Sorter or new lab kind?** Recommended: read `sorter.js` when the lecture is built
   and extend it only if that is a data change; otherwise write `layers`.
3. **DaaS.** It is on the acronym list but not in 2.6. Recommended: one line on slide
   26 and a glossary entry, and no place in the game or the lab.
4. **Named examples of SaaS, PaaS, and IaaS.** Products change and some blur the lines.
   Recommended: two examples per model at most, chosen from the research file, dated,
   and kept out of the problem set's answers.
5. **Footprint figures on the ethics slide.** They vary widely by source and year.
   Recommended: at most two figures, each with its year and scope on the slide, and none
   if only secondary sources can be opened.
