import { DeviceElement } from "./device_element"

class DeckElement extends DeviceElement {
  insert(machine, bytes, name) {
    if (!machine.tape.insert(bytes, name)) {
      throw new Error(`The deck refuses ${name}: ${machine.tape.problem}`)
    }
  }

  eject(machine) {
    machine.tape.eject()
  }
}

DeckElement.define("colophon-deck")
