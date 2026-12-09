const FADING_FRAMES = 16,
  OLDER_HEAT = 0.5,
  STAMPS_WRAP = 2 ** 32

export class Heat {
  static colours = {
    write: [0xff, 0x8c, 0x00],
    read: [0x36, 0xc2, 0xa0],
    execute: [0xa5, 0x85, 0xf0]
  }

  #fadingTicks
  #lastMoveTicks
  #now

  constructor(machine) {
    this.#now = machine.ticks % STAMPS_WRAP
    this.#lastMoveTicks = machine.ticks - machine.movedFrom
    this.#fadingTicks = FADING_FRAMES * machine.ticksPerFrame
  }

  levelOf(stamp) {
    if (stamp == 0) {
      return 0
    }

    const age = this.ticksSince(stamp)

    if (age < this.#lastMoveTicks) {
      return 1
    }

    return age < this.#fadingTicks ? OLDER_HEAT * (1 - age / this.#fadingTicks) : 0
  }

  ticksSince(stamp) {
    return (this.#now - stamp) >>> 0
  }
}
