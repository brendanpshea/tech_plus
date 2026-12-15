// The Help Desk game's tickets (theme/games/helpdesk.js). Each ticket is one opening line
// with several possible causes; the game code draws which cause is true. The format, the
// rules every ticket must pass, and how to write one are in docs/games.md. Check this file
// with:  node tools/check_tickets.js

(function () {
  "use strict";

  const TICKETS = [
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
          findings: [{ causes: ["driver"], text: "The printer is listed with a warning mark. Its status says the driver has a problem." }] },
        { id: "tray", label: "Look in the paper tray", minutes: 2,
          normal: "The tray holds a stack of paper.",
          findings: [{ causes: ["tray"], text: "The tray has no paper in it." }] },
        { id: "levels", label: "Read the ink levels in the maker's app", minutes: 2,
          normal: "Every ink level is shown as more than half full.",
          findings: [{ causes: ["ink"], text: "The black ink level is shown as empty." }] },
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
  ];

  if (typeof module === "object" && module.exports) module.exports = TICKETS;
  else window.CourseTickets = TICKETS;
})();
