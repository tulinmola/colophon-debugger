import { Cpc, Crtc, Drive, Spectrum } from "../emulator"
import { SYMBOL_FILE_FORMATS } from "../symbols"

const CPC_PANELS = [
    {
      localName: "colophon-monitor",
      name: "Monitor",
      group: "Picture and sound",
      attributes: { zoom: "1.5" }
    },
    { localName: "colophon-cpc-screen", name: "Screen", group: "Picture and sound" },
    { localName: "colophon-volume", name: "Volume", group: "Picture and sound" },
    { localName: "colophon-controls", name: "Controls", group: "Running" },
    { localName: "colophon-breakpoints", name: "Breakpoints", group: "Running" },
    { localName: "colophon-profile", name: "Profile", group: "Running" },
    { localName: "colophon-z80", name: "Z80", group: "Chips" },
    { localName: "colophon-crtc", name: "CRTC", group: "Chips" },
    { localName: "colophon-gate-array", name: "Gate Array", group: "Chips" },
    { localName: "colophon-upd765", name: "µPD765A", group: "Chips" },
    { localName: "colophon-disassembly", name: "Disassembly", group: "Code and memory" },
    { localName: "colophon-memory", name: "Memory", group: "Code and memory" },
    { localName: "colophon-memory-overview", name: "Memory overview", group: "Code and memory" },
    { localName: "colophon-symbols", name: "Symbols", group: "Code and memory" },
    { localName: "colophon-keyboard", name: "Keyboard", group: "Input" },
    { localName: "colophon-cpc-joystick", name: "Joystick", group: "Input" },
    { localName: "colophon-disc", name: "Discs", group: "Media" },
    { localName: "colophon-drive", name: "Drive", group: "Media" },
    { localName: "colophon-track", name: "Track", group: "Media" },
    { localName: "colophon-tape", name: "Tape", group: "Media" }
  ],
  SPECTRUM_PANELS = [
    {
      localName: "colophon-monitor",
      name: "Monitor",
      group: "Picture and sound",
      attributes: { zoom: "2" }
    },
    { localName: "colophon-volume", name: "Volume", group: "Picture and sound" },
    { localName: "colophon-controls", name: "Controls", group: "Running" },
    { localName: "colophon-breakpoints", name: "Breakpoints", group: "Running" },
    { localName: "colophon-profile", name: "Profile", group: "Running" },
    { localName: "colophon-z80", name: "Z80", group: "Chips" },
    { localName: "colophon-ula", name: "ULA", group: "Chips" },
    { localName: "colophon-disassembly", name: "Disassembly", group: "Code and memory" },
    { localName: "colophon-memory", name: "Memory", group: "Code and memory" },
    { localName: "colophon-memory-overview", name: "Memory overview", group: "Code and memory" },
    { localName: "colophon-symbols", name: "Symbols", group: "Code and memory" },
    { localName: "colophon-keyboard", name: "Keyboard", group: "Input" },
    { localName: "colophon-tape", name: "Tape", group: "Media" }
  ]

function driveSlot(letter, unit) {
  return {
    slot: `drive-${unit}`,
    badge: "Disc",
    shownBy: "colophon-disc",
    accept: ".dsk",
    letter,
    unit
  }
}

function slotsOf(snapshotFormats, driveLetters, deck) {
  return [
    { slot: "snapshot", badge: "Snapshot", accept: snapshotFormats },
    ...driveLetters.map(driveSlot),
    { slot: "deck", badge: "Tape", shownBy: "colophon-tape", accept: deck.formats },
    { slot: "symbols", badge: "Names", shownBy: "colophon-symbols", accept: SYMBOL_FILE_FORMATS }
  ]
}

export const FAMILIES = [
  {
    family: "cpc",
    name: "Amstrad CPC",
    models: Cpc.models,
    defaultModel: "cpc6128",
    snapshotSignature: Cpc.snapshotSignature,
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
    defaultModel: "spectrum48",
    crtcTypes: [],
    takesDiscInterface: false,
    keptAttributes: ["machine", "volume"],
    slots: slotsOf(Spectrum.snapshotFormats, [], Spectrum.tapeDeck),
    panels: SPECTRUM_PANELS
  }
]
