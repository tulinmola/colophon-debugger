import { DeviceElement } from "./device_element"

const DEFAULT_UNIT = 0

class DiscDriveElement extends DeviceElement {
  static observedAttributes = [...DeviceElement.observedAttributes, "unit"]

  get unit() {
    return Number(this.getAttribute("unit") ?? DEFAULT_UNIT)
  }

  insert(machine, bytes, name, unit) {
    const drive = machine.drives[unit]

    if (drive == null) {
      throw new Error(`No drive stands on unit ${unit}`)
    }

    if (!machine.insertDisc(unit, bytes, name)) {
      throw new Error(`Drive ${drive.letter} refuses ${name}: ${machine.discProblem}`)
    }
  }

  eject(machine, unit) {
    machine.ejectDisc(unit)
  }
}

DiscDriveElement.define("colophon-disc-drive")
