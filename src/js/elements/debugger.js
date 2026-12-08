import { Drive, createMachine } from "../emulator"
import { FileAttribute, html } from "../lang"
import { SymbolTable, readSymbolFile } from "../symbols"
import { Amplifier } from "../sound"
import { Arrangement } from "./arrangement"
import { Element } from "./element"
import { SoundNotice } from "./sound_notice"
import { layOut } from "../arrangement"
import { readGamepad } from "../input/gamepad"

const DEFAULT_MODEL = "cpc6128",
  DEFAULT_CRTC_TYPE = 0

const DECK = ":scope > colophon-deck",
  DISC_INTERFACE = ":scope > colophon-disc-interface",
  DEVICES = `${DECK}, ${DISC_INTERFACE} > colophon-disc-drive`

const CONTROLS = "a, button, input, select, textarea, colophon-options"

// Z, X and C are where Caprice32 (src/keyboard.cpp,
// https://github.com/ColinPitrat/caprice32) and CPCEC (cpcec-os.h,
// https://github.com/cpcitor/cpcec) put the buttons of a keyboard joystick.
const JOYSTICK_ON_CURSORS = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyZ: "fire2",
  KeyX: "fire1",
  KeyC: "spare"
}

const DIRECTIONS = ["up", "down", "left", "right"]

const GAMEPAD_BUTTON = { fire2: 0, fire1: 1, spare: 2 }

function volumeOf(element) {
  return Number(element.getAttribute("volume") ?? 0)
}

// Asking throws where a permissions policy forbids gamepads.
function gamepadsAllowed() {
  try {
    navigator.getGamepads()
    return true
  } catch {
    return false
  }
}

function inHundredths(value) {
  return Math.round(value * 100) / 100
}

function serializedTranslate(across, down) {
  const x = inHundredths(across),
    y = inHundredths(down)

  if (y != 0) {
    return `${x}px ${y}px`
  }

  return x == 0 ? "" : `${x}px`
}

function hasSpot(panel) {
  return Boolean(panel.style.left || panel.style.top)
}

function renderDrive(unit) {
  return html`<colophon-disc-drive unit="${unit}"></colophon-disc-drive>`
}

class DebuggerElement extends Element {
  static observedAttributes = [
    "crtc-type",
    "machine",
    "muted",
    "roms",
    "snapshot",
    "symbols",
    "volume"
  ]

  #amplifier
  #childrenObserver
  #discInterface = false
  #heldByGamepads = []
  #heldByKeyboard = new Map()
  #machine
  #mediaAsked = false
  #notice
  #readingSymbols
  #rebootAsked = false
  #sizesObserver
  #snapshotAttribute = new FileAttribute(this, "snapshot")
  #symbols
  #symbolsAttribute = new FileAttribute(this, "symbols")

  // Absent while no machine stands, and wherever the page cannot play sound.
  get amplifier() {
    return this.#amplifier
  }

  get machine() {
    return this.#machine
  }

  get panels() {
    return Array.from(this.children).filter(child => child.checkVisibility())
  }

  // Absent while the names are being read.
  get symbols() {
    return this.#symbols
  }

  get snapshotFile() {
    return this.#snapshotAttribute.file
  }

  set snapshotFile(file) {
    this.#snapshotAttribute.file = file
  }

  get symbolsFile() {
    return this.#symbolsAttribute.file
  }

  set symbolsFile(file) {
    this.#symbolsAttribute.file = file
  }

  get crtcType() {
    return Number(this.getAttribute("crtc-type") ?? DEFAULT_CRTC_TYPE)
  }

  get discInterfaceFitted() {
    return this.querySelector(DISC_INTERFACE) != null
  }

  attributeChangedCallback(name) {
    if (!this.standing) {
      return
    }

    switch (name) {
      case "muted":
        if (this.#amplifier) {
          this.#amplifier.muted = this.hasAttribute("muted")
        }
        break

      case "volume":
        if (this.#amplifier) {
          this.#amplifier.volume = volumeOf(this)
        }
        break

      case "symbols":
        this.#readSymbols()
        break

      case "crtc-type":
      case "machine":
      case "roms":
      case "snapshot":
        this.askReboot()
        break

      default:
        break
    }
  }

