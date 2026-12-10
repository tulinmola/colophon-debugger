import { ChangedReadings, html, write, writeValue } from "../lang"
import { MachineObserver } from "./machine_observer"

function renderField(name, label, digits, pattern) {
  return html`<label>
    <span>${label}</span>
    <input type="text" name="${name}" maxlength="${digits}" pattern="${pattern}" />
  </label>`
}

function renderState(name, label) {
  return html`<label title="${label}"><span>${name}</span> <output name="${name}"></output></label>`
}

class UlaElement extends MachineObserver {
  #changedReadings
  #form

  watch(machine) {
    this.innerHTML = html`
      <header>
        <h2><abbr title="Uncommitted Logic Array">ULA</abbr> <span></span></h2>
        <colophon-options label="ULA options"></colophon-options>
      </header>
      <form>
        <div class="fields">
          ${renderField("frameTick", "Frame T-state", 5, "[0-9]{1,5}")}
          ${renderField("border", "Border", 1, "[0-7]")}
        </div>
        <div class="list">
          ${renderState("Line", "The line the beam is on; the interrupt falls part way along line 0")}
          ${renderState("Column", "The T-state of that line")}
          ${renderState("Frame", "Frames since reset; FLASH swaps ink and paper on bit 4")}
          ${renderState("EAR", "Bit 4, the beeper")}
          ${renderState("MIC", "Bit 3, what the machine writes to tape")}
        </div>
      </form>
    `

    const chipName = this.querySelector("h2 span")

    write(chipName, machine.ula.part)

    this.#form = this.querySelector(":scope > form")
    this.#changedReadings = new ChangedReadings(this.#form)

    const { signal } = this
    this.addEventListener("keydown", this.onKeyDown.bind(this), { signal })
    this.addEventListener("change", this.onChanged.bind(this), { signal })

    machine.addEventListener("machine:changed", () => this.#render(machine), { signal })
    this.#render(machine)
  }

  onKeyDown(event) {
    if (event.key == "Escape") {
      this.#form.reset()
    }
  }

  onChanged(event) {
    const input = event.target,
      ula = this.machine.ula

    if (input.checkValidity()) {
      const value = parseInt(input.value)

      if (input.name == "frameTick") {
        ula.seek(value)
      } else {
        ula.border = value
      }
    }

    input.blur()
    this.machine.changed()
  }

  #render(machine) {
    const ula = machine.ula,
      field = this.#form.elements

    writeValue(field.frameTick, String(ula.frameTick))
    writeValue(field.border, String(ula.border))

    write(field.Line, String(ula.line))
    write(field.Column, String(ula.column))
    write(field.Frame, String(ula.frameCount))
    write(field.EAR, ula.speaker ? "1" : ".")
    write(field.MIC, ula.microphone ? "1" : ".")

    this.#changedReadings.light(machine.ticks)
  }
}

UlaElement.define("colophon-ula")
