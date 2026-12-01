const BANK_SIZE = 0x4000

function word(value) {
  return [value & 0xff, value >> 8]
}

function long(value) {
  return [...word(value & 0xffff), ...word(value >>> 16)]
}

function ascii(text) {
  return [...text].map(character => character.charCodeAt(0))
}

// A 48K's .z80 in the format's first version: thirty bytes of registers, the
// program counter at bytes 6 and 7, interrupt mode 1 in byte 29, and byte 12
// clear, so the 48K follows uncompressed ("Emulator file formats", World of
// Spectrum FAQ, https://worldofspectrum.org/faq/reference/z80format.htm).
export function z80Of48K(pc, ram) {
  const header = new Array(30).fill(0)

  header.splice(6, 2, ...word(pc))
  header.splice(8, 2, ...word(0xff00))
  header[29] = 1

  return [...header, ...ram]
}

// A 48K's .szx: the eight-byte header naming the machine, 1 for a 48K, then
// blocks of a four-letter name and a length — the processor's registers, the
// ports, and each of the three pages uncompressed, 5 at &4000, 2 at &8000 and 0
// at &C000 (zx-state, https://www.spectaculator.com/docs/zx-state/intro.html).
export function szxOf48K(pc, ram) {
  const registers = [
      ...new Array(20).fill(0),
      ...word(0xff00),
      ...word(pc),
      ...[0, 0, 0, 0, 1],
      ...long(0),
      ...[0, 0],
      ...word(0)
    ],
    ports = new Array(8).fill(0),
    pages = [
      [5, ram.slice(0, BANK_SIZE)],
      [2, ram.slice(BANK_SIZE, 2 * BANK_SIZE)],
      [0, ram.slice(2 * BANK_SIZE, 3 * BANK_SIZE)]
    ],
    image = [...ascii("ZXST"), 1, 4, 1, 0]

  image.push(...ascii("Z80R"), ...long(registers.length), ...registers)
  image.push(...ascii("SPCR"), ...long(ports.length), ...ports)

  for (const [page, bytes] of pages) {
    image.push(...ascii("RAMP"), ...long(3 + bytes.length), ...word(0), page, ...bytes)
  }

  return image
}

// A +2's .sna: 27 bytes of registers, the banks at &4000, &8000 and &C000, the
// program counter, the bank register and the TR-DOS flag, then the banks not
// yet given, in order. A bank paged at &C000 that is 5 or 2 is given twice
// ("Emulator file formats", World of Spectrum FAQ,
// https://worldofspectrum.org/faq/reference/formats.htm).
export function snaOfPlus2(pc, bankRegister, ram) {
  const header = new Array(27).fill(0),
    paged = bankRegister & 0x07,
    bank = number => ram.slice(number * BANK_SIZE, (number + 1) * BANK_SIZE),
    rest = [0, 1, 2, 3, 4, 5, 6, 7].filter(number => number != 5 && number != 2 && number != paged)

  header.splice(23, 2, ...word(0xff00))
  header[25] = 1

  return [
    ...header,
    ...bank(5),
    ...bank(2),
    ...bank(paged),
    ...word(pc),
    bankRegister,
    0,
    ...rest.flatMap(number => bank(number))
  ]
}
