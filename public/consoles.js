// The consoles OpenEmuLingo can play. The page (app.js) and the one-time setup (setup.js) both read this list.
//
// To add a console: copy an entry, change its values, run "node setup.js" again and test it with a game.
//
//   name    full name, used in messages
//   short   the label on the console button in the menu
//   core    the EmulatorJS "core": the part that emulates this console. setup.js downloads @emulatorjs/core-<core>
//   sha512  fingerprint of that download. It comes from:  npm view @emulatorjs/core-<core>@4.2.3 dist.integrity
//   files   file endings of the game files this console takes
//   save    file ending "Download save" gives the game's own save file
//   bios    only for a console that can use a BIOS file: its exact size in bytes, and the name the file gets inside
//           the emulator (the PS1 core looks for a name that starts with "scph")
//   screen  true for a console whose picture is drawn by the graphics card (3D consoles such as the N64). For
//           these the emulator cannot hand over a screenshot, so Translate reads the picture off the screen.
//   faster  only for a console that can be too slow in a browser: emulator settings that trade a little exactness
//           for speed. They are used when that console's "speed boost" is switched on in the menu.
//   touch   true if the on-screen touch buttons (A, B, L, R, Start, Select, D-pad) are enough for this console
//   keys    the keyboard layout, as [label shown under the game, { key: button }].
//           A key is named by its position on the keyboard (KeyZ, ArrowUp, Enter...), so it works on any layout.
//           A button is the number of the input slot EmulatorJS uses for it:
//
//             0 bottom face button   8 right face button    4 up    5 down    6 left    7 right   (D-pad)
//             1 left face button     9 top face button      2 Select          3 Start
//            10 L (L1)   11 R (R1)   12 L2   13 R2
//            left stick:  19 up   18 down   17 left   16 right
//            right stick: 23 up   22 down   21 left   20 right
//
// A controller needs no entry here: its buttons go to the slot in the same position (see PAD_LAYOUT in app.js).
const CONSOLES = {
  gba: {
    name: "Game Boy Advance",
    short: "GBA",
    core: "mgba",
    sha512: "daiHzZQKEr+P9fra7j5YoEAXiyYUEtBhFQ8EAV/SeCtrkvqtayU7GQ9LYgoSgzkKSwsbNSskApqGuA9EGARYPA==",
    files: ["gba"],
    save: "sav",
    touch: true,
    keys: [
      ["A", { KeyZ: 8 }],
      ["B", { KeyX: 0 }],
      ["D-pad", { ArrowUp: 4, ArrowDown: 5, ArrowLeft: 6, ArrowRight: 7 }],
      ["Start", { Enter: 3 }],
      ["Select", { Backspace: 2 }],
      ["L", { KeyA: 10 }],
      ["R", { KeyS: 11 }],
    ],
  },

  n64: {
    name: "Nintendo 64",
    short: "N64",
    core: "mupen64plus_next",
    sha512: "HnnEXbOEpYxD7f2wUJQLxWUpEB0bT2kC56u5s7PLyj/xNI5ckQKka5+ay1QhU2fOv2BuPRwjjhlzmVJmk5e3hw==",
    files: ["z64", "n64", "v64"],
    save: "srm", // one file that holds every kind of N64 save; other emulators use different files
    screen: true,
    faster: {
      "mupen64plus-CountPerOp": "3", // the emulated processor does a third less work per picture; a game that pushes the console hard can get choppier
      "mupen64plus-EnableCopyColorToRDRAM": "Off", // finished pictures are not copied back into the game's memory; a few screen effects need that
      "mupen64plus-EnableCopyDepthToRDRAM": "Off", // the same for the depth picture; a few light effects (lens flares) need that
    },
    keys: [
      ["A", { KeyZ: 0 }],
      ["B", { KeyX: 1 }],
      ["Z", { KeyC: 12 }],
      ["Stick", { ArrowUp: 19, ArrowDown: 18, ArrowLeft: 17, ArrowRight: 16 }], // always a full tilt
      ["Start", { Enter: 3 }],
      ["L", { KeyA: 10 }],
      ["R", { KeyS: 11 }],
      ["C", { KeyI: 23, KeyK: 22, KeyJ: 21, KeyL: 20 }],
      ["D-pad", { KeyT: 4, KeyG: 5, KeyF: 6, KeyH: 7 }],
    ],
  },

  psx: {
    name: "PlayStation",
    short: "PS1",
    core: "pcsx_rearmed",
    sha512: "mMbl/NszCryFI15X5QniOqLNL7YGZ6tLP24gr5y1q2ekFOIbtc39BcVTMDEwRndNGovh2nPoCcMjB+W3fgQCog==",
    files: ["chd", "pbp", "iso", "img", "bin"], // one file per disc; a .cue with its .bin files is not supported yet
    save: "mcr", // a memory card, in the format most PS1 emulators read
    bios: { bytes: 524288, as: "scph-own.bin" },
    keys: [
      ["○", { KeyZ: 8 }],
      ["✕", { KeyX: 0 }],
      ["□", { KeyA: 1 }],
      ["△", { KeyS: 9 }],
      ["D-pad", { ArrowUp: 4, ArrowDown: 5, ArrowLeft: 6, ArrowRight: 7 }],
      ["Start", { Enter: 3 }],
      ["Select", { Backspace: 2 }],
      ["L1", { KeyQ: 10 }],
      ["R1", { KeyW: 11 }],
      ["L2", { KeyE: 12 }],
      ["R2", { KeyR: 13 }],
    ],
  },
};

if (typeof module !== "undefined") module.exports = CONSOLES; // lets setup.js (Node.js) read the same list
