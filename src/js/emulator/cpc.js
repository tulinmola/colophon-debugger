import {
  CPC_CLOCK_HERTZ,
  CPC_FRAMEBUFFER_HEIGHT,
  CPC_FRAMEBUFFER_WIDTH,
  CPC_KEYBOARD_LINES,
  CPC_TICKS_PER_FRAME
} from "./layout"
import { CPC_MODE_WRITERS } from "./cpc_mode_writers"
import { CpcVideo } from "./cpc_video"
import { Crtc } from "./crtc"
import { Drive } from "./drive"
import { Floppy } from "./floppy"
import { GateArray } from "./gate_array"
import { INSCRIPTIONS } from "./cpc_inscriptions"
import { JOYSTICK_MATRIX } from "./cpc_joysticks"
import { KEY_MATRIX } from "./cpc_keys"
import { Machine } from "./machine"
import { Upd765 } from "./upd765"
import { createModule } from "./module"
import { fileNameFrom } from "../lang"
import { readProblem } from "./read_problem"

const MODELS = {
  cpc464: {
    name: "CPC464",
    romFile: "cpc464.rom",
    ramSize: 0x10000,
    builtInDiscInterface: false
  },
  cpc664: {
    name: "CPC664",
    romFile: "cpc664.rom",
    ramSize: 0x10000,
    builtInDiscInterface: true
  },
  cpc6128: {
    name: "CPC6128",
    romFile: "cpc6128.rom",
    ramSize: 0x20000,
    builtInDiscInterface: true
  }
}

const DEFAULT_ROMS_URL = "/roms"

const AMSDOS_ROM_FILE = "amsdos.rom"

const DRIVES = 2

const COLOUR_CODES = 32

const BYTE_VALUES = 256,
  SAMPLES_PER_BYTE = 8,
  WORDS_PER_BYTE = 2

// A CPC turns its own reel, from bit 4 of the 8255's port C.
const DECK = { formats: ".cdt,.tzx", driven: true }

// The window the emulator crops its own screenshots to, and the reason the two
// can be compared pixel for pixel. Sixteen samples to the microsecond make a
// sample half a pixel wide, which is what brings the window back to four by
// three.
const PICTURE = {
  raster: CPC_FRAMEBUFFER_WIDTH,
  left: 208,
  top: 34,
  width: 768,
  height: 272,
  scale: 0.5
}

export class Cpc extends Machine {
  #crtc
  #discInterface
  #discNames = []
  #discProblem = null
  #drives
  #fdc
  #gateArray
  #video

  static snapshotFormats = ".sna"

  // Every CPC snapshot opens with it:
  // https://www.cpcwiki.eu/index.php/Format:SNA_snapshot_file_format
  static snapshotSignature = "MV - SNA"

  static tapeDeck = DECK

  static screenModes = ["Mode 0 (2 of 16)", "Mode 1 (4 of 4)", "Mode 2 (8 of 2)"]

  static get models() {
    return Object.entries(MODELS).map(function ([model, { name, ramSize, builtInDiscInterface }]) {
      return { model, name, ramSize, builtInDiscInterface }
    })
  }

  static async create(
    model,
    { crtcType, discInterface = false, romsUrl, snapshotUrl, signal } = {}
  ) {
    const machine = MODELS[model],
      roms = romsUrl ?? DEFAULT_ROMS_URL,
      module = await createModule(),
      response = await fetch(`${roms}/${machine.romFile}`, { signal }),
      rom = new Uint8Array(await response.arrayBuffer())

    if (machine.ramSize > module._player_ram_capacity()) {
      throw new Error(`${model} asks for more memory than a machine is given here`)
    }

    if (rom.length > module._player_rom_capacity()) {
      throw new Error(`${machine.romFile} is larger than the room a firmware is given here`)
    }

    module.HEAPU8.set(rom, module._player_rom())

    if (discInterface) {
      const fitted = await fetch(`${roms}/${AMSDOS_ROM_FILE}`, { signal }),
        amsdos = new Uint8Array(await fitted.arrayBuffer())

      module.HEAPU8.set(amsdos, module._player_cpc_amsdos())
    }

    module._player_boot_cpc(machine.ramSize, discInterface, crtcType)

    const cpc = new Cpc(module, machine.ramSize, discInterface)

    if (snapshotUrl) {
      const saved = await fetch(snapshotUrl, { signal }),
        bytes = new Uint8Array(await saved.arrayBuffer()),
        name = fileNameFrom(snapshotUrl)

      if (!cpc.loadSnapshot(bytes)) {
        throw new Error(`${name} is not a snapshot this machine can read`)
      }
    }

    return cpc
  }

