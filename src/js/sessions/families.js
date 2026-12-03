import { Cpc, Crtc, Drive, Spectrum } from "../emulator"

const SYMBOL_FORMATS = ".noi,.lst,.sym"

const CPC_PANELS = [
    { localName: "colophon-monitor", name: "Monitor", attributes: { zoom: "1.5" } },
    { localName: "colophon-volume", name: "Volume" },
    { localName: "colophon-cpc-screen", name: "Screen" },
    { localName: "colophon-controls", name: "Controls" },
    { localName: "colophon-z80", name: "Z80" },
    { localName: "colophon-crtc", name: "CRTC" },
    { localName: "colophon-gate-array", name: "Gate Array" },
    { localName: "colophon-keyboard", name: "Keyboard" },
    { localName: "colophon-cpc-joystick", name: "Joystick" },
    { localName: "colophon-disassembly", name: "Disassembly" },
    { localName: "colophon-memory", name: "Memory" },
    { localName: "colophon-symbols", name: "Symbols" },
    { localName: "colophon-breakpoints", name: "Breakpoints" },
    { localName: "colophon-profile", name: "Profile" },
    { localName: "colophon-disc", name: "Discs" },
    { localName: "colophon-drive", name: "Drive" },
    { localName: "colophon-upd765", name: "µPD765A" },
    { localName: "colophon-track", name: "Track" },
    { localName: "colophon-tape", name: "Tape" }
  ],
  SPECTRUM_PANELS = [
    { localName: "colophon-monitor", name: "Monitor", attributes: { zoom: "2" } },
    { localName: "colophon-volume", name: "Volume" },
    { localName: "colophon-controls", name: "Controls" },
    { localName: "colophon-z80", name: "Z80" },
    { localName: "colophon-ula", name: "ULA" },
    { localName: "colophon-keyboard", name: "Keyboard" },
    { localName: "colophon-disassembly", name: "Disassembly" },
    { localName: "colophon-memory", name: "Memory" },
    { localName: "colophon-symbols", name: "Symbols" },
    { localName: "colophon-breakpoints", name: "Breakpoints" },
    { localName: "colophon-profile", name: "Profile" },
    { localName: "colophon-tape", name: "Tape" }
  ]

function driveSlot(letter, unit) {
  return { slot: `drive-${unit}`, name: `Drive ${letter}`, accept: ".dsk", unit: String(unit) }
}

function slotsOf(snapshotFormats, driveLetters, deck) {
  return [
    { slot: "snapshot", name: "Snapshot", accept: snapshotFormats },
    ...driveLetters.map(driveSlot),
    { slot: "deck", name: "Deck", accept: deck.formats },
    { slot: "symbols", name: "Symbols", accept: SYMBOL_FORMATS }
  ]
}

export const FAMILIES = [
  {
    family: "cpc",
    name: "Amstrad CPC",
    models: Cpc.models,
    crtcTypes: Crtc.parts,
    takesDiscInterface: true,
    keptAttributes: ["machine", "crtc-type", "volume"],
    slots: slotsOf(Cpc.snapshotFormats, Drive.letters, Cpc.tapeDeck),
    panels: CPC_PANELS
  },
  {
    family: "spectrum",
    name: "ZX Spectrum",
    models: Spectrum.models,
    crtcTypes: [],
    takesDiscInterface: false,
    keptAttributes: ["machine", "volume"],
    slots: slotsOf(Spectrum.snapshotFormats, [], Spectrum.tapeDeck),
    panels: SPECTRUM_PANELS
  }
]
