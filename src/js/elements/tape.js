import { bit, html, pickFile, write, writeFitted } from "../lang"
import { MachineObserver } from "./machine_observer"

const NAME = 24

class TapeElement extends MachineObserver {
  #bar
  #driven
  #eject
  #head
  #name
  #play
  #problem
  #turning

  watch(machine) {
    const { driven } = machine.tapeDeck,
      reel = driven
        ? html`<label title="Whether the reel is turning, which this board decides for itself">
            REEL <output name="reel" aria-label="Reel" aria-live="off"> </output>
          </label>`
        : html`<button type="button" data-action="play" title="Turn the reel">
            <span aria-hidden="true">▶</span>
            <span aria-hidden="true">▮▮</span>
          </button>`

    this.#driven = driven

    this.innerHTML = html`
      <header>
        <h2>Tape</h2>
        <colophon-options label="Tape options"></colophon-options>
      </header>
      <div class="deck">
        <output name="name" aria-label="The tape in the deck" aria-live="off"> </output>
        <progress
          max="1"
          value="0"
          aria-label="How far through the tape the reader stands"
        ></progress>
        <label title="The level at the play head">
          HEAD <output name="head" aria-label="Head" aria-live="off"> </output>
        </label>
        ${reel}
        <button type="button" data-action="insert" title="Put a tape in the deck">
          <span aria-hidden="true">+</span>
        </button>
        <button type="button" data-action="eject" title="Take the tape out of the deck">
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <p role="status"></p>
    `

    this.style.setProperty("--columns", `${NAME}ch 8rem auto auto 1ch 1ch`)

    this.#name = this.querySelector('output[name="name"]')
    this.#head = this.querySelector('output[name="head"]')
    this.#turning = this.querySelector('output[name="reel"]')
    this.#bar = this.querySelector("progress")
    this.#play = this.querySelector('[data-action="play"]')
    this.#eject = this.querySelector('[data-action="eject"]')
    this.#problem = this.querySelector('p[role="status"]')

    const { signal } = this,
      deck = this.querySelector(".deck")

    deck.addEventListener("click", this.onClick.bind(this), { signal })

    this.host.addEventListener("medium:failed", () => this.#render(machine), { signal })
    machine.addEventListener("machine:changed", () => this.#render(machine), { signal })
    this.#render(machine)
  }

  onClick(event) {
    const button = event.target.closest("button")

    switch (button?.dataset.action) {
      case "insert":
        this.#insert()
        break

      case "eject":
        this.host.connectDeck().file = null
        break

      case "play":
        this.#turn(this.machine.tape)
        this.machine.changed()
        break

      default:
        break
    }
  }

  #turn(tape) {
    if (tape.playing) {
      tape.stop()
    } else {
      tape.play()
    }
  }

  async #insert() {
    const { formats } = this.machine.tapeDeck,
      file = await pickFile(formats)

    this.host.connectDeck().file = file
  }

  #render(machine) {
    const { tape } = machine,
      { loaded, playing } = tape

    this.toggleAttribute("loaded", loaded)
    this.toggleAttribute("playing", playing)

    writeFitted(this.#name, loaded ? tape.name : "", NAME)
    write(this.#head, bit(tape.level))
    write(this.#problem, tape.problem ?? "")

    this.#bar.max = tape.length || 1
    this.#bar.value = tape.at

    if (this.#driven) {
      write(this.#turning, bit(playing))
    } else {
      const turning = playing ? "Stop the reel" : "Turn the reel"

      if (this.#play.title != turning) {
        this.#play.title = turning
      }

      this.#play.disabled = !loaded
    }

    this.#eject.disabled = !loaded
  }
}

TapeElement.define("colophon-tape")
