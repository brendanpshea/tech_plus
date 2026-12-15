// A small Help Desk ticket that passes every rule in docs/games.md. The tests use it, and
// it is the format example for anyone writing a ticket. It is not in the game: the real
// tickets are in theme/games/helpdesk-tickets.js.
module.exports = {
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
};
