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

      // Step 1. What the user can tell you. No answer points at one cause alone.
      asks: [
        { id: "changed", label: "What changed since it last worked?", minutes: 1,
          answers: [
            { causes: ["port", "mode"], text: "I took the laptop to a study room this morning, then plugged it back in here." },
            { causes: ["input", "plug"], text: "Nothing on my side. Someone else used this desk last night." },
          ] },
        { id: "when", label: "When did you last see it working?", minutes: 1,
          answers: [
            { causes: ["port", "mode"], text: "Early this morning, before I went to the study room." },
            { causes: ["input", "plug"], text: "Yesterday afternoon. It was like this when I sat down today." },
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
          findings: [{ causes: ["mode"], text: "The list opens with PC screen only selected." }] },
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
            { causes: ["cable", "power"], text: "We moved the desks yesterday. I have not printed since." },
            { causes: ["default", "driver"], text: "The laptop updated overnight. It was fine before that." },
            { causes: ["tray", "ink"], text: "Nothing changed. I printed a lot yesterday." },
          ] },
        { id: "when", label: "When did you last print something?", minutes: 1,
          answers: [
            { causes: ["cable", "power"], text: "Yesterday morning, before the desks were moved." },
            { causes: ["default", "driver"], text: "Yesterday evening, before the laptop updated." },
            { causes: ["tray", "ink"], text: "Yesterday afternoon. It was a big job, and I left after it." },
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
        { id: "driver", theory: "The printer's driver has stopped working", fix: "Install the maker's driver from the maker's website",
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
            { causes: ["off", "unpaired"], text: "Nothing on the laptop. I put the headset in my bag on Friday, and I took it out today." },
            { causes: ["output", "driver"], text: "The laptop updated overnight. It was fine before that." },
          ] },
        { id: "when", label: "When did you last hear sound in it?", minutes: 1,
          answers: [
            { causes: ["off", "unpaired"], text: "Friday, just before I put it in my bag." },
            { causes: ["output", "driver"], text: "Last night, before the laptop updated." },
          ] },
      ],

      checks: [
        { id: "light", label: "Look at the headset's power light", minutes: 2,
          normal: "The light on the headset is on.",
          findings: [{ causes: ["off"], text: "The light on the headset is off. Nothing happens when you touch it." }] },
        { id: "btlist", label: "Open the laptop's list of Bluetooth devices", minutes: 2,
          normal: "The headset is in the list, and it shows as connected.",
          findings: [
            { causes: ["unpaired"], text: "The headset is not in the list at all." },
            { causes: ["off"], text: "The headset is in the list, but it shows as not connected." },
          ] },
        { id: "outputs", label: "Open the laptop's sound settings and read the output", minutes: 2,
          normal: "The headset is the chosen sound output.",
          findings: [
            { causes: ["output"], text: "The laptop's own speakers are the chosen sound output. The headset is in the list." },
            { causes: ["off", "unpaired"], text: "The laptop's own speakers are the chosen sound output. The headset is not in the list." },
          ] },
        { id: "devman", label: "Find the headset in Device Manager", minutes: 2,
          normal: "The headset is listed with its maker's name and no problem.",
          findings: [{ causes: ["driver"], text: "The headset is listed with a warning mark. Its status says the driver has a problem." }] },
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
        { id: "driver", theory: "The headset's driver has stopped working", fix: "Install the maker's driver from the maker's website",
          minutes: 15, confirm: "devman", note: "Headset's driver had a problem after the update; installed the maker's driver.",
          giveaways: ["driver", "install", "maker", "software", "warning"] },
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
  ];

  if (typeof module === "object" && module.exports) module.exports = TICKETS;
  else window.CourseTickets = TICKETS;
})();