  async init() {
    // A constructor may not give its custom element attributes
    // (https://html.spec.whatwg.org/multipage/custom-elements.html#custom-element-conformance):
    // set there, this makes document.createElement throw.
    if (!this.hasAttribute("tabindex")) {
      this.tabIndex = 0
    }

    if (!this.#symbols && !this.#readingSymbols) {
      this.#readSymbols()
    }

    const { signal } = this

    this.#sizesObserver = new ResizeObserver(() => this.#resized())
    this.#childrenObserver = new MutationObserver(() => this.#childrenChanged())
    this.#childrenObserver.observe(this, { childList: true })
    this.#observeSizes()

    window.addEventListener("resize", () => this.#resized(), { signal })
    this.addEventListener("pointerdown", this.onPointerDown.bind(this), { signal })
    this.addEventListener("panel:close", this.onPanelClose.bind(this), { signal })
    this.addEventListener("keydown", this.onKeyDown.bind(this), { signal })
    this.addEventListener("keyup", this.onKeyUp.bind(this), { signal })
    this.addEventListener("blur", this.onBlur.bind(this), { signal })

    if (this.#machine) {
      this.#makeAmplifier(this.#machine)
      this.#watchGamepads(this.#machine)
      this.#machine.start()
      return
    }

    this.#mediaAsked = false
    this.#discInterface = this.discInterfaceFitted

    try {
      const machine = await this.#build(signal)

      if (signal.aborted) {
        return
      }

      const found = this.querySelectorAll(DEVICES),
        devices = Array.from(found),
        asked = devices.map(device => device.medium)

      this.#mediaAsked = true

      const media = await Promise.all(asked)

      if (signal.aborted) {
        return
      }

      for (const [index, device] of devices.entries()) {
        if (media[index]) {
          device.putIntoBuilt(machine, media[index])
        }
      }

      this.#hold(machine)
    } catch (error) {
      if (signal.aborted) {
        return
      }

      const failed = new CustomEvent("machine:failed", { detail: error })
      this.dispatchEvent(failed)

      throw error
    }
  }

  dispose() {
    this.#sizesObserver.disconnect()
    this.#childrenObserver.disconnect()
    this.#machine?.stop()
    this.#releaseAll()
    this.#amplifier?.close()
    this.#amplifier = null
    this.#notice?.remove()
    this.#notice = null
  }

  onKeyDown(event) {
    const keys = this.#matrixKeys(event)
    if (!keys) {
      return
    }

    event.preventDefault()

    if (!event.repeat) {
      this.#heldByKeyboard.set(event.code, keys)

      for (const key of keys) {
        this.#machine.pressKey(key)
      }
      this.#machine.changed()
    }
  }

  onKeyUp(event) {
    const keys = this.#matrixKeys(event)
    if (!keys) {
      return
    }

    event.preventDefault()

    if (this.#heldByKeyboard.delete(event.code)) {
      this.#letGo(keys)
      this.#machine.changed()
    }
  }

  onBlur() {
    if (this.#heldByKeyboard.size > 0) {
      this.#releaseKeyboard()
      this.#machine.changed()
    }
  }

  onAdvance() {
    const machine = this.#machine,
      matrix = machine.joystickMatrix,
      gamepads = navigator.getGamepads()

    for (let joystick = 0; joystick < matrix.length; joystick++) {
      const switches = matrix[joystick],
        pad = readGamepad(gamepads[joystick]),
        before = this.#heldByGamepads[joystick],
        held = new Set()

      if (pad) {
        for (const direction of DIRECTIONS) {
          if (pad[direction]) {
            held.add(switches[direction])
          }
        }

        for (const [name, button] of Object.entries(GAMEPAD_BUTTON)) {
          if (pad.buttons[button]) {
            held.add(switches[name])
          }
        }
      }

      for (const key of held) {
        if (!before.has(key)) {
          machine.pressKey(key)
        }
      }

      for (const key of before) {
        if (!held.has(key)) {
          machine.releaseKey(key)
        }
      }

      this.#heldByGamepads[joystick] = held
    }
  }

  onPointerDown(event) {
    const panel = this.panels.find(each => each.contains(event.target)),
      header = panel?.querySelector(":scope > header"),
      primary = event.isPrimary && event.button == 0

    if (primary && header?.contains(event.target) && !event.target.closest(CONTROLS)) {
      Arrangement.create(this, panel, event)
    }
  }

  // The keyboard stays with the machine once the menu it was in has gone.
  onPanelClose(event) {
    const panel = this.panels.find(each => each.contains(event.target))

    panel.remove()
    this.focus({ preventScroll: true })
    this.arrange()
  }

  mediaChanged() {
    if (this.standing && !this.#machine && this.#mediaAsked) {
      this.askReboot()
    }
  }

  askReboot() {
    if (!this.#rebootAsked) {
      this.#rebootAsked = true
      queueMicrotask(() => this.#reboot())
    }
  }

  connectDeck() {
    const deck = html`<colophon-deck></colophon-deck>`

    return this.querySelector(DECK) ?? this.#writeInto(this, deck)
  }

  connectDrive(unit) {
    const discInterface = this.querySelector(DISC_INTERFACE),
      drives = Array.from(discInterface.children),
      present = drives.find(drive => drive.unit == unit),
      drive = renderDrive(unit)

    return present ?? this.#writeInto(discInterface, drive)
  }

  fitDiscInterface() {
    const units = Array.from(Drive.letters.keys()),
      drives = units.map(renderDrive),
      discInterface = html`<colophon-disc-interface>${drives.join("")}</colophon-disc-interface>`

    this.#writeInto(this, discInterface)
  }

  takeOffDiscInterface() {
    this.querySelector(DISC_INTERFACE).remove()
  }

  layout({ without, spots = new Map(), first } = {}) {
    const edges = this.edges(),
      items = []

    for (const panel of this.panels) {
      if (panel == without) {
        continue
      }

      const style = getComputedStyle(panel),
        base = { x: parseFloat(style.left), y: parseFloat(style.top) },
        own = hasSpot(panel) ? base : null,
        spot = spots.get(panel) ?? own

      items.push({ panel, width: panel.offsetWidth, height: panel.offsetHeight, base, spot })
    }

    return layOut(items, edges, first)
  }

  edges() {
    const style = getComputedStyle(this),
      left = parseFloat(style.paddingLeft),
      top = parseFloat(style.paddingTop),
      right = this.clientWidth - parseFloat(style.paddingRight),
      gap = parseFloat(style.columnGap)

    return { left, top, right, gap }
  }

  place(layout = this.layout()) {
    const { top } = this.edges(),
      bottoms = layout.map(({ y, height }) => y + height)

    for (const { panel, base, x, y } of layout) {
      const translate = serializedTranslate(x - base.x, y - base.y)

      if (panel.style.translate != translate) {
        panel.style.translate = translate
      }
    }

    const lowest = Math.max(top, ...bottoms)

    this.style.minHeight = `${lowest - top}px`
  }

  arrange(spots = new Map()) {
    this.#setSpots(spots)
    this.place()

    const changed = new Event("arrangement:changed", { bubbles: true })
    this.dispatchEvent(changed)
  }

  settle() {
    const unset = this.layout().filter(({ panel }) => !hasSpot(panel)),
      standing = unset.map(({ panel, x, y }) => [panel, { x, y }]),
      spots = new Map(standing)

    this.#setSpots(spots)
    this.place()
  }

  #build(signal) {
    const model = this.getAttribute("machine") ?? DEFAULT_MODEL,
      { crtcType } = this,
      romsUrl = this.getAttribute("roms"),
      snapshotUrl = this.getAttribute("snapshot"),
      options = { signal, crtcType, discInterface: this.#discInterface, romsUrl, snapshotUrl }

    return createMachine(model, options)
  }

  // A switch two browser keys close is still closed while either is down:
  // CAPS SHIFT is its own key and half of what Backspace and the arrows are.
  #letGo(keys) {
    const stillHeld = new Set()

    for (const held of this.#heldByKeyboard.values()) {
      for (const key of held) {
        stillHeld.add(key)
      }
    }

    for (const key of keys) {
      if (!stillHeld.has(key)) {
        this.#machine.releaseKey(key)
      }
    }
  }

  // Control is a key on some machines and software reads it; Command is a key on none.
  #matrixKeys(event) {
    const machine = this.#machine

    if (event.metaKey || event.target != this || !machine) {
      return null
    }

    const [switches] = machine.joystickMatrix,
      onCursors = switches && this.getAttribute("joystick") == "cursors",
      name = onCursors ? JOYSTICK_ON_CURSORS[event.code] : null

    return name ? [switches[name]] : machine.keyMatrix[event.code]
  }

