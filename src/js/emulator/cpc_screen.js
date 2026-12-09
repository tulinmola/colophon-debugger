import { CPC_MODE_WRITERS } from "./cpc_mode_writers"

const SAMPLES_PER_BYTE = 8,
  WORDS_PER_BYTE = 2

export class CpcScreen {
  #addresses
  #palette
  #ram
  #samples
  #samplesPerLine
  #swept
  #video
  #width
  #words
  #write
  #written

  constructor({ base, width, height, rasters, mode, palette, ram, video }) {
    const addresses = video.addresses({ base, width, height, rasters })

    this.#addresses = addresses
    this.#palette = palette
    this.#ram = ram
    this.#samples = new Uint8Array(addresses.length * SAMPLES_PER_BYTE)
    this.#samplesPerLine = width * SAMPLES_PER_BYTE
    this.#swept = new Uint8Array(addresses.length)
    this.#video = video
    this.#width = width
    this.#words = new Uint32Array(this.#samples.buffer)
    this.#write = CPC_MODE_WRITERS[mode]
    this.#written = new Uint32Array(addresses.length)
  }

  get lines() {
    return this.#addresses.length / this.#width
  }

  get samples() {
    return this.#samples
  }

  get samplesPerLine() {
    return this.#samplesPerLine
  }

  get swept() {
    return this.#swept
  }

  get written() {
    return this.#written
  }

  addressAt(sample, line) {
    return this.#addresses[line * this.#width + Math.floor(sample / SAMPLES_PER_BYTE)]
  }

  sweep() {
    this.#video.sweep(this.#addresses, this.#swept)
  }

  render(writes) {
    const addresses = this.#addresses,
      palette = this.#palette,
      ram = this.#ram,
      words = this.#words,
      write = this.#write,
      written = this.#written

    let offset = 0
    for (let index = 0; index < addresses.length; index++) {
      const address = addresses[index]

      written[index] = writes[address]
      write(ram[address], palette, words, offset)
      offset += WORDS_PER_BYTE
    }
  }
}
