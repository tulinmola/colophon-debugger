import {
  SPECTRUM_48K,
  SPECTRUM_48K_CLOCK_HERTZ,
  SPECTRUM_48K_RASTER_HEIGHT,
  SPECTRUM_48K_RASTER_WIDTH,
  SPECTRUM_HALF_ROWS,
  SPECTRUM_PLUS2,
  SPECTRUM_PLUS2_CLOCK_HERTZ,
  SPECTRUM_PLUS2_RASTER_HEIGHT,
  SPECTRUM_PLUS2_RASTER_WIDTH
} from "./layout"
import { INSCRIPTIONS } from "./spectrum_inscriptions"
import { KEY_MATRIX } from "./spectrum_keys"
import { Machine } from "./machine"
import { Ula } from "./ula"
import { createModule } from "./module"
import { fileNameFrom } from "../lang"

// Each picture is the window the emulator crops its own screenshots of that
// model to, and the reason the two can be compared pixel for pixel. A +2's two
// ROMs are the halves of one chip, the 128's below the 48K's.
const MODELS = {
  spectrum48: {
    name: "ZX Spectrum 48K",
    spectrumModel: SPECTRUM_48K,
    romFiles: ["spectrum48.rom"],
    ramSize: 0xc000,
    clockHertz: SPECTRUM_48K_CLOCK_HERTZ,
    rasterLines: SPECTRUM_48K_RASTER_HEIGHT,
    picture: {
      raster: SPECTRUM_48K_RASTER_WIDTH,
      left: 72,
      top: 24,
      width: 352,
      height: 264,
      scale: 1
    },
    ulaPart: "Ferranti 6C001"
  },
  spectrumplus2: {
    name: "ZX Spectrum +2",
    spectrumModel: SPECTRUM_PLUS2,
    romFiles: ["spectrumplus2-0.rom", "spectrumplus2-1.rom"],
    ramSize: 0x20000,
    clockHertz: SPECTRUM_PLUS2_CLOCK_HERTZ,
    rasterLines: SPECTRUM_PLUS2_RASTER_HEIGHT,
    picture: {
      raster: SPECTRUM_PLUS2_RASTER_WIDTH,
      left: 82,
      top: 23,
      width: 352,
      height: 264,
      scale: 1
    },
    ulaPart: "Ferranti 7K010"
  }
}

const DEFAULT_ROMS_URL = "/roms"

const COLOUR_CODES = 16

const BYTE_VALUES = 256,
  BITS = 8,
  WHITE = 7,
  BLACK = 0,
  PAPER_AND_INK = [WHITE, BLACK]

// A Spectrum has no motor line, so the reel is the reader's to turn.
const DECK = { formats: ".tap,.tzx,.cdt", driven: false }

const JOYSTICK_MATRIX = []

export class Spectrum extends Machine {
  #model
  #ula

  static snapshotFormats = ".sna,.z80,.szx"

  static tapeDeck = DECK

  static screenModes = []

  static get models() {
    return Object.entries(MODELS).map(function ([model, { name, ramSize }]) {
      return { model, name, ramSize, builtInDiscInterface: false }
    })
  }

  static async create(model, { romsUrl, snapshotUrl, signal } = {}) {
    const machine = MODELS[model],
      roms = romsUrl ?? DEFAULT_ROMS_URL,
      module = await createModule()

    if (machine.ramSize > module._player_ram_capacity()) {
      throw new Error(`${model} asks for more memory than a machine is given here`)
    }

    let romLength = 0
    for (const romFile of machine.romFiles) {
      const response = await fetch(`${roms}/${romFile}`, { signal }),
        rom = new Uint8Array(await response.arrayBuffer())

      if (romLength + rom.length > module._player_rom_capacity()) {
        throw new Error(`${romFile} does not fit the room a firmware is given here`)
      }

      module.HEAPU8.set(rom, module._player_rom() + romLength)
      romLength += rom.length
    }

    module._player_boot_spectrum(machine.spectrumModel, machine.ramSize)

    const spectrum = new Spectrum(module, model)

    if (snapshotUrl) {
      const saved = await fetch(snapshotUrl, { signal }),
        bytes = new Uint8Array(await saved.arrayBuffer()),
        name = fileNameFrom(snapshotUrl)

      if (!spectrum.#loadNamed(bytes, name)) {
        throw new Error(`${name} is not a snapshot this machine can read`)
      }
    }

    return spectrum
  }

  constructor(module, model) {
    const machine = MODELS[model],
      framebufferSize = machine.picture.raster * machine.rasterLines,
      shape = { ramSize: machine.ramSize, framebufferSize, colourCodes: COLOUR_CODES }

    super(module, shape)

    const ulaPointer = module._player_spectrum_ula(),
      capture = () => module._player_capture()

    this.#model = machine
    this.#ula = new Ula(module, ulaPointer, machine.ulaPart, capture)
  }

  // As the emulator's command line tells them apart: a .z80 or a .szx by its
  // name, and anything else an SNA, which carries no signature to know it by.
  #loadNamed(bytes, name) {
    const extension = name.slice(name.lastIndexOf(".")).toLowerCase()

    switch (extension) {
      case ".z80":
        return this.loadZ80(bytes)
      case ".szx":
        return this.loadSzx(bytes)
      default:
        return this.loadSnapshot(bytes)
    }
  }

  loadZ80(bytes) {
    return this.placeSnapshot(bytes) && this.module._player_spectrum_load_z80(bytes.length)
  }

  loadSzx(bytes) {
    return this.placeSnapshot(bytes) && this.module._player_spectrum_load_szx(bytes.length)
  }

  get clockHertz() {
    return this.#model.clockHertz
  }

  get ticksPerFrame() {
    return this.#ula.ticksPerFrame
  }

  get picture() {
    return this.#model.picture
  }

  get keyboardLines() {
    return SPECTRUM_HALF_ROWS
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

  byteSamples({ palette = PAPER_AND_INK }) {
    const samples = new Uint8Array(BYTE_VALUES * BITS)

    for (let byte = 0; byte < BYTE_VALUES; byte++) {
      for (let bit = 0; bit < BITS; bit++) {
        samples[byte * BITS + bit] = palette[(byte >> (BITS - 1 - bit)) & 1]
      }
    }

    return samples
  }

  get ula() {
    return this.#ula
  }
}