  #releaseKeyboard() {
    for (const keys of this.#heldByKeyboard.values()) {
      for (const key of keys) {
        this.#machine.releaseKey(key)
      }
    }
    this.#heldByKeyboard.clear()
  }

  // A gamepad has no focus to lose, so its switches are let go here and never on a blur.
  #releaseAll() {
    this.#releaseKeyboard()

    for (const held of this.#heldByGamepads) {
      for (const key of held) {
        this.#machine.releaseKey(key)
      }
      held.clear()
    }
  }

  #hold(machine) {
    this.#machine = machine
    this.#makeAmplifier(machine)
    this.#watchGamepads(machine)

    const ready = new Event("machine:ready")
    this.dispatchEvent(ready)

    machine.start()
  }

  #watchGamepads(machine) {
    this.#heldByGamepads = machine.joystickMatrix.map(() => new Set())

    if (this.#heldByGamepads.length > 0 && gamepadsAllowed()) {
      machine.addEventListener("machine:advance", this.onAdvance.bind(this), {
        signal: this.signal
      })
    }
  }

  // Before the observers are told of the machine, so that they find it.
  #makeAmplifier(machine) {
    if (!Amplifier.supported) {
      return
    }

    const { signal } = this,
      muted = this.hasAttribute("muted"),
      volume = volumeOf(this),
      amplifier = new Amplifier(machine, { signal, muted, volume }),
      notice = SoundNotice.create(),
      onChanged = () => notice.togglePopover(amplifier.waitingForPress)

    amplifier.addEventListener("amplifier:changed", onChanged, { signal })
    onChanged()
    this.#amplifier = amplifier
    this.#notice = notice
  }

  #reboot() {
    this.#rebootAsked = false
    this.#releaseAll()

    const machine = this.#machine
    this.#machine = null
    machine?.stop()

    this.rebuild()

    const rebooted = new Event("machine:reboot")
    this.dispatchEvent(rebooted)
  }

  #writeInto(parent, markup) {
    parent.insertAdjacentHTML("afterbegin", markup)

    return parent.firstElementChild
  }

  #setSpots(spots) {
    const root = getComputedStyle(document.documentElement),
      rem = parseFloat(root.fontSize)

    for (const [panel, { x, y }] of spots) {
      panel.style.left = `${inHundredths(x / rem)}rem`
      panel.style.top = `${inHundredths(y / rem)}rem`
    }
  }

  #childrenChanged() {
    this.#observeSizes()

    if (this.discInterfaceFitted != this.#discInterface) {
      this.askReboot()
    }
  }

  // The hidden children too, so that one shown later is placed; never the
  // debugger itself, whose height placing them sets.
  #observeSizes() {
    this.#sizesObserver.disconnect()

    for (const child of this.children) {
      this.#sizesObserver.observe(child)
    }
  }

  #resized() {
    if (!this.querySelector(":scope > .lifted")) {
      this.place()
    }
  }

  async #readSymbols() {
    const reading = new AbortController(),
      { signal } = reading,
      url = this.getAttribute("symbols"),
      symbols = new SymbolTable()

    this.#readingSymbols?.abort()
    this.#readingSymbols = reading
    this.#symbols = null

    try {
      if (url) {
        const defined = await readSymbolFile(url, signal)

        symbols.add(defined)
      }
    } catch (error) {
      if (signal.aborted) {
        return
      }

      const failed = new CustomEvent("symbols:failed", { detail: error })
      this.dispatchEvent(failed)
      reportError(error)
    }

    if (signal.aborted) {
      return
    }

    this.#symbols = symbols
    this.#readingSymbols = null

    const ready = new Event("symbols:ready")
    this.dispatchEvent(ready)
  }
}

DebuggerElement.define("colophon-debugger")
