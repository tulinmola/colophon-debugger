import { SPECTRUM_48K, SPECTRUM_PLUS2 } from "./layout"
import { beforeEach, describe, expect, it } from "vitest"
import { Spectrum } from "./spectrum"
import { createModule } from "./module"

const RAM_SIZE = 0xc000

// The board answers from here and nothing answers below it.
const RAM_BASE = 0x4000

// Never ticked, so it needs no firmware: what is under test is where a store
// lands and what the record makes of one, not anything that runs.
async function bootMachine() {
  const module = await createModule()

  module._debugger_boot_spectrum(SPECTRUM_48K, RAM_SIZE)

  return new Spectrum(module, "spectrum48")
}

const PLUS2_RAM_SIZE = 0x20000,
  BANK_SIZE = 0x4000

// Never given its firmware either: the programs here run from RAM.
async function bootPlus2() {
  const module = await createModule()

  module._debugger_boot_spectrum(SPECTRUM_PLUS2, PLUS2_RAM_SIZE)

  return new Spectrum(module, "spectrumplus2")
}

function load(machine, program, at) {
  for (const [offset, byte] of program.entries()) {
    machine.poke(at + offset, byte)
  }

  machine.z80.pc = at
}

// DI, bank 3 paged at &C000 by OUT (C),A to &7FFD, &5A stored at &C000, &4100
// and &8200 — into banks 3, 5 and 2 — and JR to itself.
const PAGING_BANK_3 = [
    0xf3, 0x01, 0xfd, 0x7f, 0x3e, 0x03, 0xed, 0x79, 0x3e, 0x5a, 0x32, 0x00, 0xc0, 0x32, 0x00, 0x41,
    0x32, 0x00, 0x82, 0x18, 0xfe
  ],
  PAGING_BANK_3_AT = 0x8000,
  STORED_IN = [3 * BANK_SIZE, 5 * BANK_SIZE + 0x100, 2 * BANK_SIZE + 0x200]

describe("a Spectrum's memory", function () {
  let spectrum = null

  beforeEach(async function () {
    spectrum = await bootMachine()
  })

  it("gives the processor its RAM from &4000", function () {
    spectrum.poke(RAM_BASE, 0x5a)

    expect(spectrum.peek(RAM_BASE)).toBe(0x5a)
    expect(spectrum.ram[0]).toBe(0x5a)
  })

  it("keeps a poke under the ROM out of the RAM, as a write from the processor would", function () {
    const under = spectrum.peek(0)

    spectrum.poke(0, under ^ 0xff)

    expect(spectrum.peek(0)).toBe(under)
  })

  it("finds no RAM under the ROM, for a store or a load, and RAM from its base on", function () {
    expect(spectrum.physicalOf(0x38)).toBeNull()
    expect(spectrum.readPhysicalOf(0x38)).toBeNull()
    expect(spectrum.readPhysicalOf(RAM_BASE)).toBe(0)
  })

  it("holds as much RAM as the machine was built with", function () {
    expect(spectrum.ram.length).toBe(RAM_SIZE)
    expect(spectrum.writes.length).toBe(RAM_SIZE)
  })
})

describe("a Spectrum's shape", function () {
  let spectrum = null

  beforeEach(async function () {
    spectrum = await bootMachine()
  })

  it("runs at its own clock and frame, not the other machine's", function () {
    expect(spectrum.clockHertz).toBe(3500000)
    expect(spectrum.ticksPerFrame).toBe(69888)
  })

  it("paints a raster its picture is cut from", function () {
    const { raster, left, width, height, scale } = spectrum.picture

    expect(spectrum.framebuffer.length).toBe(raster * 312)
    expect(left + width).toBeLessThanOrEqual(raster)
    expect(scale).toBe(1)
    expect(height).toBe(264)
  })

  it("reads sixteen colours, one for every code the chip drives", function () {
    expect(spectrum.palette.length).toBe(16)
    expect(spectrum.cssColours.length).toBe(16)
  })

  it("wires eight half-rows and leaves the rest of the matrix unlabelled", function () {
    expect(spectrum.keyboardLines).toBe(8)
    expect(spectrum.inscriptions[0]).toEqual(["CAPS", "Caps shift"])
    expect(spectrum.inscriptions[5]).toBeUndefined()
  })
})

describe("the ULA a Spectrum is built around", function () {
  it("derives the beam counters from the T-state it is stood at", async function () {
    const spectrum = await bootMachine(),
      ula = spectrum.ula

    ula.seek(0)
    const opening = { line: ula.line, column: ula.column }

    ula.seek(224)

    // A line on, at the same place along it: the frame is counted from the
    // interrupt, so the column is an offset and not zero.
    expect(ula.line).toBe(opening.line + 1)
    expect(ula.column).toBe(opening.column)
    expect(ula.frameTick).toBe(224)
  })

  it("takes a border only three bits wide, as the port write is", function () {
    return bootMachine().then(function (spectrum) {
      spectrum.ula.border = 0xff

      expect(spectrum.ula.border).toBe(7)
    })
  })
})

describe("a +2's shape", function () {
  let plus2 = null

  beforeEach(async function () {
    plus2 = await bootPlus2()
  })

  it("runs at its own clock and frame, not the 48K's", function () {
    expect(plus2.clockHertz).toBe(3546895)
    expect(plus2.ticksPerFrame).toBe(70908)
  })

  it("paints a raster its picture is cut from", function () {
    const { raster, left, width, height } = plus2.picture

    expect(plus2.framebuffer.length).toBe(raster * 311)
    expect(left + width).toBeLessThanOrEqual(raster)
    expect(height).toBe(264)
  })

  it("holds its eight banks in order, and stamps each store in the bank it landed in", function () {
    expect(plus2.ram.length).toBe(PLUS2_RAM_SIZE)

    load(plus2, PAGING_BANK_3, PAGING_BANK_3_AT)
    plus2.runFrames(1)

    const stored = STORED_IN.map(physical => plus2.findWrite(physical, plus2.ticks)?.value)

    expect(stored).toEqual([0x5a, 0x5a, 0x5a])
  })
})
