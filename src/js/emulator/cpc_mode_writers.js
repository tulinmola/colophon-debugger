// The pen bit orders mirror the emulator's gate_array.c, and the samples
// written are hardware colour codes, not pens. The low byte of a word is the
// sample at the lowest address, and so the leftmost on screen.
const TWO_SAMPLES = 0x0101,
  FOUR_SAMPLES = 0x01010101

function writeMode0(byte, palette, words, offset) {
  const left =
      palette[
        ((byte & 0x80) >> 7) | ((byte & 0x08) >> 2) | ((byte & 0x20) >> 3) | ((byte & 0x02) << 2)
      ],
    right =
      palette[
        ((byte & 0x40) >> 6) | ((byte & 0x04) >> 1) | ((byte & 0x10) >> 2) | ((byte & 0x01) << 3)
      ]

  words[offset] = left * FOUR_SAMPLES
  words[offset + 1] = right * FOUR_SAMPLES
}

function writeMode1(byte, palette, words, offset) {
  const first = palette[((byte >> 7) & 1) | (((byte >> 3) & 1) << 1)],
    second = palette[((byte >> 6) & 1) | (((byte >> 2) & 1) << 1)],
    third = palette[((byte >> 5) & 1) | (((byte >> 1) & 1) << 1)],
    fourth = palette[((byte >> 4) & 1) | ((byte & 1) << 1)]

  words[offset] = (first * TWO_SAMPLES) | ((second * TWO_SAMPLES) << 16)
  words[offset + 1] = (third * TWO_SAMPLES) | ((fourth * TWO_SAMPLES) << 16)
}

function writeMode2(byte, palette, words, offset) {
  let low = 0,
    high = 0

  for (let pixel = 0; pixel < 4; pixel++) {
    low |= palette[(byte >> (7 - pixel)) & 1] << (pixel * 8)
    high |= palette[(byte >> (3 - pixel)) & 1] << (pixel * 8)
  }

  words[offset] = low
  words[offset + 1] = high
}

export const CPC_MODE_WRITERS = [writeMode0, writeMode1, writeMode2]
