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
Engineers/Architects). Backups to the cloud wait for Lecture 19; cloud vs. local
databases wait for Lecture 20.

The driving question, "When you save to the cloud, whose computer is your file actually
on?", is posed on slide 5 and answered on slide 20. The lecture's spine: **the cloud is
someone else's computers, shared by virtualization and rented by the layer.** Part 1
moves storage off your own computer and onto the network. Part 2 shows how one physical
computer becomes many. Part 3 shows what is rented, and who looks after each layer.

Two procedures get the method → worked example → practice treatment:
1. **Do these virtual machines fit on this host?** (add up each resource the guests
   need; leave room for the host; compare with what the host has): three guests on one
   server worked; `practice` problem `vmfit` gives each student their own numbers.
2. **Which service model fits this need?** (ask what the client wants to look after
   themselves: nothing but their data, their application, or the whole operating
   system): three clients worked.

Both come together in the game "Move the Office to the Cloud, or Not" (slide 31): each
student decides, for a small office's five or six workloads, what stays on premises (on
a host they must size by procedure 1) and what is rented (by procedure 2), then watches
a year of events test the plan. It replaces the first draft's packing game, "Fit the
Guests", and its "who manages what" sorter lab, which were each one rule applied over
and over (`docs/games.md`, "A game takes 5 to 15 minutes and leaves room to explore").

