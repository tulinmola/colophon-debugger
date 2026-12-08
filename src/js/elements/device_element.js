import { FileAttribute, closestWith } from "../lang"
import { Element } from "./element"
import { readMedium } from "../emulator"

export class DeviceElement extends Element {
  static observedAttributes = ["src"]

  #found
  #inside
  #medium
  #src
  #srcAttribute = new FileAttribute(this, "src")

  get file() {
    return this.#srcAttribute.file
  }

  set file(file) {
    this.#srcAttribute.file = file
  }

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
      inThisMachine = inside && inside.machine == host.machine,
      unchanged = inThisMachine && inside.unit == this.unit && inside.src == src

    if (unchanged) {
      return
    }

    if (inThisMachine) {
      this.#takeOut()
    }

    if (!host.machine) {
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

  // A src the page wrote and the machine refuses stops the building.
  putIntoBuilt(machine, medium) {
    try {
      this.#putInto(machine, medium)
    } catch (error) {
      if (!this.file) {
        throw error
      }

      this.#refuse(error)
    }
  }

  async #arrive(host, signal) {
    const { machine } = host

    try {
      const medium = await this.#medium

      // A machine rebuilt meanwhile has put it in already, or will.
      if (signal.aborted || machine != host.machine) {
        return
      }

      this.#putInto(machine, medium)
      machine.changed()
    } catch (error) {
      if (signal.aborted) {
        return
      }

      this.#refuse(error)

      throw error
    }
  }

  #putInto(machine, { bytes, name }) {
    const unit = this.unit

    this.insert(machine, bytes, name, unit)
    this.#inside = { machine, unit, src: this.#src }
  }

  // A reader's file is let go, so that nothing is built from it again.
  #refuse(error) {
    const failed = new CustomEvent("medium:failed", { bubbles: true, detail: error })

    if (this.file) {
      this.file = null
    }

    this.dispatchEvent(failed)
  }

  #leave(host) {
    const inside = this.#inside

    if (inside && inside.machine == host.machine) {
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
