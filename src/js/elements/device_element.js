import { Element } from "./element"
import { closestWith } from "../lang"
import { readMedium } from "../emulator"

export class DeviceElement extends Element {
  static observedAttributes = ["src"]

  #found = null
  #inside = null
  #medium = null
  #src = null

  get medium() {
    return this.#medium
  }

  get unit() {
    return null
  }

  async init() {
    const { signal } = this,
      src = this.getAttribute("src")

    // Never abandoned: a machine being built may be waiting on it.
    if (src != this.#src) {
      this.#src = src
      this.#medium = src ? readMedium(src) : null
    }

    this.#found = closestWith(this, "machine")

    const host = await this.#found

    if (signal.aborted) {
      return
    }

    const inside = this.#inside,
      inThisMachine = inside != null && inside.machine == host.machine,
      unchanged = inThisMachine && inside.unit == this.unit && inside.src == src

    if (unchanged) {
      return
    }

    if (inThisMachine) {
      this.#takeOut()
    }

    if (host.machine == null) {
      host.mediaChanged()
    } else if (src) {
      this.#arrive(host, signal)
    }
  }

  // Moving it within its machine element disconnects it too.
  async dispose() {
    const host = await this.#found

    if (!host.contains(this)) {
      this.#leave(host)
    }
  }

  putInto(machine, { bytes, name }) {
    const unit = this.unit

    this.insert(machine, bytes, name, unit)
    this.#inside = { machine, unit, src: this.#src }
  }

  async #arrive(host, signal) {
    const { machine } = host

    try {
      const medium = await this.#medium

      // A machine rebuilt meanwhile has put it in already, or will.
      if (signal.aborted || machine != host.machine) {
        return
      }

      this.putInto(machine, medium)
      machine.changed()
    } catch (error) {
      if (signal.aborted) {
        return
      }

      const failed = new CustomEvent("medium:failed", { bubbles: true, detail: error })
      this.dispatchEvent(failed)

      throw error
    }
  }

  #leave(host) {
    const inside = this.#inside

    if (inside != null && inside.machine == host.machine) {
      this.#takeOut()
    } else {
      host.mediaChanged()
    }
  }

  #takeOut() {
    const { machine, unit } = this.#inside

    this.eject(machine, unit)
    machine.changed()
    this.#inside = null
  }
}