Two threads add depth without new procedures: **it is still client/server** (Lecture
10: your device asks, a server somewhere answers; only the owner of the server changed),
and **every layer rented is a layer you no longer control** (which sets up the ethics
slide and Lecture 19's backups).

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
| 5 | Think about it | You save a photo "to the cloud". Write down where you think it is now, and who could switch that computer off. Answered on slide 20 | E prop `smartphone` |
| 6 | **Part 1: Storage on the Network** | Section slide | - |
| 7 | Local storage belongs to one computer; network storage is shared | Recap of Lecture 4: HDD, SSD, flash drive, each inside or plugged into one computer. Network storage is a drive that many computers reach over the network (Lecture 10's client/server: the laptop asks, the storage answers) | D1 `storage_places.py` |
| 8 | A NAS is a small box of drives that plugs into the network | Network-attached storage (NAS): one or more drives, a small computer, and an Ethernet port, built only to share files. It joins the router or switch (Lecture 11) and appears on each computer as a shared folder. Common in homes and small offices | P38 a small NAS with its drive bays |
| 9 | A file server is a full server that shares files, among other jobs | A file server is a server computer (Lecture 1) with a server OS (Lecture 7) that shares folders and controls who may open them (Lecture 8's permissions). It can do other jobs too, and it needs someone to look after it | E prop `server-rack` |
| 10 | A cloud storage service keeps your files in a provider's data center | You reach it over the internet, through an app or a browser. The provider owns the drives, keeps copies, and charges by the month or by the amount stored. Examples named from the research file | D1 highlighted (cloud) |
| 11 | Three places for shared files | Table: NAS · file server · cloud storage service, by where it sits, who looks after it, what it costs (once, or every month), whether it works when the internet is down, whether it works away from the building, and what happens when a drive fails (yours to replace, and the files are gone unless a second copy exists; or the provider's problem, with its copies) | T |
| 12 | Discuss | "Where are your most important files right now: on a device you own, or on someone else's? If you had to move them all tomorrow, could you?" | - |
| 13 | **Part 2: Virtualization** | Section slide | - |
| 14 | Most servers sit mostly idle | One job per server was the old habit, and each one used a small share of its processor (figure only if the research supports one). Virtualization runs several computers on one set of hardware, so less is wasted | - |
| 15 | A hypervisor shares one computer among several guests | The hypervisor is software that divides the host's real hardware and gives each virtual machine a share. The host is the real computer underneath. Each virtual machine runs its own guest operating system, which believes it has a computer to itself and cannot see into the others; one host can run Windows and Linux guests side by side. (Lecture 7: an OS shares hardware among apps; a hypervisor shares it among operating systems) | D2 `vm_stack.py`, built in two steps: hypervisor, then guests |
| 16 | A virtual machine's parts are virtual, too | vCPU: a share of the host's processor. vRAM: a share of its memory. vHDD: a file on the host's storage that the guest sees as a drive. vNIC: a network card made of software, with its own MAC address (Lecture 10). Lecture 4's parts, one layer up | D3 `vm_parts.py` |
| 17 | How to check that virtual machines fit on a host | 1. Add up the guests' vRAM. 2. Add up their vHDD. 3. Add up their vCPUs. 4. Keep some of the host's memory and storage for the host itself (the course's rule, stated on the slide). 5. Every total must be no more than what is left | - |
| 18 | Worked example: three guests on one server | `.steps` table: a host with stated cores, RAM, and storage; a web server, a file server, and a test machine as guests; the totals fit for memory and processors but not for storage; the fix is a smaller vHDD or a second host | T `.steps` |
| 19 | Your turn: your own numbers | `::: {.game kind="practice" problem="vmfit"}` | practice |
| 20 | The cloud is someone else's computers | A cloud provider runs data centers full of hosts, divides them with hypervisors, and rents the pieces over the internet. Your photo is a file on a provider's storage, in one or more of its buildings, and usually in more than one copy. Answers slide 5 | P3 data center (existing photo) |
| 21 | Computing as a utility is a 1961 idea *(history)* | 1960s: one mainframe, many users at terminals, each given a slice of time (time-sharing). John McCarthy, 1961: computing might one day be sold like a public utility, as electricity is. 1980s: the PC puts the computer on your desk. 2000s: fast networks and virtualization send it back to a shared building (quote, date, and place to be confirmed in the research file) | G2 a 1960s mainframe room with terminals, no people |
| 22 | **Part 3: Renting the Cloud** | Section slide | - |
| 23 | Every service is a stack of layers, and someone manages each one | Bottom to top: the building and hardware; virtualization; the operating system; the platform (the tools an application runs on); the application; your data. On premises, you manage all of them. Managing a layer means the hours are yours: installing it, updating it, fixing it when it stops | D4 `who_manages.py --model onprem` |
| 24 | IaaS, PaaS, SaaS: how many layers you rent | Infrastructure as a Service (IaaS): you rent virtual machines and manage the OS and everything above. Platform as a Service (PaaS): you bring your application; the provider runs the OS and the platform. Software as a Service (SaaS): you use a finished application and manage only your data and settings | D4 `who_manages.py` (all four columns) |
| 25 | You have used all three, mostly SaaS | Examples for each model from the research file (web mail and online office suites as SaaS; a virtual server as IaaS; a service that runs your code as PaaS). Desktop as a Service (DaaS): a whole desktop, rented and reached over the network; one more thing sold "as a service" | T |
| 26 | How to choose a service model | Ask what the client wants to look after. Only their data: SaaS. Their own application, but no servers: PaaS. Their own operating system and software: IaaS. The hardware too: on premises | - |
| 27 | Worked examples: three clients | `.steps` tables: a dentist's office that needs email and calendars (SaaS); a student team with a web app and no wish to patch servers (PaaS); a company that must run an old program on a particular OS version (IaaS, or on premises: a SaaS product is the version the provider runs, not the one you need) | T `.steps` |
| 28 | On premises, cloud, or hybrid | Deployment models: on premises (your hardware, your building); cloud (the provider's); hybrid (some of each, working together, for example patient records kept on premises and email in the cloud). Table of trade-offs: cost (bought once, or rented every month at a price the provider sets); control; whose hours; the day the internet is down (cloud services cannot be reached; on-premises ones work inside the building); working away from the building; growth (rented capacity can be made larger or smaller in minutes; your own host is the size you bought); and where the data is kept, which some rules and some clients fix | D5 `deployment.py` |
| 29 | The cloud is a building *(ethics)* | Data centers use electricity and, for cooling, water; the figures and their sources come from the research file. A data center stands in one country, so that country's laws reach the data in it, whatever country the customer is in. Renting a layer hands over control of it | P a data center's cooling plant (optional) |
| 30 | Discuss | "A data center is planned near your town. It brings some jobs and uses a lot of power and water. Who should decide whether it is built, and what would you want to know first?" | - |
| 31 | Play: Move the Office to the Cloud, or Not | `::: {.game kind="relocate"}`. In class: about 5 minutes to read the office and place the first two or three workloads; pairs may share a screen and one game code. Homework: finish the plan, run the year, revise, and hand in the completion code of the best run | game |
| 32 | Career spotlight: cloud roles | There is no single "cloud" occupation in the BLS handbook; O*NET's Computer Systems Engineers/Architects is the nearest. Tasks, education, pay, and outlook, with that scope stated (research file) | G3 cloud engineer at a console in a data hall |
| 33 | Exit ticket | One thing learned; one thing still muddy | - |
| 34 | Coming up next | Lecture 15: How AI Works, and When to Trust It. "An AI can write your essay, your email, or your code. How would you know when it's wrong?" | E prop `laptop` |
| 35 | **Review** | Section slide | - |
| 36–37 | Glossary | Network storage, NAS, file server, cloud storage service, data center · virtualization, host, hypervisor, virtual machine, guest OS, vCPU, vRAM, vHDD, vNIC · cloud, IaaS, PaaS, SaaS, DaaS, on premises, hybrid, time-sharing | - |
| 38 | References | | - |
| 39 | Image credits | | - |

39 slides. The first draft had 41: the hypervisor and guest OS slides are now one
(slide 15, one diagram built in two steps), and the "who manages what" lab's slide is
gone (D4 stays on slides 23 and 24, and the game's log speaks in its terms).

Reading-only checks (`{.check .reading-only}`), not in the table: after slide 11, "The
internet is down. Which of the three can the office still reach?" (the NAS and the file
server); after slide 16, "A guest's vHDD is 200 GB. Where is it really?" (a file on the
host's storage); after slide 27, "You use a web mail site. Who updates the mail
software?" (the provider: SaaS).

Reading-version `.more` blocks: a NAS is not a backup by itself (points to Lecture 19);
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
| 2.3 local network storage: network-attached storage (NAS) | 7, 8, 11, 31 |
| 2.3 local network storage: file server | 7, 9, 11, 31 |
| 2.3 local network storage: cloud storage service | 10, 11, 20, 31 |
| 2.6 virtualization: hypervisor | 15, 16, 17, 20 |
| 2.6 virtualization: guest operating system (OS) | 15, 16, 18, 31 |
| 2.6 cloud concepts: Platform as a Service (PaaS) | 24–27, 31 |
| 2.6 cloud concepts: Infrastructure as a Service (IaaS) | 24–27, 31 |
| 2.6 cloud concepts: Software as a Service (SaaS) | 24–27, 31 |
| 2.6 deployment models: on premises | 23, 26, 28, 31 |
| 2.6 deployment models: cloud | 20, 28, 31 |
| 2.6 deployment models: hybrid | 28, 31 |
| Reinforces 2.3 local storage · 2.8 client/server · 3.2 server OS type · 2.1 servers | 7, 16 · 7, 20 · 9, 15 · 9, 14 |

Acronyms by slide: NAS 8 · vCPU 16 · vRAM 16 · vHDD 16 · vNIC 16 · IaaS 24 · PaaS 24 ·
SaaS 24 · DaaS 25. (VM, for virtual machine, isn't on CompTIA's list; the slides write
"virtual machine" in full.)

## Image work

**Existing (E):** props `server-rack`, `smartphone`, `laptop`, `ssd`, `router`,
`desktop-tower`; photo `P3-data-center` (slide 20).

**Drawn in code (D):**

| ID | What | Needs |
|---|---|---|
| D1 | Where a file can live: inside the laptop, on a NAS in the same building, on a file server in the same building, in a provider's data center across the internet. One strip, with a `--highlight` option | new `storage_places.py` |
| D2 | One host as a stack: hardware, hypervisor, then three virtual machines side by side, each with a guest OS and an app. `--highlight` for hypervisor and guest | new `vm_stack.py` |
| D3 | A virtual machine's parts beside the real ones: CPU and vCPU, RAM and vRAM, drive and vHDD (drawn as a file), NIC and vNIC | new `vm_parts.py` |
| D4 | "Who manages what": the six layers as rows, and on premises, IaaS, PaaS, SaaS as columns, each cell colored "you" or "the provider". `--model` draws one column | new `who_manages.py` |
| D5 | Three deployment models: a building, a cloud provider, and both linked | new `deployment.py` |

**Photos (P):** **P38**, a small NAS with its drive bays open or visible (free license,
credit file). Optional: a data center's cooling equipment for slide 29. P3 already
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

**Practice `vmfit`** (slide 19): an entry in `PROBLEMS` in `theme/games/practice.js`;
tests in `tests/game-practice-l14.test.js`.
- *Generated:* a host (cores, RAM in GB, storage in GB or TB) and three or four guests,
  each with vCPUs, vRAM, and vHDD. Units mix GB and TB so Lecture 3's conversion is
  needed once.
- *Question:* "How many GB of the host's memory are left after these guests and the
  host's own share?" or, in the second form, "Which resource runs out first?" answered
  by typing the shortfall in GB. The student types a number, so nothing is picked from.
- *Computed* from the generated values by slide 17's steps, including the host's own
  share. The steps shown are the slide's Step | Work rows.
- *Mistakes with notes:* forgot the host's share; added vHDD in TB to GB without
  converting; counted only the largest guest; subtracted in the wrong direction.
- *Not a repeat:* Lecture 3's "How many fit?" divides one space by one size, and Lecture
  4's "Build It for the Client" matches RAM to one client. `vmfit` sums three resources
  over several guests and keeps a share back for the host; no existing problem does that.

**Game `relocate`, "Move the Office to the Cloud, or Not"** (slide 31):
`theme/games/relocate.js`, `relocate.css`, `tests/game-relocate.test.js`. A build, run,
revise game on the shared shell `theme/games/run.js` (setup, seeded events, log, score,
run counter, completion code). It replaces the first draft's `hostfit` packing game and
its "who manages what" sorter lab.

*Prototype, 2026-12-21.* Built with the game kit (`docs/games.md`, "Building a run game")
and on the unlinked page `prototypes.qmd`. It scores in stars, not points. Data on
premises with no second copy counts as work at risk in every year, and since 2026-12-27 a
member of staff gives only one hour a month to servers, so the owner's hours decide a star
on most game codes. A simulated first-time reader then got every star on the second plan of
each of two games (about 10 minutes, then 5). Cut from the design: the design workstation
store, the IaaS size choice. Not on a slide yet: the host's own share (8 GB, 200 GB), the
hours for updates and restores, per-person and per-100 GB prices. Not yet timed with a
real student.

- *The setting.* The small office of the Lecture 7 to 14 games. Everything the office
  runs is on one old desktop under a desk, and the owner wants it sorted out this year.
  The student is the person the owner asked for a plan. The game explains its own
  setting; nothing is carried over from another game.

- *What the student sets up.* For each of five or six workloads, one place:
  - **On premises, as a guest on the office's own host.** The student also buys the
    host: one of three on a shelf, each with cores, RAM, storage, and a price. The
    guests must fit by slide 17's rule, with the host's own share kept back; meters show
    the totals as guests are added.
  - **IaaS:** a rented virtual machine of a chosen size. The office still manages the
    OS and everything above it (slide 24).
  - **PaaS:** offered only for workloads that are the office's own application (the
    website), as slide 26 says.
  - **SaaS:** offered where a finished product does the job (email, the accounts
    program in most codes).
  - For workloads that are files (shared files, the backup copies): a **NAS**, a **file
    server** (a guest on the host), or a **cloud storage service** (slides 8 to 11).
  Each choice shows what slides 11, 23, 24, and 28 say about it: the price once, the
  price each month, the hours a month it takes and whose they are, whether it works when
  the internet is down, whether it works away from the building, and where the data is
  kept. One more switch, for anything on premises: pay for a second copy kept somewhere
  else, or not (slide 11's last row).

- *Generated per game code:* the workloads (five or six from: shared files, email, the
  accounts program, the website, a design workstation's project store, the backup
  copies), each with its size (vCPU, vRAM, vHDD if run as a guest; GB if stored), how
  many people use it and from where, and sometimes a rule (client records must stay in
  the building; the accounts program must run on one particular OS version, which rules
  out SaaS, as on slide 27); the office's facts (people, how many work from home some
  weeks, how many hours a month the owner can give, whether one staff member can look
  after a server); the year's budget; the three hosts and all prices, drawn so that
  options differ by at least 20%; and the year's event list.

- *The year: events,* ten per run, drawn from this pool. Each is traced to a slide.

  | Event | What decides it | Slide |
  |---|---|---|
  | January: the first bills | Bought once or rented every month; the host's price | 11, 28 |
  | The host is switched on | Do the guests fit, with the host's share kept back | 17, 18 |
  | A drive fails | Yours to replace, and files lost unless a second copy exists; or the provider's problem | 10, 11 |
  | Update day for every operating system you manage | Hours for each OS on premises and on IaaS; none for PaaS and SaaS | 23, 24 |
  | The staff member who looks after the server leaves | Every layer you manage now needs the owner's hours | 9, 23 |
  | The internet is down for a day | Cloud services cannot be reached; on-premises files and programs work in the building, though email to and from outside waits | 11, 28 |
  | Two people work from home for a month | What can be reached away from the building | 11, 28 |
  | A busy week for the website | Rented capacity can grow; your own host is the size you bought | 28 |
  | The office hires three people | More seats, more storage, a larger guest: does it still fit | 17, 28 |
  | The provider raises its price | Everything rented by the month costs more | 28 |
  | A client asks where their records are kept | On premises, or a provider's data center in a stated country; the rule, if the code has one | 20, 28, 29 |
  | The accounts program's maker ends the old version | SaaS customers are moved to the new one; on premises and IaaS choose when | 24, 27 |

- *The judge.* `judge(plan, events)` is a pure function that adds up three things over
  the year, each event giving its share: **work lost** (person-days when someone could
  not do their job, and any files gone), **the owner's hours** against the hours the
  owner has, and **cost** against the budget. A broken rule about where data is kept is
  work lost in full for that workload. The score is out of 12: one point for each of the
  ten events that passes with no work lost, one for ending within the budget, one for
  ending within the owner's hours. Every reason in the log is a sentence from a slide.

- *Trade-offs.*
  - **Control against effort** (slides 23, 24): on premises and IaaS let the office
    choose versions, places, and timing, and each layer managed costs hours every month
    and more on update day and when the staff member leaves.
  - **Monthly cost against buying hardware** (slides 11, 28): the host is one large
    bill and then little; rented services start small, and grow with people and with the
    price rise.
  - **The cloud against the day the internet is down** (slides 11, 28), and its mirror,
    on premises against the month people work from home.
  So no extreme scores best. "Everything SaaS" loses the internet-down day, breaks the
  data rule or the OS-version rule where the code has one, and goes over budget after
  the hire and the price rise. "Everything on the biggest host" passes the fit, then
  runs out of the owner's hours and fails the work-from-home month and the busy week.
  "The cheapest of each" leaves no second copy when the drive fails. A hybrid plan is
  best in most codes, but the generator also makes codes where the best plan is nearly
  all cloud (no data rule, nobody to look after a server) or nearly all on premises (a
  strict data rule, poor internet), so "hybrid" is not a rule of thumb either.

- *What the first run usually gets wrong,* and what the log says. Most first plans send
  everything to the cloud, or buy the middle host without adding up the guests. The log
  reports what happened in the lecture's words and does not name the change: "March 4.
  The host would not start the file server guest. The guests ask for 40 GB of memory,
  and 28 GB is left after the host's own share." "June 12. The internet was down all
  day. Shared files, email, and the accounts program could not be reached. Six people
  lost a day." "September. Nobody in the office manages the operating system on the
  rented virtual machine now. Its updates took nine of the owner's hours."

- *Length.* Reading the office and its workloads: 2 to 3 minutes. First plan: 5 minutes
  (six workloads, a host to size). First run and its log: 2 minutes. Two revisions with
  reruns: 2 minutes each. About 13 minutes for a first play, inside 5 to 15; five
  workloads in the first version if timing with first-time players shows it runs over.
  *Mastery handed in:* the completion code of a run scoring at least 11 of 12. The code
  carries the best run and the number of runs.

- *Tests.* (1) For every game code in a large sample, a search over all plans (at most
  a few thousand: five places per workload, three hosts, the second-copy switch) finds
  one that scores 12. (2) Shortcut plans are played over thousands of codes and must
  average clearly below full: everything SaaS where offered; everything on the biggest
  host; the cheapest option for each workload; the same plan as the worked examples on
  slide 27; "half and half" by list order. None may reach 11 in more than a small share
  of codes. (3) The best plan is hybrid in most codes but not all, checked as a share.
  (4) Prices and sizes keep the 20% gap, so rounding never decides the fit, the budget,
  or the hours. (5) Every log sentence maps to a slide number in a table the test reads.
  (6) `fits()`, `hours()`, `cost()`, and `judge()` are pure and tested directly; `fits()`
  shares its code with the `vmfit` practice problem.

- *How it keeps the two rules.* One clearly correct judge: every outcome is computed
  from the generated values and the slides' statements, with margins, and a full score
  is proved to exist. Not given away: people in the log say what they could not do,
  never which choice caused it; the event list is not shown before the first run, only
  the office's facts, from which a careful reader can foresee most of it; the log comes
  after the student commits a whole plan with "Run the year"; each run is counted in the
  completion code, and the first run's score is recorded beside the best, so trying one
  change at a time is visible.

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
after Lecture 13's half: 25 questions plus two scenes with Tariq. Once both halves exist,
set 7 is complete (50).
Matching pairs vCPU, vRAM, vHDD, and vNIC with the real parts, and each service model
with what the customer manages; ordering puts the layers of the stack from bottom to
top, and the models from most to least managed by the customer; multiple choice covers
NAS vs. file server vs. cloud storage scenarios, host vs. guest vs. hypervisor, "which
service model?" clients, on premises vs. cloud vs. hybrid, and "what happens to this
service when the internet is down?"; a numeric fit question reuses `vmfit` with fixed
numbers and Lecture 3's units; cloze covers the definitions.
Scenes, both set in the game's small office: (1) Tariq finds the office keeping its only
copy of everything on one desktop, and weighs a NAS against a cloud storage service,
before a paired comparison question; (2) the staff member who looked after the server
has left, and Tariq lists which layers the office now manages for each service, before a
paired "who manages this layer?" question.

## Draft notes (2026-12-27)

**AI update, December 2026.** Slide 30's "Power" line now says that large computing
centers drive growth in U.S. electricity use, and a dated reading block of figures from the
Energy Information Administration replaces "No totals here." The International Energy
Agency and Lawrence Berkeley National Laboratory refuse automated readers, so there are no
world totals. See `curriculum/data/data-center-footprint.yml`.

The first draft is `lectures/14-network-storage-and-cloud.qmd`: 41 slides (the plan's 39,
with the trade-offs on a slide of their own and a third glossary slide). What changed from
the table above, and why:

- **Slide numbers.** The plan's slide 28 is now two: 28 (the three deployment models) and
  29 (the trade-offs table). The plan's 29 to 35 are the draft's 30 to 36. `SLIDES` in
  `theme/games/relocate.js` still points at 28 for `size`, `down`, `away`, and `cost`,
  and at 24 and 27 for `when`; in the draft those rules are on 29, and on 26 and 27.
- **Research reach.** The session could open github.com, raw.githubusercontent.com,
  developer.apple.com, and developer.android.com only. Microsoft and Amazon pages were read
  from their public documentation repositories. NIST SP 800-145, 18 U.S.C. 2713, the
  history chapter, and the CTSS page were read as copies in GitHub repositories, and
  refs.bib says so. Every claim that could not be opened is under `unverified:` in its
  research file (`network-storage`, `virtualization`, `cloud-models`, `utility-computing`,
  `data-center-footprint`, `cloud-careers`).
- **Slide 8:** shows D1 with the NAS lit until P38 is found.
- **Slide 14:** the idle-server figure (5% to 10%, 2009) is second-hand and from a report
  a virtualization company sponsored. The slide says "one estimate"; the reading names
  the sponsor.
- **Slide 15 and D2:** one finished diagram, not a build in two steps.
- **Slide 17:** the host's own share (8 GB of memory, 200 GB of storage) is on the slide.
- **Slide 21:** McCarthy compared computing with the telephone system, not electricity.
  The quotation is second-hand (Wikipedia, citing Garfinkel 1999); the reading says so. The
  1980s and 2000s dates were cut.
- **Slide 23:** says when a layer costs hours: every month, update day, after a failed
  drive, and a new version.
- **Slide 26:** gained the version rule (SaaS: the provider moves you; on premises and
  IaaS: you choose when; an old version keeps its faults), which the game needs.
- **Slide 27:** the three worked examples are three rows of one `.steps` table.
- **Slides 11 and 29:** "from home" is "not reached" for on premises, marked as this
  course's office; the reading says an office can set up a way in (VPN).
- **Slide 30:** no electricity or water figures (open question 8: only secondary sources
  could be opened). A U.S. law that reaches data stored abroad was added, because "that
  country's laws" alone would mislead.
- **Slide 33:** O*NET could not be opened, so pay and outlook are for all computer and
  information technology jobs, from `bls-computer-it-occupations.yml` (accessed
  2026-10-22), with that scope stated. The research file is `cloud-careers.yml`.
- **Open questions:** all taken as recommended, except that question 3's check of the
  game's prices against one real, dated example was not done (no price page opened).
- **Images:** G1 to G3 and a spare NAS tile are prompts in
  `images/sheets/s18-l14-scenes.md`. The title shows the stock server rack meanwhile, and
  slides 21 and 33 have no art.

**Photos needed.**

| ID | Slide | Search terms | License |
|---|---|---|---|
| P38 | 8 | "network-attached storage", "NAS drive bay", "2-bay NAS open" (Wikimedia Commons) | public domain, CC0, CC BY, or CC BY-SA; no large brand mark if possible |
| optional | 30 | "data center cooling tower", "data center chiller", "server room cooling" (Wikimedia Commons, U.S. government sites) | the same |

## Open questions

1. **The host's own share in the fit rule.** Real hypervisors can promise more vCPUs
   and memory than the host has; our rule forbids it. Recommended: a simple course rule
   ("keep a stated amount for the host; never promise more than is left"), marked as the
   course's own, with overcommitting explained in a `.more` block. The practice problem
   and the game share the rule and its code.
2. **A second copy, before backups are taught.** The game's drive-failure event needs
   one switch ("pay for a second copy kept somewhere else"), and slide 11 gains one row
   for it. Backups are Lecture 19's (5.4). Recommended: keep the switch and the row as a
   plain statement with no method. The forward reference is recorded: `5.4` is in this
   lecture's `previews` in `outline.yml`. The alternative is to drop the
   event, which removes the main cost of "the cheapest of each".
3. **Prices and hours in the game are invented.** They decide the score, and real ones
   date quickly. Recommended: generated, illustrative figures, said to be so on the
   game's first screen (as the UPS lab does), with ratios checked against one dated real
   example in the research file so they are not misleading in direction.
4. **Scope of the first version of the game.** Recommended: five workloads, eight
   events, and no PaaS branch beyond the website, then add the sixth workload and the
   remaining events after timing it with first-time players. The shared shell `run.js`
   is written with Lecture 7's game and is assumed here.
5. **No "who manages what" lab.** The first draft had a sorter for the layers.
   Recommended: leave it out; D4 on slides 23 and 24 shows the table, the reading-only
   check after slide 27 asks it once, and the game's hours come straight from it. If a
   quick class activity is wanted, a `practice`-style "which layers are yours?" can be
   added later from D4's data.
6. **DaaS.** It is on the acronym list but not in 2.6. Recommended: one line on slide
   25 and a glossary entry, and no place in the game.
7. **Named examples of SaaS, PaaS, and IaaS.** Products change and some blur the lines.
   Recommended: two examples per model at most, chosen from the research file, dated,
   and kept out of the problem set's answers and out of the game (which names kinds,
   not brands).
8. **Footprint figures on the ethics slide.** They vary widely by source and year.
   Recommended: at most two figures, each with its year and scope on the slide, and none
   if only secondary sources can be opened.
