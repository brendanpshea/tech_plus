// The Help Desk game's tickets (theme/games/helpdesk.js). Each ticket is one opening line
// with several possible causes; the game code draws which cause is true. The format, the
// rules every ticket must pass, and how to write one are in docs/games.md. Check this file
// with:  node tools/check_tickets.js

(function () {
  "use strict";

  const TICKETS = [
    // Lecture 6: the lecture's own ticket, "No signal". This one is the format example:
    // its comments say what each part is for.
    {
      id: "monitor",
      lecture: 6,
      title: "No signal",
      caller: "student",
      callerName: "Student",
      opening: "My second monitor just says 'No signal.' The laptop's own screen is fine.",
      setup: "A Windows laptop on a shared desk. One USB-C cable runs from the laptop to a monitor that has USB-C and HDMI inputs.",
      fixed: "The desktop appears on the second monitor.",
      notFixed: "The monitor still says 'No signal.'",

      // Step 1. What the user can tell you. No answer points at one cause alone, and each
      // question sorts the causes differently, so the second one is worth its minute.
      asks: [
        { id: "changed", label: "What changed since it last worked?", minutes: 1,
          answers: [
            { causes: ["input", "plug", "port", "mode"], text: "Nothing that I know of. It is the same laptop and the same cable as always." },
            { causes: ["cable", "driver"], text: "The laptop updated overnight. I also left my cable at home, so I brought another one." },
          ] },
        { id: "moved", label: "Has the laptop left this desk since it last worked?", minutes: 1,
          answers: [
            { causes: ["input", "plug"], text: "No. I left it here last night, and someone else used this desk." },
            { causes: ["port", "mode", "cable", "driver"], text: "Yes. I took it with me yesterday, and I plugged it in here again this morning." },
          ] },
      ],

      // Step 3. What you can see for yourself. Each cause has one check that settles it.
      checks: [
        { id: "menu", label: "Press the monitor's menu button", minutes: 2,
          normal: "The monitor's own menu appears. Its input is set to USB-C.",
          findings: [{ causes: ["input"], text: "The monitor's own menu appears. Its input is set to HDMI, and nothing is plugged into HDMI." }] },
        { id: "cable", label: "Follow the cable from end to end", minutes: 2,
          normal: "The cable is pushed in firmly at the laptop and at the monitor.",
          findings: [{ causes: ["plug"], text: "At the monitor, the plug is hanging half out of its socket." }] },
        { id: "symbols", label: "Read the symbols beside the laptop's ports", minutes: 2,
          normal: "The cable is in the USB-C port with a display symbol beside it.",
          findings: [{ causes: ["port"], text: "The cable is in a USB-C port with no display symbol. The port next to it has one." }] },
        { id: "project", label: "Press the Windows key + P on the laptop", minutes: 2,
          normal: "The list opens with Extend selected.",
          findings: [
            { causes: ["mode"], text: "The list opens with PC screen only selected." },
            { causes: ["driver"], text: "The list opens, but choosing Extend changes nothing." },
          ] },
        { id: "label", label: "Read the label on the cable", minutes: 2,
          normal: "The cable's label says 40Gbps and 240W.",
          findings: [{ causes: ["cable"], text: "The cable's label says 60W, for charging. It names no speed for data or video." }] },
        { id: "devman", label: "Find the graphics card in Device Manager", minutes: 2,
          normal: "The graphics card is listed with no problem.",
          findings: [{ causes: ["driver"], text: "The graphics card is listed with a warning mark. Its status says the driver has a problem." }] },
      ],

      // Steps 2 and 4. Each theory, the fix that follows from it, and the note for the ticket.
      causes: [
        { id: "input", theory: "The monitor is set to the wrong input", fix: "Switch the monitor's input to USB-C",
          minutes: 2, confirm: "menu", note: "Monitor was set to the HDMI input; switched it to USB-C.",
          giveaways: ["hdmi", "input", "console"] },
        { id: "plug", theory: "The cable has come loose at one end", fix: "Push the cable in firmly at both ends",
          minutes: 2, confirm: "cable", note: "Cable was half out at the monitor; pushed it back in.",
          giveaways: ["loose", "bumped", "knocked", "half out"] },
        { id: "port", theory: "The cable is in a port that can't carry video", fix: "Move the cable to the port with the display symbol",
          minutes: 2, confirm: "symbols", note: "Cable was in a USB-C port without video; moved it to the display port.",
          giveaways: ["different port", "other port", "wrong port", "symbol"] },
        { id: "mode", theory: "The laptop is set to use only its own screen", fix: "Choose Extend with the Windows key + P",
          minutes: 2, confirm: "project", note: "Laptop was set to PC screen only; set it back to Extend.",
          giveaways: ["projector", "presented", "screen only", "extend"] },
        { id: "cable", theory: "The cable can't carry a video signal", fix: "Swap in a cable labeled for high-speed data",
          minutes: 3, confirm: "label", note: "Cable was made for charging only; swapped in one labeled 40Gbps.",
          giveaways: ["charging", "charger", "label", "slow"] },
        { id: "driver", theory: "The graphics card's driver has stopped working", fix: "Install a new driver from the maker's website",
          minutes: 15, confirm: "devman", note: "Graphics driver had a problem after the update; installed the maker's driver.",
          giveaways: ["driver", "install", "graphics", "warning"] },
      ],

      // Step 5. The fix works, but does the user's own work?
      verify: {
        label: "Open the user's slides and drag them to the second monitor",
        minutes: 2,
        pass: "The slides open and sit on the second monitor at full size.",
        residual: {
          found: "The picture is there, but blurry: the monitor came back at a low resolution. You set it to the recommended one.",
          minutes: 1,
        },
        callback: "An hour later the student is back: everything on the second monitor is blurry. It came back at a low resolution, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 6: the printer from the lecture's worked example.
    {
      id: "printer",
      lecture: 6,
      title: "Nothing prints",
      caller: "office-worker",
      callerName: "Office worker",
      opening: "I press print, and nothing comes out of the printer.",
      setup: "A USB inkjet printer on a desk, connected by a USB cable to a Windows laptop.",
      fixed: "The printer prints a test page.",
      notFixed: "Nothing comes out of the printer.",

      asks: [
        { id: "changed", label: "What changed since it last worked?", minutes: 1,
          answers: [
            { causes: ["default", "driver"], text: "The laptop updated overnight. It was fine before that." },
            { causes: ["cable", "power", "tray", "ink"], text: "Nothing on the laptop. It has not updated or asked me anything." },
          ] },
        { id: "printer", label: "What has happened to the printer since then?", minutes: 1,
          answers: [
            { causes: ["cable", "power"], text: "We moved the desks yesterday, and the printer went with them." },
            { causes: ["default", "driver", "tray", "ink"], text: "Nothing. It has not moved, and it was busy all day yesterday." },
          ] },
      ],

      checks: [
        { id: "cable", label: "Follow the USB cable from end to end", minutes: 2,
          normal: "The cable is pushed in firmly at the printer and at the laptop.",
          findings: [{ causes: ["cable"], text: "At the printer, the plug is hanging half out of its socket." }] },
        { id: "light", label: "Look at the printer's power light", minutes: 2,
          normal: "The power light is on.",
          findings: [{ causes: ["power"], text: "The power light is off. The switch on the power strip is off." }] },
        { id: "printers", label: "Open the list of printers on the laptop", minutes: 2,
          normal: "This printer is the default printer.",
          findings: [
            { causes: ["default"], text: "A different printer is the default. This printer is in the list, but it is not the default." },
            { causes: ["cable", "power"], text: "This printer is the default printer, but it is shown as offline." },
          ] },
        { id: "devman", label: "Find the printer in Device Manager", minutes: 2,
          normal: "The printer is listed with its maker's name and no problem.",
          findings: [
            { causes: ["driver"], text: "The printer is listed with a warning mark. Its status says the driver has a problem." },
            { causes: ["cable", "power"], text: "The printer is not in the list of connected devices." },
          ] },
        { id: "tray", label: "Look in the paper tray", minutes: 2,
          normal: "The tray holds a stack of paper.",
          findings: [{ causes: ["tray"], text: "The tray has no paper in it." }] },
        { id: "levels", label: "Read the ink levels in the maker's app", minutes: 2,
          normal: "Every ink level is shown as more than half full.",
          findings: [
            { causes: ["ink"], text: "The black ink level is shown as empty." },
            { causes: ["cable", "power"], text: "The app cannot reach the printer, so it shows no ink levels." },
          ] },
      ],

      causes: [
        { id: "cable", theory: "The USB cable has come loose", fix: "Push the USB cable in firmly at both ends",
          minutes: 2, confirm: "cable", note: "USB cable was half out at the printer after the move; pushed it back in.",
          giveaways: ["cable", "plug", "loose", "half out", "unplugged"] },
        { id: "power", theory: "The printer has no power", fix: "Switch the power strip on",
          minutes: 2, confirm: "light", note: "Printer's power strip was switched off after the move; switched it on.",
          giveaways: ["power", "switch", "strip", "light", "turned off"] },
        { id: "default", theory: "Another printer is the default printer", fix: "Set this printer as the default printer",
          minutes: 3, confirm: "printers", note: "A different printer had become the default after the update; set this one as the default.",
          giveaways: ["default", "another printer", "other printer", "different printer", "wrong printer"] },
        { id: "driver", theory: "The printer's driver has stopped working", fix: "Install a new driver from the maker's website",
          minutes: 15, confirm: "devman", note: "Printer's driver had a problem after the update; installed the maker's driver.",
          giveaways: ["driver", "install", "maker", "reinstall", "software"] },
        { id: "tray", theory: "The paper tray has run empty", fix: "Load paper into the tray",
          minutes: 2, confirm: "tray", note: "Paper tray was empty; loaded paper.",
          giveaways: ["paper", "tray", "empty", "no sheets", "jam"] },
        { id: "ink", theory: "The printer has no ink left", fix: "Install a new ink cartridge",
          minutes: 5, confirm: "levels", note: "Black ink was used up; installed a new cartridge.",
          giveaways: ["ink", "cartridge", "ran out", "used up", "empty"] },
      ],

      verify: {
        label: "Print a document from the user's own app",
        minutes: 2,
        pass: "The document prints from the user's own app, and all the pages are there.",
        residual: {
          found: "Only the first page prints: the app was set to print one page. You set it to print all the pages.",
          minutes: 1,
        },
        callback: "An hour later the office worker is back: only the first page of the report printed. The app was set to print one page, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 6: the headset from the lecture's "Your turn", with Lecture 5's Bluetooth.
    {
      id: "headset",
      lecture: 6,
      title: "No sound",
      caller: "student",
      callerName: "Student",
      opening: "I put on my headset, and I hear nothing.",
      setup: "A wireless headset with a microphone, and a Windows laptop on a desk. The headset connects to the laptop by Bluetooth.",
      fixed: "A test sound plays through the headset.",
      notFixed: "There is still no sound in the headset.",

      asks: [
        { id: "changed", label: "What changed since it last worked?", minutes: 1,
          answers: [
            { causes: ["output", "driver"], text: "The laptop updated overnight. It was fine before that." },
            { causes: ["off", "unpaired", "phone", "volume"], text: "Nothing on the laptop. I have not touched it since Friday." },
          ] },
        { id: "where", label: "Where has the headset been since then?", minutes: 1,
          answers: [
            { causes: ["phone", "volume"], text: "On my head. I listened to music on my phone on the way here." },
            { causes: ["off", "unpaired", "output", "driver"], text: "In my bag. I took it out just now." },
          ] },
      ],

      checks: [
        { id: "light", label: "Look at the headset's power light", minutes: 2,
          normal: "The light on the headset is on.",
          findings: [{ causes: ["off"], text: "The light on the headset is off." }] },
        { id: "btlist", label: "Open the laptop's list of Bluetooth devices", minutes: 2,
          normal: "The headset is in the list, and it shows as connected.",
          findings: [
            { causes: ["unpaired"], text: "The headset is not in the list at all." },
            { causes: ["off", "phone"], text: "The headset is in the list, but it shows as not connected." },
          ] },
        { id: "outputs", label: "Open the laptop's sound settings and read the output", minutes: 2,
          normal: "The headset is the chosen sound output.",
          findings: [
            { causes: ["output"], text: "The laptop's own speakers are the chosen sound output. The headset is in the list." },
            { causes: ["off", "unpaired", "phone"], text: "The laptop's own speakers are the chosen sound output. The headset is not in the list." },
          ] },
        { id: "devman", label: "Find the headset in Device Manager", minutes: 2,
          normal: "The headset is listed with its maker's name and no problem.",
          findings: [
            { causes: ["driver"], text: "The headset is listed with a warning mark. Its status says the driver has a problem." },
            { causes: ["unpaired"], text: "The headset is not in the list." },
          ] },
        { id: "phone", label: "Open the Bluetooth list on the user's phone", minutes: 2,
          normal: "The headset is not connected to the phone.",
          findings: [{ causes: ["phone"], text: "The headset is in the phone's list, and it shows as connected." }] },
        { id: "level", label: "Read the headset's volume level on the laptop", minutes: 2,
          normal: "The volume is set to more than half.",
          findings: [
            { causes: ["volume"], text: "The headset is the chosen output, and its volume is at zero." },
            { causes: ["off", "unpaired", "phone"], text: "The laptop shows the volume of its own speakers, not the headset's." },
          ] },
      ],

      causes: [
        { id: "off", theory: "The headset is switched off", fix: "Switch the headset on",
          minutes: 2, confirm: "light", note: "Headset was switched off after being in a bag; switched it on.",
          giveaways: ["off", "switch", "light", "battery", "power"] },
        { id: "unpaired", theory: "The headset is not paired with the laptop", fix: "Pair the headset with the laptop",
          minutes: 3, confirm: "btlist", note: "Headset was not paired with the laptop; paired it again.",
          giveaways: ["pair", "paired", "bluetooth", "connect", "list"] },
        { id: "output", theory: "The sound is going to the laptop's speakers", fix: "Choose the headset as the sound output",
          minutes: 2, confirm: "outputs", note: "Sound output had changed to the laptop's speakers after the update; chose the headset.",
          giveaways: ["speaker", "speakers", "output", "choose", "chosen"] },
        { id: "driver", theory: "The headset's driver has stopped working", fix: "Install a new driver from the maker's website",
          minutes: 15, confirm: "devman", note: "Headset's driver had a problem after the update; installed the maker's driver.",
          giveaways: ["driver", "install", "maker", "software", "warning"] },
        { id: "phone", theory: "The headset is connected to another device", fix: "Connect the headset to the laptop instead",
          minutes: 2, confirm: "phone", note: "Headset was still connected to the user's phone; connected it to the laptop.",
          giveaways: ["connected", "connect", "paired", "still"] },
        { id: "volume", theory: "The headset's volume is all the way down", fix: "Turn the headset's volume up",
          minutes: 2, confirm: "level", note: "Headset's volume was at zero; turned it up.",
          giveaways: ["volume", "quiet", "turned", "loud"] },
      ],

      verify: {
        label: "Make a test call in the user's own video app",
        minutes: 2,
        pass: "The student hears the other person in the headset, and the other person hears the student.",
        residual: {
          found: "The student hears the other person, but the other person cannot hear the student: the video app was set to use a different microphone. You set it to the headset's microphone.",
          minutes: 1,
        },
        callback: "An hour later the student is back: in the video app, the other people cannot hear them. The app was set to use a different microphone, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 7: the slow laptop. Three pairs: something new was added, someone else used
    // the laptop, or neither.
    {
      id: "slow-laptop",
      lecture: 7,
      title: "Very slow laptop",
      caller: "student",
      callerName: "Student",
      opening: "My laptop got very slow.",
      setup: "A Windows laptop with 8 GB of RAM, on a desk. The student is using their own account.",
      fixed: "The laptop answers quickly again.",
      notFixed: "The laptop is still very slow.",

      asks: [
        { id: "added", label: "Have you added anything to the laptop lately?", minutes: 1,
          answers: [
            { causes: ["startup", "cpu"], text: "Yes. On Saturday I added a new app for my club." },
            { causes: ["otheruser", "apps", "frozen", "busy"], text: "No. I have the same things on it as last month." },
          ] },
        { id: "others", label: "Has anyone else used the laptop lately?", minutes: 1,
          answers: [
            { causes: ["otheruser", "apps"], text: "Yes. My cousin borrowed it last night." },
            { causes: ["startup", "cpu", "frozen", "busy"], text: "No. I am the only person who uses it." },
          ] },
      ],

      checks: [
        { id: "cpu", label: "Read the CPU column in Task Manager", minutes: 2,
          normal: "No app is using much of the CPU.",
          findings: [
            { causes: ["cpu"], text: "The new club app uses nearly all the CPU, although the student is not using it." },
            { causes: ["busy"], text: "The video app uses nearly all the CPU. Its window shows a progress bar that is still moving." },
          ] },
        { id: "memory", label: "Read the memory column in Task Manager", minutes: 2,
          normal: "Less than half of the memory is in use.",
          findings: [
            { causes: ["startup"], text: "Memory is nearly full. The new club app uses the largest share." },
            { causes: ["otheruser"], text: "Memory is nearly full, but the apps in this account use only a little memory." },
            { causes: ["apps"], text: "Memory is nearly full. A game, a video call, a photo editor, and a browser are open. The student needs none of them now." },
            { causes: ["frozen"], text: "Memory is nearly full. The drawing app uses the largest share." },
          ] },
        { id: "status", label: "Read the status column in Task Manager", minutes: 2,
          normal: "Every app shows Running.",
          findings: [{ causes: ["frozen"], text: "The drawing app shows Not responding." }] },
        { id: "startlist", label: "Open the Startup tab in Task Manager", minutes: 2,
          normal: "No large app is set to start at sign-in.",
          findings: [{ causes: ["startup"], text: "The new club app is set to start at every sign-in." }] },
        { id: "accounts", label: "Look at the accounts on the sign-in screen", minutes: 2,
          normal: "Only the student's account is signed in.",
          findings: [{ causes: ["otheruser"], text: "A second account, for the cousin, is still signed in." }] },
      ],

      causes: [
        { id: "startup", theory: "A new app starts itself at every sign-in", fix: "Turn it off in the Startup tab, then restart",
          minutes: 4, confirm: "startlist", note: "New club app started at sign-in and used much of the memory; turned that off.",
          giveaways: ["sign in", "sign-in", "startup", "start", "memory"] },
        { id: "cpu", theory: "A faulty app is keeping the CPU busy", fix: "End that app's task in Task Manager",
          minutes: 2, confirm: "cpu", note: "Club app was using nearly all the CPU for no reason; ended its task.",
          giveaways: ["cpu", "processor", "busy", "fan"] },
        { id: "otheruser", theory: "Another account is still signed in", fix: "Have that person save their work and sign out",
          minutes: 3, confirm: "accounts", note: "Cousin's account was still signed in with apps open; signed it out.",
          giveaways: ["account", "signed in", "switch", "log"] },
        { id: "apps", theory: "Too many apps are open at the same time", fix: "Close the apps that are not in use",
          minutes: 2, confirm: "memory", note: "Many apps left open in the student's account filled the memory; closed them.",
          giveaways: ["open", "many", "tabs", "left"] },
        { id: "frozen", theory: "A frozen app is still holding memory", fix: "End the task of the app that is not responding",
          minutes: 2, confirm: "status", note: "Drawing app was not responding and held much of the memory; ended its task.",
          giveaways: ["frozen", "stuck", "responding", "crash"] },
        { id: "busy", theory: "An app is still working on a big job", fix: "Wait for the app to finish its job",
          minutes: 15, confirm: "cpu", note: "Video app was still saving a large video; waited for it to finish.",
          giveaways: ["video", "saving", "job", "export", "progress"] },
      ],

      verify: {
        label: "Open the user's class essay and type in it",
        minutes: 2,
        pass: "The essay opens quickly, and the words appear as the student types.",
        residual: {
          found: "The laptop is quick now, but the essay has changes that are not saved. You ask the student to save it.",
          minutes: 1,
        },
        callback: "An hour later the student is back: the newest part of the essay is gone. It was never saved, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 8: the teacher's file. Three pairs: one file by email, a week of work by
    // email, or a file on the class shared drive.
    {
      id: "teacher-file",
      lecture: 8,
      title: "A file will not open",
      caller: "student",
      callerName: "Student",
      opening: "I can't open the file my teacher sent.",
      setup: "A Windows laptop on a desk, used with a student account. The school also has a class shared drive.",
      fixed: "The teacher's work opens on the screen.",
      notFixed: "The file still does not open.",

      asks: [
        { id: "how", label: "How did the file get to you?", minutes: 1,
          answers: [
            { causes: ["noapp", "ext", "zip", "partial"], text: "It came in an email, and I saved it on this laptop." },
            { causes: ["perm", "moved"], text: "The teacher put it on the class drive and gave me the path." },
          ] },
        { id: "holds", label: "What did the teacher say is in it?", minutes: 1,
          answers: [
            { causes: ["zip", "partial"], text: "All of the work for this week, together." },
            { causes: ["noapp", "ext", "perm", "moved"], text: "One worksheet, for today." },
          ] },
      ],

      checks: [
        { id: "name", label: "Show the file's full name, with its extension", minutes: 2,
          normal: "The name ends in .docx.",
          findings: [
            { causes: ["ext"], text: "The name has no extension at all." },
            { causes: ["zip"], text: "The name ends in .zip." },
            { causes: ["moved"], text: "There is no file to show at the path the teacher gave." },
          ] },
        { id: "props", label: "Open the file's Properties and read the size", minutes: 2,
          normal: "The size is 240 KB.",
          findings: [
            { causes: ["partial"], text: "The size is 0 bytes." },
            { causes: ["moved"], text: "There is no file at the path, so there are no Properties to read." },
          ] },
        { id: "apps", label: "Look for an app that opens .docx files", minutes: 2,
          normal: "A word processor on the laptop opens .docx files.",
          findings: [{ causes: ["noapp"], text: "No app on the laptop is set to open .docx files, and there is no word processor." }] },
        { id: "perms", label: "Read the file's permissions list", minutes: 2,
          normal: "The student's account may read the file.",
          findings: [
            { causes: ["perm"], text: "The list has two groups. The student is not in either group, and has no entry." },
            { causes: ["moved"], text: "There is no file at the path, so there is no list to read." },
          ] },
        { id: "path", label: "Follow the file's path, one folder at a time", minutes: 2,
          normal: "The path leads to the file.",
          findings: [{ causes: ["moved"], text: "The last folder in the path does not hold the file. The file is now in a folder named Week 3." }] },
      ],

      causes: [
        { id: "noapp", theory: "The laptop has no app for this file type", fix: "Install a word processor from its maker or app store",
          minutes: 15, confirm: "apps", note: "No app on the laptop opened .docx files; installed a word processor.",
          giveaways: ["app", "install", "program", "word processor"] },
        { id: "ext", theory: "The file's name has lost its extension", fix: "Rename the file so that it ends in .docx",
          minutes: 2, confirm: "name", note: "File name had no extension; renamed it to end in .docx.",
          giveaways: ["name", "extension", "docx", "renamed"] },
        { id: "zip", theory: "The work is inside a zipped folder", fix: "Extract the folder, then open the worksheet",
          minutes: 3, confirm: "name", note: "Work was in a zipped folder; extracted it first.",
          giveaways: ["zip", "extract", "folder", "compress"] },
        { id: "partial", theory: "The download of the file did not finish", fix: "Download the file from the email again",
          minutes: 4, confirm: "props", note: "File had a size of 0 bytes; downloaded it again from the email.",
          giveaways: ["download", "finish", "0 bytes", "internet"] },
        { id: "perm", theory: "The student is not allowed to open the file", fix: "Ask the teacher to give read permission",
          minutes: 5, confirm: "perms", note: "Student had no read permission on the class drive; the teacher added it.",
          giveaways: ["permission", "allowed", "account", "denied"] },
        { id: "moved", theory: "The file was moved to another folder", fix: "Open the file in its new folder",
          minutes: 2, confirm: "path", note: "File had been moved, so the old path was wrong; opened it in Week 3.",
          giveaways: ["moved", "folder", "gone", "missing"] },
      ],

      verify: {
        label: "Open the worksheet, type an answer, and save it",
        minutes: 2,
        pass: "The worksheet opens, and the student's answer saves.",
        residual: {
          found: "The worksheet opens, but it will not save: it is read-only. You save a copy in the student's own folder.",
          minutes: 1,
        },
        callback: "An hour later the student is back: the answers will not save. The worksheet is read-only, and no one tried to save.",
        callbackMinutes: 15,
      },
    },
    // Lecture 11: the internet is down. Three pairs: the whole office, a desk that was
    // moved, or one laptop's settings.
    {
      id: "internet-down",
      lecture: 11,
      title: "No internet",
      caller: "office-worker",
      callerName: "Office worker",
      opening: "The internet is down.",
      setup: "A small office. The laptop on this desk has an Ethernet cable to one internet box on a shelf. Other people work on their own computers.",
      fixed: "Web pages open on the laptop again.",
      notFixed: "Web pages still do not open.",

      asks: [
        { id: "others", label: "Can other people here get online?", minutes: 1,
          answers: [
            { causes: ["power", "outage"], text: "No. The others in the office are complaining too." },
            { causes: ["plug", "broken", "dns", "address"], text: "Yes. The people near me are working as usual." },
          ] },
        { id: "desk", label: "Has anything at your desk been moved lately?", minutes: 1,
          answers: [
            { causes: ["plug", "broken"], text: "Yes. I moved my desk to the other wall yesterday afternoon." },
            { causes: ["power", "outage", "dns", "address"], text: "No. My desk is the same as last week." },
          ] },
      ],

      checks: [
        { id: "lights", label: "Look at the lights on the internet box", minutes: 2,
          normal: "Power and Internet are on. The light for this desk's port blinks.",
          findings: [
            { causes: ["power"], text: "Every light on the box is off." },
            { causes: ["outage"], text: "Power is on. The Internet light is off." },
            { causes: ["plug", "broken"], text: "Power and Internet are on. The light for this desk's port is off." },
          ] },
        { id: "page", label: "Open the provider's outage page on a phone, over cellular", minutes: 2,
          normal: "The page shows no problems in this area.",
          findings: [{ causes: ["outage"], text: "The page shows that service is down in this area." }] },
        { id: "ends", label: "Check both ends of the laptop's Ethernet cable", minutes: 2,
          normal: "The cable is pushed in firmly at the laptop and at the box.",
          findings: [{ causes: ["plug"], text: "At the laptop, the plug is hanging half out of its socket." }] },
        { id: "tester", label: "Test the laptop's cable with a cable tester", minutes: 3,
          normal: "All eight wires arrive at the other end.",
          findings: [{ causes: ["broken"], text: "Seven wires arrive at the other end. Wire 3 does not arrive." }] },
        { id: "settings", label: "Read the laptop's settings with ipconfig /all", minutes: 2,
          normal: "DHCP Enabled says Yes. The DNS Servers line matches the other computers here.",
          findings: [
            { causes: ["dns"], text: "DHCP Enabled says Yes. The DNS Servers line does not match the other computers here." },
            { causes: ["address"], text: "DHCP Enabled says No. A coworker's computer shows the same IPv4 address." },
            { causes: ["power", "plug", "broken"], text: "The Ethernet card shows no IPv4 address and no Default Gateway." },
          ] },
      ],

      causes: [
        { id: "power", theory: "The internet box has no power", fix: "Plug the box into power again",
          minutes: 2, confirm: "lights", note: "Internet box had no power, so the whole office was offline; plugged it in.",
          giveaways: ["power", "lights", "socket", "switched off"] },
        { id: "outage", theory: "The provider's service is down in this area", fix: "Wait for the provider to restore service",
          minutes: 15, confirm: "page", note: "Provider reported an outage in this area; told the office and waited.",
          giveaways: ["provider", "outage", "area", "street"] },
        { id: "plug", theory: "The laptop's cable has come loose", fix: "Push the cable in firmly at both ends",
          minutes: 2, confirm: "ends", note: "Cable was half out at the laptop after the desk move; pushed it in.",
          giveaways: ["cable", "plug", "loose", "half out"] },
        { id: "broken", theory: "A wire in the laptop's cable is broken", fix: "Replace the cable with a tested one",
          minutes: 3, confirm: "tester", note: "Cable had a broken wire after the desk move; replaced it with a tested cable.",
          giveaways: ["cable", "wire", "broken", "crushed"] },
        { id: "dns", theory: "The laptop has a wrong DNS server setting", fix: "Set the laptop to get its DNS server by DHCP",
          minutes: 3, confirm: "settings", note: "Laptop had a wrong DNS server typed in; set it to get one by DHCP.",
          giveaways: ["dns", "name", "setting", "server"] },
        { id: "address", theory: "A hand-typed IP address clashes with another", fix: "Set the laptop to get its IP address by DHCP",
          minutes: 3, confirm: "settings", note: "Laptop had a typed IP address that another device also used; set it to DHCP.",
          giveaways: ["address", "typed", "dhcp", "setting"] },
      ],

      verify: {
        label: "Open the site the user needs, and ask a coworker to try",
        minutes: 2,
        pass: "The user's site opens, and the coworker is online too.",
        residual: {
          found: "The site opens, but the user's last email is still waiting, unsent. You ask the user to send it again.",
          minutes: 1,
        },
        callback: "An hour later the office worker is back: a client never got the morning's email. It was still waiting to be sent, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 12: the school site. Three pairs: the browser was changed, a different
    // laptop, or neither.
    {
      id: "school-site",
      lecture: 12,
      title: "The site looks wrong",
      caller: "student",
      callerName: "Student",
      opening: "The school site looks wrong since this morning.",
      setup: "A laptop with the school's course site open. The page loads. Other students nearby are using the same site.",
      fixed: "The site looks right and works.",
      notFixed: "The site is still not right.",

      asks: [
        { id: "changed", label: "Have you added or changed anything in your browser?", minutes: 1,
          answers: [
            { causes: ["ext", "zoom"], text: "Yes. Last night I was setting up some things in my browser." },
            { causes: ["cache", "popup", "old", "sync"], text: "No. I have left it as it was." },
          ] },
        { id: "usual", label: "Is this the computer you usually use?", minutes: 1,
          answers: [
            { causes: ["old", "sync"], text: "No. This is a spare laptop, and I signed in to the browser on it today." },
            { causes: ["ext", "zoom", "cache", "popup"], text: "Yes. It is my own laptop, the same as always." },
          ] },
      ],

      checks: [
        { id: "reload", label: "Reload the page without the cache", minutes: 2,
          normal: "The page looks the same as before.",
          findings: [{ causes: ["cache"], text: "The page now looks right, like the page on a classmate's screen." }] },
        { id: "extlist", label: "Turn off the extensions one at a time, and reload", minutes: 2,
          normal: "The page looks the same with each extension off.",
          findings: [
            { causes: ["ext"], text: "With one extension off, the page looks right. The student says it was added last night." },
            { causes: ["sync"], text: "With one extension off, the page looks right. The student says it was added at home, weeks ago." },
          ] },
        { id: "zoomlevel", label: "Read the zoom level for this site", minutes: 2,
          normal: "The zoom for this site is 100%.",
          findings: [{ causes: ["zoom"], text: "The zoom for this site is 200%. Other sites are at 100%." }] },
        { id: "bar", label: "Press Sign in, and look at the address bar", minutes: 2,
          normal: "The sign-in window opens. The address bar shows no new mark.",
          findings: [{ causes: ["popup"], text: "Nothing opens. A small window mark with a cross appears in the address bar." }] },
        { id: "version", label: "Compare the browser's version with the site's list", minutes: 2,
          normal: "The browser and its version are on the site's list.",
          findings: [{ causes: ["old"], text: "The site lists this browser from version 131. This laptop has version 128." }] },
      ],

      causes: [
        { id: "cache", theory: "The browser is showing old saved copies", fix: "Clear the cache, then reload the page",
          minutes: 3, confirm: "reload", note: "Site had changed and the browser used old saved copies; cleared the cache.",
          giveaways: ["cache", "old", "saved", "copy"] },
        { id: "ext", theory: "A new extension is changing the page", fix: "Disable the extension added last night",
          minutes: 3, confirm: "extlist", note: "An extension added last night changed the page; disabled it.",
          giveaways: ["extension", "add-on", "blocker", "installed"] },
        { id: "zoom", theory: "The zoom for this site is set wrong", fix: "Set the zoom for this site to 100%",
          minutes: 2, confirm: "zoomlevel", note: "Zoom for the school site was at 200%; set it back to 100%.",
          giveaways: ["zoom", "bigger", "large", "size"] },
        { id: "popup", theory: "The browser is blocking the sign-in pop-up", fix: "Allow pop-ups for the school site only",
          minutes: 2, confirm: "bar", note: "Sign-in window was blocked as a pop-up; allowed pop-ups for this site only.",
          giveaways: ["pop-up", "window", "sign in", "block"] },
        { id: "old", theory: "This browser version is too old for the site", fix: "Update the browser to a listed version",
          minutes: 15, confirm: "version", note: "Spare laptop's browser was older than the site's list allows; updated it.",
          giveaways: ["version", "update", "supported", "too old"] },
        { id: "sync", theory: "Synchronization brought over an extension", fix: "Disable that extension on this laptop",
          minutes: 3, confirm: "extlist", note: "Synchronization brought an extension from the home computer; disabled it here.",
          giveaways: ["extension", "synchron", "sync", "add-on"] },
      ],

      verify: {
        label: "Sign in, open the needed page, then reopen the browser",
        minutes: 2,
        pass: "The page looks right, and it still looks right after the browser is opened again.",
        residual: {
          found: "The page looks right, but the student's bookmark opens last term's course. You save a bookmark for the new course.",
          minutes: 1,
        },
        callback: "An hour later the student is back: the homework is not on the page. The bookmark opens last term's course, and no one looked.",
        callbackMinutes: 15,
      },
    },

    // Lecture 13: the new printer. Three pairs: the Wi-Fi was set up again, the printer
    // was moved, or neither.
    {
      id: "wifi-printer",
      lecture: 13,
      title: "Wi-Fi printer",
      caller: "office-worker",
      callerName: "Office worker",
      opening: "The new printer won't print over Wi-Fi.",
      setup: "A two-room office with a Wi-Fi router in the front room. A wireless printer with its power light on, and the user's laptop.",
      fixed: "The printer prints a test page from the laptop.",
      notFixed: "Nothing comes out of the printer.",

      asks: [
        { id: "wifi", label: "Has anyone changed the Wi-Fi since it last printed?", minutes: 1,
          answers: [
            { causes: ["passphrase", "guest"], text: "Yes. Someone set up the Wi-Fi again yesterday afternoon." },
            { causes: ["far", "microwave", "address", "paper"], text: "No. The Wi-Fi is the same as last week." },
          ] },
        { id: "moved", label: "Has the printer been moved since it last printed?", minutes: 1,
          answers: [
            { causes: ["far", "microwave"], text: "Yes. We carried it into the back room yesterday." },
            { causes: ["passphrase", "guest", "address", "paper"], text: "No. It is in the same place as before." },
          ] },
      ],

      checks: [
        { id: "panel", label: "Read the Wi-Fi status on the printer's panel", minutes: 2,
          normal: "The panel shows that it is joined to the office network.",
          findings: [
            { causes: ["passphrase"], text: "The panel shows: not joined. Passphrase not accepted." },
            { causes: ["far"], text: "The panel shows: not joined. Searching for the network." },
          ] },
        { id: "name", label: "Read the Wi-Fi name the laptop is joined to", minutes: 2,
          normal: "The laptop is joined to the office network.",
          findings: [{ causes: ["guest"], text: "The laptop is joined to the network named Office-Guest." }] },
        { id: "bars", label: "Read the signal bars on the printer's panel", minutes: 2,
          normal: "The panel shows three of four signal bars or more.",
          findings: [
            { causes: ["far"], text: "The panel shows no bars, or one bar for a moment." },
            { causes: ["passphrase"], text: "The panel shows no bars, because it is not joined." },
          ] },
        { id: "near", label: "Look at what stands near the printer", minutes: 2,
          normal: "The shelf around the printer is clear.",
          findings: [{ causes: ["microwave"], text: "A microwave oven stands right beside the printer, and it is running." }] },
        { id: "list", label: "Compare the router's device list with the laptop", minutes: 3,
          normal: "The router shows the printer at the same IP address that the laptop sends to.",
          findings: [
            { causes: ["address"], text: "The router shows the printer at 192.168.1.57. The laptop sends to 192.168.1.40." },
            { causes: ["passphrase", "far"], text: "The printer is not in the router's device list." },
          ] },
        { id: "tray", label: "Look in the paper tray", minutes: 2,
          normal: "The tray holds a stack of paper.",
          findings: [{ causes: ["paper"], text: "The tray has no paper in it." }] },
      ],

      causes: [
        { id: "passphrase", theory: "The printer still has the old Wi-Fi passphrase", fix: "Join the printer with the new passphrase",
          minutes: 4, confirm: "panel", note: "Printer still had the old passphrase after the Wi-Fi setup; joined it again.",
          giveaways: ["passphrase", "password", "join"] },
        { id: "guest", theory: "The laptop is on the guest network", fix: "Join the laptop to the office network",
          minutes: 2, confirm: "name", note: "Laptop was on the guest network; joined it to the office network.",
          giveaways: ["guest", "other network", "visitor"] },
        { id: "far", theory: "The printer is too far from the router", fix: "Move the printer closer to the router",
          minutes: 5, confirm: "bars", note: "Signal did not reach the printer in the back room; moved it closer.",
          giveaways: ["far", "signal", "wall", "reach"] },
        { id: "microwave", theory: "A microwave is interfering with the printer", fix: "Move the printer away from the microwave",
          minutes: 3, confirm: "near", note: "Printer was beside a microwave that was running; moved it away.",
          giveaways: ["microwave", "oven", "kitchen", "lunch"] },
        { id: "address", theory: "The printer's IP address has changed", fix: "Reserve its address and add the printer again",
          minutes: 10, confirm: "list", note: "Printer had a new IP address; reserved one on the router and added it again.",
          giveaways: ["address", "number", "restart", "changed"] },
        { id: "paper", theory: "The paper tray has run empty", fix: "Load paper into the tray",
          minutes: 2, confirm: "tray", note: "Paper tray was empty; loaded paper.",
          giveaways: ["paper", "tray", "empty"] },
      ],

      verify: {
        label: "Print a document from the user's own app",
        minutes: 2,
        pass: "The document prints from the user's own app.",
        residual: {
          found: "The document prints, but a coworker's laptop does not have this printer. You add it there by its IP address.",
          minutes: 1,
        },
        callback: "An hour later the office worker is back: a coworker cannot print. That laptop did not have the printer, and no one looked.",
        callbackMinutes: 15,
      },
    },
  ];

  if (typeof module === "object" && module.exports) module.exports = TICKETS;
  else window.CourseTickets = TICKETS;
})();
