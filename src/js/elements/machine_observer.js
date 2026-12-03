import { Element } from "./element"
import { closestWith } from "../lang"

export class MachineObserver extends Element {
  #host = null
  #machine = null
  #symbols = null

  get host() {
    return this.#host
  }

  get machine() {
    return this.#machine
  }

  get symbols() {
    return this.#symbols
  }

  async init() {
    const { signal } = this,
      host = await closestWith(this, "machine")

    if (signal.aborted) {
      return
    }

    this.#host = host
    host.addEventListener("machine:reboot", () => this.rebuild(), { signal })
    host.addEventListener("symbols:ready", () => this.rebuild(), { signal })

    if (!host.symbols) {
      return
    }

    this.#symbols = host.symbols

    if (host.machine) {
      this.#watch(host.machine)
    } else {
      host.addEventListener("machine:ready", () => this.#watch(host.machine), {
        once: true,
        signal
      })
    }
  }

  dispose() {
    this.#host = null
    this.#machine = null
    this.#symbols = null
  }

  watch() {}

  #watch(machine) {
    this.#machine = machine
    this.watch(machine)
  }
}