  constructor(module, ramSize, discInterface) {
    const framebufferSize = CPC_FRAMEBUFFER_WIDTH * CPC_FRAMEBUFFER_HEIGHT,
      shape = { ramSize, framebufferSize, colourCodes: COLOUR_CODES }

    super(module, shape)

    const crtcPointer = module._player_cpc_crtc(),
      gateArrayPointer = module._player_cpc_gate_array(),
      fdcPointer = module._player_cpc_fdc(),
      capture = () => module._player_capture()

    this.#discInterface = discInterface
    this.#crtc = new Crtc(module, crtcPointer, capture)
    this.#gateArray = new GateArray(module, gateArrayPointer, capture)
    this.#fdc = new Upd765(module, fdcPointer, capture)
    this.#video = new CpcVideo(this.#crtc)

    this.#drives = []
    for (let unit = 0; unit < DRIVES; unit++) {
      const drivePointer = module._player_cpc_drive(unit),
        floppyPointer = module._player_cpc_floppy(unit),
        floppy = new Floppy(module, floppyPointer, capture)

      this.#drives.push(new Drive(module, drivePointer, unit, floppy, capture))
    }
  }

  get clockHertz() {
    return CPC_CLOCK_HERTZ
  }

  get ticksPerFrame() {
    return CPC_TICKS_PER_FRAME
  }

  get picture() {
    return PICTURE
  }

  get keyboardLines() {
    return CPC_KEYBOARD_LINES
  }

  get inscriptions() {
    return INSCRIPTIONS
  }

  get keyMatrix() {
    return KEY_MATRIX
  }

  get joystickMatrix() {
    return JOYSTICK_MATRIX
  }

  get crtc() {
    return this.#crtc
  }

  get gateArray() {
    return this.#gateArray
  }

  get fdc() {
    return this.#fdc
  }

  get drives() {
    return this.#drives
  }

  get discInterface() {
    return this.#discInterface
  }

  // The last refusal, whichever drive it was for.
  get discProblem() {
    return this.#discProblem
  }

  #readDiscProblem() {
    const module = this.module,
      at = module._player_cpc_disc_problem()

    return readProblem(module, at)
  }

  discName(drive) {
    return this.#discNames[drive] ?? ""
  }

  get discCapacity() {
    return this.module._player_cpc_disc_capacity()
  }

  get video() {
    return this.#video
  }

  byteSamples({ mode, palette = this.gateArray.inks }) {
    const samples = new Uint8Array(BYTE_VALUES * SAMPLES_PER_BYTE),
      words = new Uint32Array(samples.buffer),
      write = CPC_MODE_WRITERS[mode]

    for (let byte = 0; byte < BYTE_VALUES; byte++) {
      write(byte, palette, words, byte * WORDS_PER_BYTE)
    }

    return samples
  }

  // The pages the processor reads are derived from the ROM enables and the
  // bank register, so a host that writes those recomputes them.
  remap() {
    this.module._player_cpc_remap()
  }

  // An image with no room for it is never written: the buffer it would land in
  // is the disc a drive may still be reading.
  insertDisc(drive, bytes, name) {
    const module = this.module

    if (bytes.length <= this.discCapacity) {
      module.HEAPU8.set(bytes, module._player_cpc_disc(drive))
    }

    if (module._player_cpc_insert_disc(drive, bytes.length)) {
      this.#discNames[drive] = name
      this.#discProblem = null
      return true
    }

    this.#discProblem = this.#readDiscProblem()

    if (!this.drives[drive].floppy) {
      this.#discNames[drive] = ""
    }

    return false
  }

  ejectDisc(drive) {
    this.module._player_cpc_eject_disc(drive)
    this.#discProblem = null
  }

  // Null where there is no image to write, with discProblem saying why.
  saveDisc(drive) {
    const module = this.module,
      length = module._player_cpc_save_disc(drive)

    if (length == 0) {
      this.#discProblem = this.#readDiscProblem()
      return null
    }

    this.#discProblem = null
    const at = module._player_cpc_written_disc()

    return module.HEAPU8.slice(at, at + length)
  }
}
