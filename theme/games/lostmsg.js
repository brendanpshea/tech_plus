// Course game: The Message That Never Arrived (Lecture 10). In a lecture, write
//
//   ::: {.game kind="lostmsg"}
//   :::
//
// and the filter (filters/codex.lua) turns it into an empty <div class="lab game">, which
// this script fills. The owner of a small office emailed a price quote, and it never
// reached the designer's phone. The student looks at the office's devices and servers
// (each look costs minutes), reports what to fix and where, and answers one last question.
//
// The game code (theme/games/play.js) draws the network and one or two faults. The network
// is one plain object, and it is the only truth: every tool's output, the test message,
// and the judge are computed from it, so no tool can contradict another. A fault is
// not a label but a wrong value in that object, which faultsIn() finds.
//
// The logic is plain functions, tested in tests/game-lostmsg.test.js. The audit, the
// shortcut strategies, and a terminal version are in tools/check_cases.js.

(function () {
  "use strict";

  const inNode = typeof module === "object" && module.exports;
  const Play = inNode ? require("./play.js") : window.CoursePlay;

  // ---- The numbers, the places, the tools, the fixes ----

  const KIND = "lostmsg";
  const LIMIT = 30;        // minutes in the half hour
  const UNDO_MINUTES = 3;  // a wrong fix has to be undone
  const WRONG_REPORTS = 2; // this many wrong reports end the case, so guessing cannot close it
  const WRONG_ANSWER = 5;  // a wrong answer to the owner's last question
  const TWO_FAULTS = 2 / 3;
  // The target time: the shortest route that proves every fault, plus 25%, and at least
  // 4 minutes more, because nobody can know at the start which look to take first.
  const SLACK = { share: 0.25, least: 4 };
  const target = (shortest) => shortest + Math.max(SLACK.least, Math.ceil(shortest * SLACK.share));

  // The mail server listens on the usual port for each protocol.
  const PORT = { SMTP: 25, SMTPS: 465, POP3S: 995, IMAPS: 993, HTTP: 80, HTTPS: 443 };
  const READABLE = ["SMTP", "HTTP"];
  const SLIPS = { SMTPS: [456, 645, 485, 565], SMTP: [52, 35, 125, 225] }; // mistyped ports

  const PLACES = [
    { id: "laptop", name: "Owner's laptop", host: "OWNER-LAPTOP", image: "laptop", looks: ["settings", "account", "lookup", "ping"] },
    { id: "phone", name: "Designer's phone", host: "DESIGNER-PHONE", image: "smartphone", looks: ["settings", "account", "lookup", "ping"] },
    { id: "desktop", name: "Designer's desktop", host: "DESIGNER-PC", image: "desktop-tower", looks: ["settings", "account", "lookup", "ping"] },
    { id: "front", name: "Front-desk PC", host: "FRONT-DESK", image: "monitor", looks: ["settings", "account", "lookup", "ping"] },
    { id: "printer", name: "Printer", host: "PRINTER", image: "printer", looks: ["settings"] },
    { id: "office", name: "Office server", host: "OFFICE-SERVER", image: "server-rack", job: "runs DHCP and DNS", looks: ["settings", "lent"] },
    { id: "mail", name: "Mail server", host: "MAIL-SERVER", image: "server-rack", job: "runs mail and the web page", looks: ["settings", "services", "mailbox", "packets"] },
  ];
  const placeOf = (id) => PLACES.find((p) => p.id === id);
  const CLIENTS = ["laptop", "phone", "desktop", "front"]; // these use the DHCP server and DNS

  const TOOLS = {
    settings: { label: "Read its settings", hint: "ipconfig /all", minutes: 2 },
    account: { label: "Read its mail program's account", hint: "how it sends and fetches mail", minutes: 2 },
    lookup: { label: "Ask DNS for the mail server's address", hint: "nslookup", minutes: 1 },
    ping: { label: "Ping an address from here", hint: "ping", minutes: 1 },
    lent: { label: "Read the DHCP server's list", hint: "each address it has lent", minutes: 2 },
    services: { label: "Read its services", hint: "which program listens on which port", minutes: 2 },
    mailbox: { label: "Look in the designer's mailbox", hint: "mail this server is holding", minutes: 1 },
    packets: { label: "Read the captured packets", hint: "what reached this server", minutes: 3 },
  };

  const FIXES = [
    { id: "dhcp", text: "Set it to get its IP address from DHCP", minutes: 2 },
    { id: "dns", text: "Set it to ask the office server for names", minutes: 2 },
    { id: "directory", text: "Correct the mail server's entry in the directory", minutes: 2 },
    { id: "port", text: "Correct the port its mail program sends to", minutes: 2 },
    { id: "imap", text: "Change its mail program from POP3S to IMAPS", minutes: 3 },
    { id: "pop", text: "Change its mail program from IMAPS to POP3S", minutes: 3 },
    { id: "smtps", text: "Change its mail program from SMTP to SMTPS", minutes: 2 },
    { id: "mac", text: "Give its network card a new MAC address", minutes: 2 },
  ];
  const fixOf = (id) => FIXES.find((f) => f.id === id);

  // The last question, once a test message arrives. One of the two is asked.
  const QUESTIONS = {
    read: {
      text: "“Good, the test message is on the phone. Could anyone on the network read that message on its way?”",
      options: [
        { id: "yes", text: "Yes. The laptop sends mail as readable text." },
        { id: "no", text: "No. The laptop sends mail inside encryption." },
      ],
    },
    where: {
      text: "“Good, the test message is on the phone. Where was yesterday's quote when you started?”",
      options: [
        { id: "laptop", text: "On the laptop. The mail server never got it." },
        { id: "server", text: "On the mail server. The phone never got it." },
        { id: "desktop", text: "On the designer's desktop, and off the server." },
      ],
    },
  };

  // What each part of the game relies on, and the slide that teaches it. The test checks
  // these words against the lecture plan's slides table, and the lecture once it exists.
  const TAUGHT = [
    { what: "tool settings", slide: 22, words: ["Physical Address (MAC)", "IPv4 Address", "Default Gateway", "DNS Servers", "DHCP is enabled"] },
    { what: "tool lookup", slide: 22, words: ["`nslookup`"] },
    { what: "tool ping", slide: 22, words: ["`ping`", "whether an answer came back"] },
    { what: "tool lent", slide: 20, words: ["keeps a list of which address it lent to which MAC address"] },
    { what: "tool services", slide: 19, words: ["Servers listen on well-known ports"] },
    { what: "tool mailbox", slide: 28, words: ["the mail stays on the server"] },
    { what: "tool packets", slide: 30, words: ["captured packets", "readable or encrypted"] },
    { what: "tool account", slide: 28, words: ["sends mail from a client to a server", "fetches it one of two ways"] },
    { what: "fault clash", slide: 20, words: ["an address typed in by hand is outside the list and can clash", "both lose packets"] },
    { what: "fault dns", slide: 21, words: ["the device asks a DNS server"] },
    { what: "fault directory", slide: 21, words: ["old entry in the directory sends packets to the wrong address"] },
    { what: "fault port", slide: 19, words: ["Each conversation is labeled with a port number"] },
    { what: "fault pop", slide: 28, words: ["usually removing it from the server"] },
    { what: "fault readable", slide: 29, words: ["SMTPS", "when a server offers it, use it"] },
    { what: "printer is normal", slide: 20, words: ["Printers and servers are often given a fixed address on purpose"] },
    { what: "wrong fix mac", slide: 18, words: ["set by the maker of the NIC"] },
    { what: "wrong fix pop", slide: 28, words: ["every device shows the same mailbox"] },
  ];

  const mins = (n) => (n === 1 ? "1 minute" : `${n} minutes`);

  // ---- One case, drawn from the game code ----

  const LINK = { clashLaptop: 1, dns: 2, directory: 2, port: 3, clashPhone: 4, pop: 4, readable: 5 };

  // Which faults this code has. The first is anywhere on the message's path. The second,
  // on two codes in three, is on a later link, or is mail sent readable.
  function drawFaults(r) {
    const first = r.pick(Object.keys(LINK).filter((f) => f !== "readable"));
    if (!r.chance(TWO_FAULTS)) return [first];
    const later = Object.keys(LINK).filter((f) => LINK[f] > LINK[first] && !(first === "clashLaptop" && f === "clashPhone"));
    return [first, r.pick(later)];
  }

  function drawCase(code) {
    const clean = Play.normalizeCode(code);
    const r = Play.rng(KIND, clean, "network");
    const faults = drawFaults(Play.rng(KIND, clean, "faults"));
    const f = Play.rng(KIND, clean, "values");

    const subnet = `192.168.${r.int(2, 60)}.`;
    const taken = [];
    const address = (low, high) => {
      let n;
      do n = r.int(low, high); while (taken.includes(n));
      taken.push(n);
      return subnet + n;
    };
    const macs = [];
    const mac = () => {
      let text;
      do text = ["00"].concat(Array.from({ length: 5 }, () => r.int(0, 255).toString(16).toUpperCase().padStart(2, "0"))).join("-");
      while (macs.includes(text));
      macs.push(text);
      return text;
    };
    const office = r.pick(["larkfield", "northgate", "millbrook", "stonehill", "eastwood"]);
    const domain = `${office}.example`;
    const net = {
      domain, mailName: `mail.${domain}`, gateway: subnet + "1", devices: {}, lent: [],
      entry: null, quoteAt: null, tests: [], offsets: Array.from({ length: 10 }, () => r.int(0, 9)),
    };
    const add = (id, low, high, dhcp) => { net.devices[id] = { ip: address(low, high), mac: mac(), dhcp }; };
    add("office", 2, 9, false);
    add("mail", 10, 19, false);
    add("printer", 20, 49, false);
    r.shuffle(CLIENTS).forEach((id) => add(id, 100, 199, true));
    const spare = address(100, 199); // the next address the DHCP server will lend
    const unused = [address(50, 99), address(50, 99)];
    PLACES.forEach((p) => { net.devices[p.id].dns = net.devices.office.ip; });
    net.entry = net.devices.mail.ip;
    net.spare = spare;
    const account = (id, person, fetch) => {
      net.devices[id].account = { person, send: { protocol: "SMTPS", port: PORT.SMTPS }, fetch: { protocol: fetch, port: PORT[fetch] } };
    };
    account("laptop", "owner", "IMAPS");
    account("phone", "designer", "IMAPS");
    account("desktop", "designer", "IMAPS");
    // The front desk's own mailbox, read on one PC: POP3 does no harm there, on every code.
    account("front", "frontdesk", "POP3S");

    // Put the faults in: each is one wrong value.
    const d = net.devices;
    const clash = (onPath) => {
      const pair = f.shuffle([onPath, f.pick(["front", "desktop"])]);
      d[pair[0]].dhcp = false;       // typed in by hand...
      d[pair[0]].ip = d[pair[1]].ip; // ...and the same as an address lent to the other one
    };
    if (faults.includes("clashLaptop")) clash("laptop");
    if (faults.includes("clashPhone")) clash("phone");
    if (faults.includes("dns")) d.laptop.dns = unused[0];
    if (faults.includes("directory")) net.entry = unused[1];
    if (faults.includes("pop")) d.desktop.account.fetch = { protocol: "POP3S", port: PORT.POP3S };
    if (faults.includes("readable")) d.laptop.account.send = { protocol: "SMTP", port: PORT.SMTP };
    if (faults.includes("port")) d.laptop.account.send.port = f.pick(SLIPS[d.laptop.account.send.protocol]);
    net.lent = CLIENTS.filter((id) => d[id].dhcp).map((id) => ({ ip: d[id].ip, mac: d[id].mac }))
      .sort((a, b) => a.ip.localeCompare(b.ip, "en", { numeric: true }));

    net.quoteAt = send(net);
    net.oldMail = !takesMail(net); // earlier mail is still on the server, unless the desktop took it
    return {
      code: clean, net, drawn: faults,
      question: Play.rng(KIND, clean, "question").pick(["read", "where"]),
    };
  }

  // The first case a student is dealt has one fault; later cases can have two.
  function firstCode(random) {
    let code;
    do code = (random || Play.randomCode)(); while (drawCase(code).drawn.length > 1);
    return code;
  }

  // ---- How the network behaves ----

  const shares = (net, ip) => PLACES.filter((p) => net.devices[p.id].ip === ip).map((p) => p.id);
  const clashes = (net, id) => shares(net, net.devices[id].ip).length > 1;
  // The address a device gets for the mail server's name, or null when no DNS server answers.
  const resolves = (net, id) => (net.devices[id].dns === net.devices.office.ip ? net.entry : null);
  const findsMail = (net, id) => resolves(net, id) === net.devices.mail.ip;
  const listens = (port) => Object.values(PORT).includes(port);
  const sends = (net) => !clashes(net, "laptop") && findsMail(net, "laptop") && listens(net.devices.laptop.account.send.port);
  const takesMail = (net) => net.devices.desktop.account.fetch.protocol === "POP3S";
  // Where a message from the laptop to the designer ends up: "laptop", "desktop", or
  // "server" (where the phone can read it, if the phone's own link is good).
  const send = (net) => (!sends(net) ? "laptop" : takesMail(net) && !clashes(net, "desktop") && findsMail(net, "desktop") ? "desktop" : "server");
  const arrives = (net) => send(net) === "server" && !clashes(net, "phone") && findsMail(net, "phone");

  // Every fault in the network, found from its values: { kind, place, fix }.
  function faultsIn(net) {
    const d = net.devices;
    const found = [];
    PLACES.forEach((p) => {
      if (!d[p.id].dhcp && clashes(net, p.id)) found.push({ kind: "clash", place: p.id, fix: "dhcp", with: shares(net, d[p.id].ip).find((x) => x !== p.id) });
    });
    if (d.laptop.dns !== d.office.ip) found.push({ kind: "dns", place: "laptop", fix: "dns" });
    if (net.entry !== d.mail.ip) found.push({ kind: "directory", place: "office", fix: "directory" });
    if (d.laptop.account.send.port !== PORT[d.laptop.account.send.protocol]) found.push({ kind: "port", place: "laptop", fix: "port" });
    if (takesMail(net)) found.push({ kind: "pop", place: "desktop", fix: "imap" });
    if (READABLE.includes(d.laptop.account.send.protocol)) found.push({ kind: "readable", place: "laptop", fix: "smtps" });
    return found;
  }

  // The network after a right fix, with a test message sent through it.
  function applyFix(net, fault) {
    const next = JSON.parse(JSON.stringify(net));
    const device = next.devices[fault.place];
    if (fault.fix === "dhcp") {
      device.dhcp = true;
      device.ip = next.spare;
      next.lent = next.lent.concat({ ip: device.ip, mac: device.mac }).sort((a, b) => a.ip.localeCompare(b.ip, "en", { numeric: true }));
    }
    if (fault.fix === "dns") device.dns = next.devices.office.ip;
    if (fault.fix === "directory") next.entry = next.devices.mail.ip;
    if (fault.fix === "port") device.account.send.port = PORT[device.account.send.protocol];
    if (fault.fix === "imap") device.account.fetch = { protocol: "IMAPS", port: PORT.IMAPS };
    if (fault.fix === "smtps") {
      // A mistyped port is a separate fault, and stays until it is reported.
      const good = device.account.send.port === PORT.SMTP;
      device.account.send = { protocol: "SMTPS", port: good ? PORT.SMTPS : device.account.send.port };
    }
    next.tests.push({ at: send(next), rows: mailRows(next, `Test ${next.tests.length + 1}`) });
    return next;
  }

  // ---- What the tools show ----

  // One row of the packet list: what this device's request looks like at the mail server,
  // or null when its packets never get there.
  function row(net, id, time, protocol, port, byName) {
    const device = net.devices[id];
    if (byName ? !findsMail(net, id) : resolves(net, id) === null) return null;
    const answered = !listens(port) ? "No" : clashes(net, id) ? "Only some" : "Yes";
    return {
      time, from: device.ip, to: net.devices.mail.ip, port, protocol,
      read: answered === "No" ? "Nothing sent" : READABLE.includes(protocol) ? "Readable" : "Encrypted", answered,
    };
  }

  function mailRows(net, time) {
    const d = net.devices;
    const mail = (id, use) => row(net, id, time, d[id].account[use].protocol, d[id].account[use].port, true);
    return [mail("laptop", "send"), mail("desktop", "fetch"), mail("phone", "fetch")].filter(Boolean);
  }

  // Yesterday at the mail server. Computed once, from the network as it was.
  function yesterday(net) {
    const d = net.devices;
    const at = (hour, minute, i) => `${hour}:${String(minute + net.offsets[i]).padStart(2, "0")}`;
    const mail = (id, use, time) => row(net, id, time, d[id].account[use].protocol, d[id].account[use].port, true);
    return [
      row(net, "front", at(9, 0, 0), "HTTP", PORT.HTTP, false),
      mail("laptop", "fetch", at(9, 20, 1)),
      row(net, "desktop", at(10, 30, 2), "HTTPS", PORT.HTTPS, false),
      mail("front", "fetch", at(11, 10, 3)),
      mail("desktop", "fetch", at(13, 0, 4)),
      mail("phone", "fetch", at(13, 30, 5)),
      mail("laptop", "send", "14:10"),
      mail("desktop", "fetch", at(14, 20, 7)),
      mail("phone", "fetch", at(14, 40, 8)),
      mail("front", "fetch", at(15, 10, 9)),
    ].filter(Boolean);
  }

  const line = (name, value) => `${(name + " ").padEnd(17, ".").replace(/\.\./g, ". ").slice(0, 17)}: ${value}`;

  function ping(net, from, to) {
    const own = net.devices[from].ip === to;
    const there = to === net.gateway || shares(net, to).length > 0;
    if (own) return 4;
    if (!there) return 0;
    return clashes(net, from) || shares(net, to).length > 1 ? 2 : 4;
  }

  // One look. id is "tool:place"; a ping also needs an address. Returns
  // { id, tool, place, title, lines | table, note, addresses, data }: data holds the values
  // shown, for the proofs, and nothing that is not on the screen.
  function look(net, id, to) {
    const [tool, place] = id.split(":");
    const device = net.devices[place];
    const where = placeOf(place).name;
    const out = { id, tool, place, to: to || null, key: to ? `${id}>${to}` : id, note: "", addresses: [], data: {} };
    if (tool === "settings") {
      out.title = `${where}: settings`;
      out.lines = [
        line("Host Name", placeOf(place).host),
        line("Physical Address", device.mac),
        line("DHCP Enabled", device.dhcp ? "Yes" : "No"),
        line("IPv4 Address", device.ip),
        line("Default Gateway", net.gateway),
        line("DNS Servers", device.dns),
      ];
      out.addresses = [device.ip, net.gateway, device.dns];
      out.data = { ip: device.ip, mac: device.mac, dhcp: device.dhcp, dns: device.dns };
    } else if (tool === "account") {
      const a = device.account;
      out.title = `${where}: mail account`;
      out.lines = [
        line("Mail address", `${a.person}@${net.domain}`),
        line("Mail server", net.mailName),
        line("Sends with", `${a.send.protocol}, port ${a.send.port}`),
        line("Fetches with", `${a.fetch.protocol}, port ${a.fetch.port}`),
      ];
      out.data = { person: a.person, send: a.send, fetch: a.fetch };
    } else if (tool === "lookup") {
      const answer = resolves(net, place);
      const slow = answer && clashes(net, place);
      out.title = `${where}: nslookup ${net.mailName}`;
      out.lines = [line("Server", device.dns)]
        .concat(slow ? ["Request timed out.", "Second try:"] : [])
        .concat(answer ? [line("Name", net.mailName), line("Address", answer)] : ["Request timed out.", "Request timed out.", "No answer from this server."]);
      out.addresses = [device.dns].concat(answer || []);
      out.data = { server: device.dns, address: answer };
    } else if (tool === "ping") {
      const got = ping(net, place, to);
      out.title = `${where}: ping ${to}`;
      out.lines = [0, 1, 2, 3].map((i) => (got === 4 || (got === 2 && i % 2 === 0) ? `Reply from ${to}` : "Request timed out."))
        .concat(`Sent 4, received ${got}, lost ${4 - got}`);
      out.data = { to, received: got };
    } else if (tool === "lent") {
      out.title = "DHCP server: addresses lent";
      out.table = { head: ["IP address", "Lent to MAC address"], rows: net.lent.map((x) => [x.ip, x.mac]) };
      out.addresses = net.lent.map((x) => x.ip);
      out.data = { lent: net.lent };
    } else if (tool === "services") {
      const job = { SMTP: "takes in mail", SMTPS: "takes in mail", POP3S: "hands out mail", IMAPS: "hands out mail", HTTP: "web page", HTTPS: "web page" };
      out.title = "Mail server: services";
      out.table = {
        head: ["Port", "Protocol", "Job"],
        rows: Object.entries(PORT).sort((a, b) => a[1] - b[1]).map(([name, port]) => [String(port), name, job[name]]),
      };
      out.data = { ports: { ...PORT } };
    } else if (tool === "mailbox") {
      const held = net.oldMail ? [["Yesterday 8:15", "frontdesk", "Visitor at noon"], ["Yesterday 11:40", "frontdesk", "Paper order"]] : [];
      if (net.quoteAt === "server") held.push(["Yesterday 14:10", "owner", "Price quote"]);
      net.tests.forEach((t, i) => { if (t.at === "server") held.push(["Today", "owner", `Test ${i + 1}`]); });
      out.title = "Mail server: the designer's mailbox";
      if (held.length) out.table = { head: ["Received", "From", "Subject"], rows: held };
      else out.lines = ["0 messages"];
      out.note = held.length ? `${held.length} messages on the server.`.replace(/^1 messages/, "1 message") : "";
      out.data = { count: held.length, quote: net.quoteAt === "server", old: net.oldMail };
    } else if (tool === "packets") {
      const rows = net.yesterday.concat(...net.tests.map((t) => t.rows));
      out.title = "Mail server: captured packets";
      out.table = {
        head: ["Time", "From", "To port", "Protocol", "Contents", "Answered"],
        rows: rows.map((x) => [x.time, x.from, String(x.port), x.protocol, x.read, x.answered]),
      };
      out.note = `Only packets that reached the mail server (its address is ${net.devices.mail.ip}). One row for each conversation yesterday, and for each test after a fix.`;
      out.addresses = [net.devices.mail.ip].concat(rows.map((x) => x.from));
      out.data = { rows };
    } else return null;
    out.addresses = [...new Set(out.addresses)];
    return out;
  }

  // A look as one string: to compare two, and to read one aloud.
  const lookText = (x) => (x.lines ? x.lines.join("; ") : [x.table.head, ...x.table.rows].map((r) => r.join(", ")).join("; "));
  const lookMinutes = (id) => TOOLS[id.split(":")[0]].minutes;
  const LOOKS = PLACES.flatMap((p) => p.looks.filter((t) => t !== "ping").map((t) => `${t}:${p.id}`));

  // ---- Proofs: which looks, side by side, show each fault ----

  // Each proof is a list of looks and a test on what those looks show. The test sees only
  // the values on the screen. tests/game-lostmsg.test.js checks, over thousands of codes,
  // that a proof holds exactly when its fault is there.
  function proofsFor(fault, net) {
    const others = CLIENTS.filter((id) => id !== "laptop");
    if (fault.kind === "clash") {
      const mine = `settings:${fault.place}`;
      return [
        { looks: [mine, `settings:${fault.with}`], holds: (a, b) => !a.dhcp && a.ip === b.ip },
        { looks: [mine, "lent:office"], holds: (a, b) => !a.dhcp && b.lent.some((x) => x.ip === a.ip && x.mac !== a.mac) },
      ];
    }
    if (fault.kind === "dns") {
      return others.map((id) => ({ looks: ["lookup:laptop", `lookup:${id}`], holds: (a, b) => !a.address && !!b.address && a.server !== b.server }))
        .concat(["office", ...others].map((id) => ({ looks: ["settings:laptop", `settings:${id}`], holds: (a, b) => a.dns !== b.dns })));
    }
    if (fault.kind === "directory") {
      return CLIENTS.flatMap((id) => [
        { looks: [`lookup:${id}`, `ping:${id}>${net.entry}`], holds: (a, b) => !!a.address && a.address === b.to && b.received === 0 },
        { looks: [`lookup:${id}`, "settings:mail"], holds: (a, b) => !!a.address && a.address !== b.ip },
      ]);
    }
    if (fault.kind === "port") {
      return [
        { looks: ["account:laptop", "services:mail"], holds: (a, b) => a.send.port !== b.ports[a.send.protocol] },
        { looks: ["packets:mail", "services:mail"], holds: (a, b) => a.rows.some((x) => /^SMTP/.test(x.protocol) && x.port !== b.ports[x.protocol]) },
      ];
    }
    if (fault.kind === "pop") return [{ looks: ["account:desktop"], holds: (a) => a.person === "designer" && a.fetch.protocol === "POP3S" }];
    if (fault.kind === "readable") {
      return [
        { looks: ["account:laptop"], holds: (a) => a.send.protocol === "SMTP" },
        { looks: ["packets:mail"], holds: (a) => a.rows.some((x) => x.protocol === "SMTP") },
      ];
    }
    return [];
  }
  const lookByKey = (net, key) => { const [id, to] = key.split(">"); return look(net, id, to); };
  const proves = (net, proof) => proof.holds(...proof.looks.map((key) => lookByKey(net, key).data));

  // The cheapest set of looks that proves every fault and the answer to the last question.
  function shortestRoute(scenario) {
    const { net } = scenario;
    const faults = faultsIn(net);
    const needs = faults.map((f) => proofsFor(f, net));
    const asked = questionFor(scenario);
    // "Where was the quote?" follows from the faults. "Could anyone read it?" takes a look.
    if (asked === "read" && !faults.some((f) => f.kind === "readable")) {
      needs.push([{ looks: ["account:laptop"], holds: (a) => a.send.protocol === "SMTPS" }]);
    }
    let best = null;
    const cost = (keys) => keys.reduce((sum, key) => sum + lookMinutes(key.split(">")[0]), 0);
    const walk = (i, keys) => {
      const spent = cost(keys);
      if (best && spent >= best.looks) return;
      if (i === needs.length) { best = { keys, looks: spent }; return; }
      needs[i].filter((p) => proves(net, p)).forEach((p) => walk(i + 1, [...new Set(keys.concat(p.looks))]));
    };
    walk(0, []);
    if (!best) return null;
    const fixes = faults.reduce((sum, f) => sum + fixOf(f.fix).minutes, 0);
    return { keys: best.keys, faults, minutes: best.looks + fixes };
  }

  // Which question the owner asks. When mail is sent readable, always that one.
  const questionFor = (scenario) => (faultsIn(scenario.net).some((f) => f.kind === "readable") ? "read" : scenario.question);

  // Has a look so far shown the wrong value itself, on the device or server reported? A
  // guess does not earn the top mark. Rows missing from the packet list are a hint, not
  // the wrong value; and a POP3S row shows an address, not whose it is.
  function seen(game, fault) {
    const shown = (test) => game.log.some((e) => e.type === "look" && test(e.look));
    const { place, kind } = fault;
    if (kind === "clash") return shown((x) => x.id === `settings:${place}` || x.tool === "lent" || (x.tool === "ping" && x.data.received === 2) ||
      (x.tool === "packets" && x.data.rows.some((y) => y.answered === "Only some")));
    if (kind === "dns") return shown((x) => x.id === "settings:laptop" || x.id === "lookup:laptop");
    if (kind === "directory") return shown((x) => x.tool === "lookup" && !!x.data.address);
    if (kind === "pop") return shown((x) => x.id === "account:desktop" || (x.tool === "mailbox" && !x.data.count)) ||
      (shown((x) => x.tool === "packets") && shown((x) => x.id === "settings:desktop"));
    return shown((x) => x.id === "account:laptop" || x.tool === "packets");
  }

  // ---- Playing: a plain object, changed only by act() ----

  function newGame(code) {
    const scenario = drawCase(code);
    scenario.net.yesterday = yesterday(scenario.net);
    const route = shortestRoute(scenario);
    return {
      code: scenario.code, scenario, net: scenario.net, route, par: target(route.minutes),
      minutes: 0, phase: "work", question: null, answered: false, log: [], found: [], guessed: false, wrong: 0,
    };
  }

  // The addresses the looks so far have shown, in order.
  const knownAddresses = (game) => [...new Set(game.log.flatMap((e) => (e.type === "look" ? e.look.addresses : [])))];
  // When a look was last made: "" (never), "before" the last fix that stayed in place, or
  // "now". A look from before a fix can always be made again, even when it would show the
  // same thing: to close it would tell the student, for no minutes, that nothing changed.
  function lookedAt(game, id, to) {
    const key = to ? `${id}>${to}` : id;
    const last = game.log.map((e) => e.type === "look" && e.look.key === key).lastIndexOf(true);
    if (last < 0) return "";
    return last > game.log.map((e) => e.type === "report" && e.right).lastIndexOf(true) ? "now" : "before";
  }
  const isDone = (game, id, to) => lookedAt(game, id, to) === "now";
  const isTried = (game, place, fix) => game.log.some((e) => e.type === "report" && e.place === place && e.fix === fix);

  // Why a report changed nothing: said only after it is filed. Each note is a fact the
  // student can check, or names two things that are easy to mix up.
  function wrongNote(net, place, fix) {
    const d = net.devices[place];
    const name = placeOf(place).name;
    if (fix === "mac") return "The maker sets a MAC address. No two devices here have the same one.";
    if (fix === "dhcp") return d.dhcp ? `${name}: this device already gets its address from DHCP.` : `${name}: its address was typed in on purpose, and no other device uses that address.`;
    if (fix === "dns" && place === "office") return "A DNS setting is on the device that asks. The directory is on the server that answers. They are two different things.";
    if (fix === "dns") return `${name}: this device already asks the office server for names.`;
    if (fix === "directory" && place !== "office") return "The directory is on the DNS server. A device only has a setting that says which DNS server to ask.";
    if (fix === "directory") return "The directory already has the mail server's own address.";
    if (!d.account) return `${name}: there is no mail program here to change. A mail program is on the device that sends or fetches.`;
    if (fix === "port") return `${name}: the port its mail program sends to is already one the mail server listens on.`;
    if (fix === "smtps") return `${name}: its mail program already sends with SMTPS.`;
    if (fix === "imap") return d.account.fetch.protocol === "POP3S" ? "The front desk reads its own mailbox, on this one PC. The quote was not for that mailbox." : `${name}: its mail program already fetches with IMAPS.`;
    return d.account.fetch.protocol === "POP3S" ? `${name}: its mail program already fetches with POP3S.` : "With POP3S, mail is usually removed from the server. That would not bring mail to the phone.";
  }

  // Do one thing: { type: "look", id, to }, { type: "report", place, fix }, or
  // { type: "answer", id }. Anything that doesn't fit, or was already done, changes nothing.
  function act(game, action) {
    if (game.phase !== "work") return game;
    const next = { ...game, log: game.log.slice(), found: game.found.slice() };
    const record = (entry) => { next.minutes += entry.minutes; next.log.push(entry); };

    if (action.type === "look") {
      const [tool, place] = String(action.id).split(":");
      const spot = placeOf(place);
      if (!spot || !spot.looks.includes(tool)) return game;
      const to = tool === "ping" ? action.to : undefined;
      if (tool === "ping" && !knownAddresses(game).includes(to)) return game;
      if (isDone(game, action.id, to)) return game;
      record({ type: "look", minutes: TOOLS[tool].minutes, look: look(game.net, action.id, to) });
    } else if (action.type === "report") {
      const fix = fixOf(action.fix);
      if (!placeOf(action.place) || !fix || isTried(game, action.place, action.fix)) return game;
      const entry = { type: "report", place: action.place, fix: action.fix, title: `Report: ${placeOf(action.place).name}. ${fix.text}` };
      const fault = faultsIn(game.net).find((f) => f.place === action.place && f.fix === action.fix);
      if (fault) {
        const before = arrives(game.net);
        if (!seen(game, fault)) next.guessed = true;
        next.net = applyFix(game.net, fault);
        next.found.push(fault);
        const now = arrives(next.net);
        record({ ...entry, right: true, minutes: fix.minutes,
          text: `You found a fault, and now it is fixed. You sent a test message from the laptop. ${now ? `The phone ${before ? "still " : ""}shows it.` : "The phone does not show it."}` });
      } else {
        next.wrong += 1;
        record({ ...entry, right: false, minutes: fix.minutes + UNDO_MINUTES,
          text: `Nothing got better, so you put it back. ${wrongNote(game.net, action.place, action.fix)}` });
      }
    } else if (action.type === "answer") {
      const q = game.question && QUESTIONS[game.question];
      const option = q && q.options.find((o) => o.id === action.id);
      if (!option || game.log.some((e) => e.type === "answer" && e.id === action.id)) return game;
      const readable = faultsIn(game.net).some((f) => f.kind === "readable");
      const truth = game.question === "read" ? (readable ? "yes" : "no") : game.scenario.net.quoteAt;
      const right = action.id === truth;
      let text;
      if (!right) text = "That is not so. The owner asks again.";
      else if (truth === "yes") text = "Yes. The owner says: “Please put that right too.”";
      else text = "Yes, that is right.";
      record({ type: "answer", id: action.id, right, minutes: right ? 0 : WRONG_ANSWER, title: `Your answer: ${option.text}`, text });
      if (right) { next.answered = true; next.question = null; }
    } else return game;

    const left = faultsIn(next.net);
    // The readable mail was reported before the owner's question was answered: no need to ask.
    if (next.question === "read" && next.found.some((f) => f.kind === "readable")) { next.question = null; next.answered = true; }
    if (!next.answered && !next.question && arrives(next.net)) {
      next.question = left.some((f) => f.kind === "readable") ? "read"
        : next.found.some((f) => f.kind === "readable") ? "where" : next.scenario.question;
    }
    if (next.minutes > LIMIT || next.wrong >= WRONG_REPORTS) next.phase = "over";
    else if (!left.length && next.answered) next.phase = "closed";
    return next;
  }

  // The top mark: inside the target time, and no fault reported before a look showed it.
  const topMark = (game) => game.phase === "closed" && game.minutes <= game.par && !game.guessed;
  const packScore = (top, minutes) => (top ? 2 : 1) * 1000 + minutes;
  const describeScore = (score) => `case closed in ${score % 1000} of ${LIMIT} minutes${score >= 2000 ? ", with the top mark" : ""}`;

  // ---- The end: the only place the faults are told ----

  function faultStory(fault) {
    const name = (id) => placeOf(id).name.replace(/^./, (first) => first.toLowerCase());
    if (fault.kind === "clash") return `The ${name(fault.place)} had an address typed in by hand. DHCP had lent the same address to the ${name(fault.with)}. Two devices with one address both lose packets.`;
    return {
      dns: "The laptop asked a DNS server that does not exist, so it could not find the mail server.",
      directory: "The directory had an old address for the mail server. Mail programs went to an address with nothing there.",
      port: "The laptop's mail program sent to a port that no program on the mail server listens on.",
      pop: "The designer's desktop was left on, and it fetched mail with POP3S. That took the mail off the server before the phone could show it.",
      readable: "The laptop sent mail with SMTP, as readable text. The mail server offers SMTPS.",
    }[fault.kind];
  }

  const PATH = [
    { text: "The laptop has its own address on the network.", has: (f) => f.kind === "clash" && [f.place, f.with].includes("laptop") },
    { text: "The laptop asks DNS for the mail server's address.", has: (f) => f.kind === "dns" || f.kind === "directory" },
    { text: "The laptop sends the message to the mail server.", has: (f) => f.kind === "port" || f.kind === "readable" },
    { text: "The phone fetches the message from the mail server.", has: (f) => f.kind === "pop" || (f.kind === "clash" && [f.place, f.with].includes("phone")) },
  ];
  function lookName(key) {
    const [id, to] = key.split(">");
    const [tool, place] = id.split(":");
    return `${placeOf(place).name}: ${{ settings: "settings", account: "mail account", lookup: "nslookup", ping: `ping ${to}`, lent: "the DHCP server's list", services: "services", mailbox: "the designer's mailbox", packets: "captured packets" }[tool]} (${TOOLS[tool].minutes} min)`;
  }

  const INTRO = [
    "You look after the computers in a small office. Find out why one message is missing, and put it right.",
    `You have ${LIMIT} minutes on the clock. Each look costs minutes. A wrong report costs its own time plus ${UNDO_MINUTES} minutes to undo it. A second wrong report ends the case. There can be one fault or two. For the top mark, be quick, and see each fault before you report it.`,
  ];
  const PEOPLE = [
    { image: "owner", who: "The owner", says: "I emailed a price quote to our designer yesterday at 14:10. The designer says it never came." },
    { image: "office-worker", who: "The designer", says: "I am out with clients this week, so I read mail only on my phone. It shows no quote." },
  ];
  const HOW = "How mail travels here: the laptop gets an address, asks DNS for the mail server's address, and sends the message to the mail server. The phone fetches it from there.";

  const logic = {
    KIND, LIMIT, UNDO_MINUTES, WRONG_REPORTS, WRONG_ANSWER, PORT, PLACES, CLIENTS, TOOLS, FIXES, QUESTIONS, TAUGHT, LOOKS, INTRO, PEOPLE, HOW, PATH,
    target, placeOf, drawCase, firstCode, faultsIn, applyFix, arrives, send, clashes, look, lookText, lookMinutes, lookName, proofsFor, proves,
    shortestRoute, questionFor, seen, newGame, knownAddresses, lookedAt, isDone, isTried, act, topMark, packScore, describeScore, faultStory, wrongNote,
  };

  if (inNode) {
    module.exports = logic;
    return;
  }

  // ---- DOM ----

  function build(box) {
    const { element } = Play;
    const root = box.dataset.root || "";
    let game = null;
    let place = "laptop";
    const uid = `lm${Math.floor(Math.random() * 1e6)}`;

    box.addEventListener("keydown", (e) => e.stopPropagation());

    const controls = Play.codeControls(KIND, { onStart: (code) => start(code, true), describe: describeScore });
    const clock = element("span", { class: "game-stat lm-clock" });
    const bar = element("div", { class: "lab-bar" }, [
      element("p", { class: "lab-title", text: "The Message That Never Arrived" }), controls.label, clock, controls.fresh, controls.toggle]);
    const story = element("div", { class: "lm-story" }, [
      element("p", { text: INTRO[0] }),
      element("div", { class: "lm-people" }, PEOPLE.map((p) => element("div", { class: "lm-person" }, [
        element("img", { src: `${root}images/cast/${p.image}.webp`, alt: "", width: "44", height: "44" }),
        element("p", {}, [element("strong", { text: `${p.who}: ` }), element("span", { text: `“${p.says}”` })])]))),
      element("p", { text: HOW }),
      element("p", { text: INTRO[1] })]);

    const panel = (title, extra, children) => {
      const id = `${uid}-${extra}`;
      return element("div", { class: `lm-panel lm-${extra}`, role: "group", "aria-labelledby": id }, [
        element("p", { class: "lm-panel-title", id, text: title }), ...children]);
    };

    // The map: one button for each place.
    const placeButtons = PLACES.map((p) => {
      const button = element("button", { type: "button", class: "lm-place", "aria-pressed": "false" }, [
        element("img", { src: `${root}images/props/${p.image}.webp`, alt: "", width: "28", height: "28" }),
        element("span", {}, [element("span", { class: "lm-place-name", text: p.name })].concat(p.job ? [element("span", { class: "lm-place-job", text: p.job })] : []))]);
      button.addEventListener("click", () => { place = p.id; drawLooks(); });
      return button;
    });
    const looks = element("div", { class: "lm-looks" });
    const map = panel("The office network: choose a place, then a look", "map", [element("div", { class: "lm-places" }, placeButtons), looks]);

    const pages = element("div", { class: "lm-pages", role: "region", tabindex: "0", "aria-label": "Your notebook, newest first" });
    const notebook = panel("Your notebook, newest first", "notebook", [pages]);

    // The report form. The line under it repeats the choice, since a phone cuts off a long one.
    const showChoice = () => {
      const fix = fixOf(fixSelect.control.value);
      reply.textContent = fix ? `${fix.text}: ${mins(fix.minutes)}.` : "";
    };
    const select = (label, first, options) => {
      const control = element("select", {}, [element("option", { value: "", text: first })].concat(options.map((o) => element("option", { value: o.id, text: o.text }))));
      control.addEventListener("change", showChoice);
      return { control, field: element("label", { class: "lm-field" }, [element("span", { text: label }), control]) };
    };
    const reply = element("p", { class: "lm-reply", "aria-live": "polite" });
    const placeSelect = select("Where is the fault?", "Choose a place", PLACES.map((p) => ({ id: p.id, text: p.name })));
    const fixSelect = select("What is the fix?", "Choose a fix", FIXES.map((f) => ({ id: f.id, text: `${f.text} (${f.minutes} min)` })));
    const file = element("button", { type: "button", class: "lab-primary", text: "File the report" });
    file.addEventListener("click", () => {
      const action = { type: "report", place: placeSelect.control.value, fix: fixSelect.control.value };
      if (!action.place || !action.fix) { reply.textContent = "Choose a place and a fix first."; return; }
      if (isTried(game, action.place, action.fix)) { reply.textContent = "You have already filed this report."; return; }
      reply.textContent = "";
      doAct(action);
      if (game.phase === "work" && !game.question) file.focus();
    });
    const report = panel("Your report: one fault at a time", "report", [
      placeSelect.field, fixSelect.field, element("p", { class: "lm-file" }, [file]), reply]);

    const ask = element("div", { class: "lm-panel lm-ask", role: "group", "aria-label": "The owner's question", tabindex: "-1", hidden: "" });
    const end = element("div", { class: "lm-panel lm-end", role: "group", "aria-label": "The end of the case", tabindex: "-1", hidden: "" });
    const live = element("p", { class: "lm-live", "aria-live": "polite" });
    const side = element("div", { class: "lm-side" }, [map, report]);
    const main = element("div", { class: "lm-main" }, [side, notebook]);

    function start(code, moved) {
      game = newGame(code);
      place = "laptop";
      placeSelect.control.value = "";
      fixSelect.control.value = "";
      reply.textContent = "";
      controls.show(game.code);
      render();
      if (moved) {
        live.textContent = `Game ${game.code}. A new case. The clock is at 0 minutes.`;
        placeButtons[0].focus({ preventScroll: true });
      }
    }

    function doAct(action) {
      const before = game;
      game = act(before, action);
      if (game === before) return;
      render();
      const entry = game.log[game.log.length - 1];
      const said = entry.type === "look" ? `${entry.look.title}. ${lookText(entry.look)}` : `${entry.title}. ${entry.text}`;
      live.textContent = `${said}. Clock: ${mins(game.minutes)}.`;
      if (game.phase !== "work") { end.focus(); end.scrollIntoView({ block: "nearest" }); }
      else if (game.question && !before.question) { ask.focus(); ask.scrollIntoView({ block: "nearest" }); }
      else if (pages.firstElementChild) pages.firstElementChild.scrollIntoView({ block: "nearest" });
    }

    const costText = (tool, id, to) => ({ now: "✓ in your notebook", before: `look again: ${TOOLS[tool].minutes} min` }[lookedAt(game, id, to)] || `${TOOLS[tool].minutes} min`);

    // One look. A look already made keeps its button (so focus stays), but does nothing.
    function lookButton(tool) {
      const id = `${tool}:${place}`;
      const done = tool !== "ping" && isDone(game, id);
      const button = element("button", { type: "button", class: "lm-look", "data-key": id }, [
        element("span", { class: "lm-look-name", text: TOOLS[tool].label }),
        element("span", { class: "lm-cost", text: costText(tool, id) }),
        element("span", { class: "lm-hint", text: tool === "settings" && ["phone", "printer"].includes(place) ? "its settings screen" : TOOLS[tool].hint })]);
      if (done) button.setAttribute("aria-disabled", "true");
      return button;
    }

    function drawLooks(focusKey) {
      placeButtons.forEach((b, i) => b.setAttribute("aria-pressed", String(PLACES[i].id === place)));
      const known = knownAddresses(game);
      const children = placeOf(place).looks.map((tool) => {
        const button = lookButton(tool);
        const id = `${tool}:${place}`;
        if (tool !== "ping") {
          button.addEventListener("click", () => { if (!isDone(game, id)) doAct({ type: "look", id }); });
          return button;
        }
        const pick = element("select", { "aria-label": "Address to ping" }, known.map((a) => element("option", { value: a, text: a })));
        const mark = () => {
          const done = isDone(game, id, pick.value);
          button.querySelector(".lm-cost").textContent = costText("ping", id, pick.value);
          button.setAttribute("aria-disabled", String(done || !known.length));
        };
        if (known.includes(drawLooks.to)) pick.value = drawLooks.to;
        pick.addEventListener("change", () => { drawLooks.to = pick.value; mark(); });
        button.addEventListener("click", () => {
          if (known.length && !isDone(game, id, pick.value)) { drawLooks.to = pick.value; doAct({ type: "look", id, to: pick.value }); }
        });
        mark();
        return element("div", { class: "lm-ping" }, [button, known.length
          ? element("label", { class: "lm-ping-to" }, [element("span", { text: "Address:" }), pick])
          : element("p", { class: "lab-muted", text: "You have no address yet. Another look must show you one." })]);
      });
      looks.replaceChildren(element("p", { class: "lm-here", text: `${placeOf(place).name}:` }), ...children);
      if (focusKey) {
        const again = looks.querySelector(`button[data-key="${focusKey}"]`);
        if (again) again.focus({ preventScroll: true });
      }
    }

    function table(t) {
      return element("table", { class: "lm-table" }, [
        element("thead", {}, [element("tr", {}, t.head.map((h) => element("th", { scope: "col", text: h })))]),
        element("tbody", {}, t.rows.map((r) => element("tr", {}, r.map((c) => element("td", { text: c })))))]);
    }

    function page(entry, open) {
      const kids = [element("p", { class: "lm-page-title" }, [
        element("span", { text: entry.type === "look" ? entry.look.title : entry.title }),
        element("span", { class: "lab-muted", text: ` (+${entry.minutes} min)` })])];
      if (entry.type === "look") {
        const x = entry.look;
        const body = x.table ? table(x.table) : element("pre", { class: "lm-list", text: x.lines.join("\n") });
        kids.push(element("div", { class: "lm-scroll", "data-title": x.title }, [body]));
        if (x.tool === "packets") kids.push(element("p", { class: "lab-muted lm-narrow", text: "Scroll the table sideways to see every column." }));
        if (x.note) kids.push(element("p", { class: "lab-muted", text: x.note }));
        if (entry.stale) kids.push(element("p", { class: "lab-muted", text: "From before your last fix." }));
      } else {
        kids.push(element("p", { class: entry.right ? "lab-ok" : "lab-bad", text: `${entry.right ? "✓" : "✗"} ${entry.text}` }));
      }
      return element("div", { class: "lm-page" + (open ? " lm-new" : "") }, kids);
    }

    function drawNotebook() {
      if (!game.log.length) {
        pages.replaceChildren(element("p", { class: "lab-muted", text: "Empty. Everything you find is kept here, so you can compare." }));
        return;
      }
      const lastFix = game.log.map((e) => e.type === "report" && e.right).lastIndexOf(true);
      pages.replaceChildren(...game.log.map((e, i) => page({ ...e, stale: i < lastFix }, i === game.log.length - 1)).reverse());
      pages.scrollTop = 0;
      // A listing wider than its box can be scrolled from the keyboard too.
      pages.querySelectorAll(".lm-scroll").forEach((b) => {
        if (b.scrollWidth <= b.clientWidth) return;
        Object.entries({ tabindex: "0", role: "region", "aria-label": `${b.dataset.title}, scrolls sideways` }).forEach(([k, v]) => b.setAttribute(k, v));
      });
    }

    function drawAsk() {
      ask.hidden = !(game.phase === "work" && game.question);
      if (ask.hidden) return;
      const q = QUESTIONS[game.question];
      ask.replaceChildren(
        element("p", { class: "lm-panel-title", text: "The owner asks" }),
        element("p", { text: q.text }),
        element("div", { class: "lm-answers" }, q.options.map((o) => {
          const tried = game.log.some((e) => e.type === "answer" && e.id === o.id);
          const button = element("button", { type: "button", text: tried ? `✗ ${o.text}` : o.text });
          if (tried) button.disabled = true;
          button.addEventListener("click", () => {
            doAct({ type: "answer", id: o.id });
            if (game.phase === "work") (game.question ? ask : placeButtons[PLACES.findIndex((p) => p.id === place)]).focus();
          });
          return button;
        })),
        element("p", { class: "lab-muted", text: `You can still look around first. A wrong answer costs ${WRONG_ANSWER} minutes.` }));
    }

    function drawEnd() {
      end.hidden = game.phase === "work";
      story.hidden = !end.hidden;
      side.hidden = !end.hidden;
      main.classList.toggle("lm-done", !end.hidden);
      if (end.hidden) return;
      const closed = game.phase === "closed";
      const top = topMark(game);
      const faults = game.route.faults;
      const kids = [element("p", { class: "lm-result" }, [
        element("span", { class: closed ? "lab-ok" : "lab-bad", text: closed ? "✓ Case closed. " : `✗ Case not closed: ${game.wrong >= WRONG_REPORTS ? "that was the second wrong report" : "the half hour is over"}. ` }),
        element("span", { text: closed ? `${mins(game.minutes)} on the clock.` : `You put right ${game.found.length} of ${faults.length}.` })])];
      if (closed) {
        kids.push(element("p", { text: top ? `Top mark: inside the target time of ${game.par} minutes.`
          : game.minutes > game.par ? `The target time for the top mark was ${game.par} minutes.`
          : "No top mark: you reported a fault before a look had shown it." }));
        kids.push(element("p", {}, [element("span", { text: "Completion code: " }),
          element("strong", { class: "game-done-code", text: Play.completionCode(KIND, game.code, packScore(top, game.minutes)) })]));
      }
      kids.push(element("p", { class: "lm-panel-title", text: "The message's path" }));
      kids.push(element("ol", { class: "lm-path" }, PATH.map((step, i) => {
        const bad = faults.filter(step.has);
        return element("li", { class: bad.length ? "lm-broken" : "" }, [
          element("p", {}, [element("span", { class: bad.length ? "lab-bad" : "lab-ok", text: bad.length ? "✗ Fault. " : "✓ Good. " }), element("span", { text: `${i + 1}. ${step.text}` })]),
          ...bad.map((f) => element("p", { class: "lm-story-line", text: faultStory(f) }))]);
      })));
      kids.push(element("p", { class: "lm-panel-title", text: `The shortest route that proves it: ${game.route.minutes} minutes` }));
      kids.push(element("ul", { class: "lm-route" }, game.route.keys.map((k) => element("li", { text: `Look: ${lookName(k)}` }))
        .concat(faults.map((f) => element("li", { text: `Report: ${placeOf(f.place).name}. ${fixOf(f.fix).text} (${fixOf(f.fix).minutes} min)` })))));
      const again = element("button", { type: "button", class: "lab-primary", text: "New game" });
      again.addEventListener("click", () => start(Play.randomCode(), true));
      kids.push(element("p", { class: "game-end-buttons" }, [again]));
      end.replaceChildren(...kids);
    }

    function render() {
      const active = document.activeElement;
      const key = looks.contains(active) ? active.getAttribute("data-key") : null;
      clock.textContent = `Clock: ${game.minutes} of ${LIMIT} min`;
      drawLooks(key);
      drawNotebook();
      drawAsk();
      drawEnd();
    }

    box.replaceChildren(bar, controls.form, story, end, ask, main, live);
    start(firstCode(), false);
  }

  const startAll = () => document.querySelectorAll("div.game[data-kind='lostmsg']").forEach(build);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startAll);
  else startAll();
})();
