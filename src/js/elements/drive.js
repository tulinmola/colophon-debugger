import { ChangedReadings, bit, html, writeValue } from "../lang"
import { MachineObserver } from "./machine_observer"

const DEFAULT_UNIT = 0

const SHUGART_LINES = [
  { label: "MOTOR", meaning: "Motor on, as the machine drives it", name: "motor" },
  {
    label: "READY",
    meaning: "A disc, the motor on, and the third index pulse since either",
    name: "ready"
  },
  { label: "TRK0", meaning: "The head stands over cylinder zero", name: "trackZero" },
  { label: "WP", meaning: "The tab on the disc in the drive", name: "writeProtected" },
  { label: "2SIDE", meaning: "Whether the drive has a second head at all", name: "twoSided" }
]

// An empty drive has no track under its head for a position to be on.
function onTrack(drive) {
  const floppy = drive.floppy

  return floppy ? `${drive.position}/${floppy.trackLength(drive.cylinder, drive.side)}` : "—"
}

// What the head is doing, and what a reader may set it to. STEP and SIDE
// SELECT drive the first two.
const READINGS = [
  {
    label: "Cylinder",
    meaning: "The cylinder the head stands over",
    name: "cylinder",
    read: drive => String(drive.cylinder),
    edit: { pattern: "[0-9]{1,3}", width: 3 },
    write: (drive, set) => (drive.cylinder = set)
  },
  {
    label: "Side",
    meaning: "Side select, which one head ignores",
    name: "side",
    read: drive => String(drive.side),
    edit: { pattern: "[01]", width: 1 },
    write: (drive, set) => (drive.side = set)
  },
  {
    label: "Position",
    meaning: "The byte under the head, from the index",
    name: "position",
    read: onTrack
  },
  {
    label: "Turns",
    meaning: "Index pulses since the disc went in",
    name: "revolutions",
    read: drive => String(drive.revolutions)
  }
]

function renderControl({ label, name, edit }) {
  if (!edit) {
    return html`<output name="${name}" aria-label="${label}" aria-live="off"> </output>`
  }

  return html`<span class="input-group"
    ><input
      name="${name}"
      aria-label="${label}"
      maxlength="${edit.width}"
      pattern="${edit.pattern}"
  /></span>`
}

function renderReading(reading) {
  return html`<label>
    <abbr title="${reading.meaning}">${reading.label}</abbr>
    ${renderControl(reading)}
  </label>`
}

const EDITABLE = new Map(
  READINGS.filter(reading => reading.edit).map(reading => [reading.name, reading])
)

class DriveElement extends MachineObserver {
  static observedAttributes = ["unit"]

  #changedReadings
  #form
  #unit

  watch(machine) {
    const unit = Number(this.getAttribute("unit") ?? DEFAULT_UNIT),
      { letter } = machine.drives[unit]

    this.#unit = unit

    this.innerHTML = html`
      <header>
        <h2>Drive ${letter}</h2>
        <colophon-options label="Drive options"></colophon-options>
      </header>
      <form>
        <div class="fields indicators">${SHUGART_LINES.map(renderReading).join("")}</div>
        <div class="fields indicators">${READINGS.map(renderReading).join("")}</div>
      </form>
    `

    this.#form = this.querySelector(":scope > form")
    this.#changedReadings = new ChangedReadings(this.#form)

    const { signal } = this
    this.addEventListener("focusin", this.onFocusIn.bind(this), { signal })
    this.addEventListener("keydown", this.onKeyDown.bind(this), { signal })
    this.addEventListener("change", this.onChanged.bind(this), { signal })

    machine.addEventListener("machine:changed", () => this.#render(machine), { signal })
    this.#render(machine)
  }

  onFocusIn(event) {
    if (event.target.type == "text") {
      event.target.select()
    }
  }

  onKeyDown(event) {
    if (event.key == "Escape") {
      this.#form.reset()
    }
  }

  onChanged(event) {
    const control = event.target,
      { write } = EDITABLE.get(control.name)

    if (control.checkValidity()) {
      write(this.machine.drives[this.#unit], Number(control.value))
    }

    control.blur()
    this.machine.changed()
  }

  #render(machine) {
    const drive = machine.drives[this.#unit]

    for (const { name } of SHUGART_LINES) {
      this.#show(name, bit(drive[name]))
    }

    for (const { name, read } of READINGS) {
      this.#show(name, read(drive))
    }

    this.#changedReadings.light(machine.ticks)
  }

  #show(name, text) {
    writeValue(this.#form.elements[name], text)
  }
}

DriveElement.define("colophon-drive")
