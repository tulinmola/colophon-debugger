import { escapeHtml, hex, html, parseHex, write, writeValue } from "../lang"
import { Actions } from "./actions"
import { BreakpointForm } from "./breakpoint_form"
import { Heat } from "../emulator"
import { MachineObserver } from "./machine_observer"
import { Memory } from "./memory"

const KINDS = ["write", "read", "execute"]

const ZOOMS = [1, 1.5, 2, 3, 4]

const SAMPLES_PER_BYTE = 8,
  EMPTY = 0xff0a0908

const VALUE_UNDER_HEAT = 0.45,
  TINT_AT_FULL_HEAT = 0.8

const LABEL_HEIGHT_PIXELS = 14,
  LABEL_WIDTH_PIXELS = 42

function parseKinds(text) {
  const kinds = text == null ? KINDS : (text.match(/\S+/gu) ?? [])
  return new Set(kinds)
}

function opaque(red, green, blue) {
  return (0xff << 24) | (blue << 16) | (green << 8) | red
}

function named(symbols, address) {
  const standing = symbols.nearest(address)

  if (!standing) {
    return ""
  }

  return standing.offset
    ? `${standing.name}+${hex(standing.offset, { prefix: "&" })}`
    : standing.name
}

function renderKind(kind, shown) {
  const [red, green, blue] = Heat.colours[kind]

  return html`<label class="toggle" style="--heat: rgb(${red} ${green} ${blue})">
    <input type="checkbox" name="${kind}" ${shown ? "checked" : ""} />
    ${kind[0].toUpperCase()}${kind.slice(1)}
  </label>`
}

function renderActionZoom(zoom, chosen) {
  return html`<label class="toggle">
    <input type="radio" name="zoom" value="${zoom}" ${zoom == chosen ? "checked" : ""} />
    ×${zoom}
  </label>`
}

function renderMode(name, mode, chosen) {
  return html`<label class="toggle">
    <input type="radio" name="mode" value="${mode}" ${mode == chosen ? "checked" : ""} />
    ${name}
  </label>`
}

class MemoryOverviewElement extends MachineObserver {
  static observedAttributes = [
    "base",
    "end",
    "heat",
    "height",
    "label",
    "mode",
    "palette",
    "pixels",
    "space",
    "width",
    "zoom"
  ]

  #base
  #breakpointsDrawn
  #context
  #digits
  #executed
  #heat
  #hovered
  #image
  #kinds
  #length
  #marks
  #options
  #picture
  #pixels
  #readAsData
  #readout
  #rows
  #samplesAcross
  #space
  #strips
  #values
  #width
  #written

  watch(machine) {
    const space = this.getAttribute("space") ?? "cpu",
      size = space == "cpu" ? 0x10000 : machine.ram.length,
      digits = size > 0x10000 ? 5 : 4,
      declaredBase = this.getAttribute("base") ?? "0",
      declaredEnd = this.getAttribute("end"),
      declaredHeight = this.getAttribute("height"),
      base = Math.min(parseHex(declaredBase), size - 1),
      end = declaredEnd == null ? size - 1 : Math.min(parseHex(declaredEnd), size - 1),
      length = Math.max(end, base) - base + 1,
      width = Number(this.getAttribute("width") ?? 256),
      allRows = Math.ceil(length / width),
      rows = declaredHeight == null ? allRows : Math.min(Number(declaredHeight), allRows),
      strips = Math.ceil(allRows / rows),
      drawsPixels = this.hasAttribute("pixels"),
      mode = Number(this.getAttribute("mode") ?? 1),
      modes = machine.screenModes,
      zoom = Number(this.getAttribute("zoom") ?? 1),
      zooms = new Set([...ZOOMS, zoom]),
      kinds = parseKinds(this.getAttribute("heat")),
      label = this.getAttribute("label") ?? "Memory overview"

    this.#space = space
    this.#digits = digits
    this.#base = base
    this.#length = length
    this.#width = width
    this.#rows = rows
    this.#strips = strips
    this.#samplesAcross = strips * width * (drawsPixels ? SAMPLES_PER_BYTE : 1)
    this.#kinds = kinds
    this.#heat = new Heat(machine)
    this.#values = new Uint8Array(length)
    this.#written = new Uint32Array(length)
    this.#readAsData = new Uint32Array(length)
    this.#executed = new Uint32Array(length)
    this.#hovered = null
    this.#breakpointsDrawn = null

    this.innerHTML = html`
      <header>
        <h2>${escapeHtml(label)}</h2>
        <form class="heat">${KINDS.map(kind => renderKind(kind, kinds.has(kind))).join("")}</form>
        <colophon-options label="Overview options">
          <div class="fields">
            <label>
              Label
              <input
                name="label"
                aria-label="Label"
                maxlength="32"
                required
                pattern=".*[^ ].*"
                value="${escapeHtml(label)}"
              />
            </label>
            <label>
              Space
              <select name="space">
                <option value="cpu" ${space == "cpu" ? "selected" : ""}>CPU</option>
                <option value="ram" ${space == "ram" ? "selected" : ""}>RAM</option>
              </select>
            </label>
            <label>
              <abbr title="The address the first byte is read from">Base</abbr>
              <input
                name="base"
                aria-label="Base"
                maxlength="5"
                pattern="[0-9A-Fa-f]{1,5}"
                value="${hex(base, { digits })}"
              />
            </label>
            <label>
              <abbr title="The address the last byte is read from">End</abbr>
              <input
                name="end"
                aria-label="End"
                maxlength="5"
                pattern="[0-9A-Fa-f]{1,5}"
                value="${hex(base + length - 1, { digits })}"
              />
            </label>
            <label>
              <abbr title="Bytes a row">Width</abbr>
              <input
                name="width"
                aria-label="Width"
                inputmode="numeric"
                maxlength="4"
                pattern="[1-9][0-9]{0,3}"
                value="${width}"
              />
            </label>
            <label>
              <abbr title="Rows before the next strip begins beside them">Height</abbr>
              <input
                name="height"
                aria-label="Height"
                inputmode="numeric"
                maxlength="5"
                pattern="[1-9][0-9]{0,4}"
                value="${declaredHeight == null ? "" : Number(declaredHeight)}"
              />
            </label>
          </div>
          <label class="toggle" title="Draw each byte as the machine's video hardware would">
            <input type="checkbox" name="pixels" ${drawsPixels ? "checked" : ""} /> Pixels
          </label>
          ${
            drawsPixels && modes.length > 0
              ? html`<fieldset>
                  <legend>Mode</legend>
                  ${modes.map((name, index) => renderMode(name, index, mode)).join("")}
                </fieldset>`
              : ""
          }
          <fieldset>
            <legend>Zoom</legend>
            ${Array.from(zooms, each => renderActionZoom(each, zoom)).join("")}
          </fieldset>
        </colophon-options>
      </header>
      <div class="picture ${strips > 1 ? "strips" : ""}">
        <canvas></canvas>
        <div class="ruler">${this.#renderRuler(drawsPixels)}</div>
        <div class="marks"><span class="sp"></span><span class="pc"></span></div>
        <div class="breakpoints"></div>
      </div>
      <div class="readout">
        <p><span class="address"></span> <span class="value"></span> <span class="name"></span></p>
        <p class="written"></p>
        <p><span class="read"></span> <span class="executed"></span></p>
      </div>
    `

    const canvas = this.querySelector("canvas")
    canvas.width = this.#samplesAcross
    canvas.height = rows

    this.#context = canvas.getContext("2d")
    this.#image = this.#context.createImageData(canvas.width, canvas.height)
    this.#pixels = new Uint32Array(this.#image.data.buffer)
    this.#picture = this.querySelector(".picture")
    this.#marks = this.querySelector(".marks")
    this.#readout = this.querySelector(".readout")
    this.#options = this.querySelector("colophon-options")
    this.#fitPicture()

    const { signal } = this
    this.addEventListener("change", this.onChanged.bind(this), { signal })
    this.addEventListener("contextmenu", this.onContextMenu.bind(this), { signal })
    this.#picture.addEventListener("pointermove", this.onPointerMove.bind(this), { signal })
    this.#picture.addEventListener("pointerleave", this.onPointerLeave.bind(this), { signal })
    machine.addEventListener("machine:changed", () => this.#draw(), { signal })
    this.#draw()
  }

  attributeChangedCallback(name) {
    if (!this.machine) {
      super.attributeChangedCallback(name)
      return
    }

    switch (name) {
      case "heat":
        this.#kinds = parseKinds(this.getAttribute("heat"))
        this.#writeSwitches()
        this.#draw()
        break

      case "zoom":
        this.#fitPicture()
        this.#writeSwitches()
        break

      default:
        super.attributeChangedCallback(name)
        break
    }
  }

  onChanged(event) {
    const control = event.target

    switch (control.name) {
      case "write":
      case "read":
      case "execute":
        this.#commitHeat()
        break

      case "pixels":
        this.toggleAttribute("pixels", control.checked)
        break

      case "base":
      case "end":
        if (control.checkValidity()) {
          this.setAttribute(control.name, `&${control.value}`)
        }
        break

      case "height":
        if (!control.checkValidity()) {
          break
        }

        if (control.value) {
          this.setAttribute("height", control.value)
        } else {
          this.removeAttribute("height")
        }
        break

      case "label":
      case "mode":
      case "space":
      case "width":
      case "zoom":
        if (control.checkValidity()) {
          this.setAttribute(control.name, control.value)
        }
        break

      default:
        break
    }
  }

  onPointerMove(event) {
    this.#hovered = this.#offsetUnder(event)
    this.#writeReadout()
  }

  onPointerLeave() {
    this.#hovered = null
    this.#writeReadout()
  }

  onContextMenu(event) {
    if (!event.target.closest(".picture")) {
      return
    }

    const offset = this.#offsetUnder(event)

    if (offset == null) {
      return
    }

    const machine = this.machine,
      at = this.#base + offset,
      physical = this.#space == "cpu" ? machine.physicalOf(at) : at,
      showing = Memory.showActions(machine, at, this.#space),
      items = []

    if (this.#space == "cpu") {
      items.push({
        label: "Add breakpoint…",
        execute: () => BreakpointForm.create(machine, this.symbols, { address: at })
      })
    }

    items.push(...showing)

    if (physical != null && machine.findWrite(physical, machine.ticks)) {
      items.push({ label: "Rewind to the write", execute: () => machine.rewindToWriter(physical) })
    }

    event.preventDefault()
    Actions.create(event, items)
  }

  get #drawsPixels() {
    return this.hasAttribute("pixels")
  }

  // Spaced for the smallest zoom, so that no zoom crowds it.
  #renderRuler(drawsPixels) {
    const width = this.#width,
      rows = this.#rows,
      digits = this.#digits,
      labels = []

    if (this.#strips > 1) {
      const sampleWidth = drawsPixels ? SAMPLES_PER_BYTE * this.machine.picture.scale : 1,
        stripWidth = width * sampleWidth,
        every = Math.ceil(LABEL_WIDTH_PIXELS / stripWidth)

      for (let strip = 0; strip < this.#strips; strip += every) {
        const address = this.#base + strip * rows * width,
          left = (strip / this.#strips) * 100

        labels.push(html`<span style="left: ${left}%">&${hex(address, { digits })}</span>`)
      }

      return labels.join("")
    }

    const doublings = Math.ceil(Math.log2(LABEL_HEIGHT_PIXELS)),
      every = 2 ** doublings

    for (let row = 0; row < rows; row += every) {
      const address = this.#base + row * width,
        top = (row / rows) * 100

      labels.push(html`<span style="top: ${top}%">&${hex(address, { digits })}</span>`)
    }

    return labels.join("")
  }

  #fitPicture() {
    const zoom = Number(this.getAttribute("zoom") ?? 1),
      scale = this.#drawsPixels ? this.machine.picture.scale : 1

    this.#picture.style.width = `${this.#samplesAcross * scale * zoom}px`
    this.#picture.style.height = `${this.#rows * zoom}px`
  }

  #writeSwitches() {
    const chosen = this.#options.form.elements,
      switches = this.querySelector("form.heat").elements,
      zoom = Number(this.getAttribute("zoom") ?? 1)

    for (const kind of KINDS) {
      writeValue(switches[kind], this.#kinds.has(kind))
    }

    for (const radio of chosen.zoom) {
      writeValue(radio, Number(radio.value) == zoom)
    }
  }

  #commitHeat() {
    const switches = this.querySelector("form.heat").elements,
      shown = KINDS.filter(kind => switches[kind].checked)

    if (shown.length == KINDS.length) {
      this.removeAttribute("heat")
    } else {
      this.setAttribute("heat", shown.join(" "))
    }
  }

  #cellOf(offset) {
    const width = this.#width,
      row = Math.floor(offset / width),
      strip = Math.floor(row / this.#rows)

    return { x: strip * width + (offset % width), y: row % this.#rows }
  }

  #offsetUnder(event) {
    const box = this.#picture.getBoundingClientRect(),
      cellsAcross = this.#strips * this.#width,
      x = Math.floor(((event.clientX - box.left) / box.width) * cellsAcross),
      y = Math.floor(((event.clientY - box.top) / box.height) * this.#rows)

    if (x < 0 || y < 0 || x >= cellsAcross || y >= this.#rows) {
      return null
    }

    const width = this.#width,
      offset = (Math.floor(x / width) * this.#rows + y) * width + (x % width)

    return offset < this.#length ? offset : null
  }

  #boxesOf(start, length) {
    const width = this.#width,
      end = Math.min(start + length, this.#length),
      boxes = []

    for (let row = Math.floor(start / width); row * width < end; row++) {
      const from = Math.max(start, row * width),
        to = Math.min(end, (row + 1) * width),
        { x, y } = this.#cellOf(from),
        last = boxes.at(-1)

      if (last && last.x == x && last.width == to - from && last.y + last.height == y) {
        last.height++
      } else {
        boxes.push({ x, y, width: to - from, height: 1 })
      }
    }

    return boxes
  }

  #readValues() {
    const machine = this.machine,
      values = this.#values,
      base = this.#base

    if (this.#space == "ram") {
      const bytes = machine.ram.subarray(base, base + this.#length)
      values.set(bytes)
      return
    }

    for (let offset = 0; offset < values.length; offset++) {
      values[offset] = machine.peek(base + offset)
    }
  }

  #byteColours() {
    const machine = this.machine,
      declared = this.getAttribute("palette"),
      mode = Number(this.getAttribute("mode") ?? 1),
      drawing = declared
        ? { mode, palette: declared.trim().split(/\s+/u).map(parseHex) }
        : { mode },
      samples = machine.byteSamples(drawing)

    return Uint32Array.from(samples, code => machine.palette[code])
  }

  #draw() {
    const machine = this.machine,
      heat = new Heat(machine),
      kinds = this.#kinds,
      showsWrites = kinds.has("write"),
      showsReads = kinds.has("read"),
      showsExecutions = kinds.has("execute"),
      dim = kinds.size > 0 ? VALUE_UNDER_HEAT : 1,
      values = this.#values,
      written = this.#written,
      readAsData = this.#readAsData,
      executed = this.#executed,
      pixels = this.#pixels,
      samplesAcross = this.#samplesAcross,
      width = this.#width,
      rows = this.#rows,
      drawsPixels = this.#drawsPixels,
      byteColours = drawsPixels ? this.#byteColours() : null,
      samplesPerCell = drawsPixels ? SAMPLES_PER_BYTE : 1,
      { write: writeColour, read: readColour, execute: executeColour } = Heat.colours

    this.#heat = heat
    this.#readValues()
    machine.stampsOf(this.#space, this.#base, { written, read: readAsData, executed })
    pixels.fill(EMPTY)

    let column = 0,
      row = 0,
      stripLeft = 0

    for (let offset = 0; offset < values.length; offset++) {
      const executedLevel = showsExecutions ? heat.levelOf(executed[offset]) : 0,
        writtenLevel = showsWrites ? heat.levelOf(written[offset]) : 0,
        readLevel = showsReads ? heat.levelOf(readAsData[offset]) : 0,
        first = row * samplesAcross + (stripLeft + column) * samplesPerCell,
        value = values[offset]

      let colour = readColour,
        level = readLevel

      if (executedLevel > 0) {
        colour = executeColour
        level = executedLevel
      } else if (writtenLevel > 0) {
        colour = writeColour
        level = writtenLevel
      }

      if (drawsPixels) {
        const tint = TINT_AT_FULL_HEAT * level

        for (let sample = 0; sample < SAMPLES_PER_BYTE; sample++) {
          const sampleColour = byteColours[value * SAMPLES_PER_BYTE + sample],
            red = (sampleColour & 0xff) * (1 - tint) + colour[0] * tint,
            green = ((sampleColour >> 8) & 0xff) * (1 - tint) + colour[1] * tint,
            blue = ((sampleColour >> 16) & 0xff) * (1 - tint) + colour[2] * tint

          pixels[first + sample] = tint == 0 ? sampleColour : opaque(red, green, blue)
        }
      } else {
        const grey = value * dim,
          red = Math.min(255, grey + colour[0] * level),
          green = Math.min(255, grey + colour[1] * level),
          blue = Math.min(255, grey + colour[2] * level)

        pixels[first] = opaque(red, green, blue)
      }

      column++

      if (column == width) {
        column = 0
        row++

        if (row == rows) {
          row = 0
          stripLeft += width
        }
      }
    }

    this.#context.putImageData(this.#image, 0, 0)
    this.#drawMarks()
    this.#writeReadout()
  }

  // In RAM, an address is found where the processor stores to it or where it
  // loads from it, which a ROM paged in over it tells apart.
  #offsetOfProcessorAddress(address, storing) {
    const machine = this.machine,
      found = storing ? machine.physicalOf(address) : machine.readPhysicalOf(address),
      at = this.#space == "cpu" ? address : found,
      offset = at - this.#base

    return at == null || offset < 0 || offset >= this.#length ? null : offset
  }

  #placeMark(mark, { x, y, width = 1, height = 1 }) {
    const cellsAcross = this.#strips * this.#width,
      rows = this.#rows,
      { style } = mark,
      left = `${(x / cellsAcross) * 100}%`,
      top = `${(y / rows) * 100}%`

    if (style.left != left || style.top != top) {
      style.left = left
      style.top = top
      style.width = `${(width / cellsAcross) * 100}%`
      style.height = `${(height / rows) * 100}%`
    }
  }

  #drawPoint(mark, address, storing) {
    const offset = this.#offsetOfProcessorAddress(address, storing)

    mark.hidden = offset == null

    if (offset != null) {
      const cell = this.#cellOf(offset)
      this.#placeMark(mark, cell)
    }
  }

  #drawBreakpoints() {
    const placed = []

    for (const { address, until, kind, enabled } of this.machine.breakpoints.all()) {
      const first = Math.max(address, this.#base),
        offset = this.#offsetOfProcessorAddress(first, kind == "write")

      if (enabled && offset != null && until >= first) {
        placed.push([offset, until - first + 1])
      }
    }

    const key = placed.join(" ")

    if (key == this.#breakpointsDrawn) {
      return
    }

    const marks = []

    for (const [offset, length] of placed) {
      for (const box of this.#boxesOf(offset, length)) {
        const mark = document.createElement("span")

        mark.className = "breakpoint"
        this.#placeMark(mark, box)
        marks.push(mark)
      }
    }

    this.#breakpointsDrawn = key
    this.querySelector(".breakpoints").replaceChildren(...marks)
  }

  #drawMarks() {
    const { pc, sp } = this.machine.z80,
      [stackPointer, programCounter] = this.#marks.children

    this.#drawPoint(stackPointer, sp, true)
    this.#drawPoint(programCounter, pc, false)
    this.#drawBreakpoints()
  }

  #ago(stamp) {
    const ticks = this.#heat.ticksSince(stamp),
      ticksPerFrame = this.machine.ticksPerFrame

    if (ticks < ticksPerFrame) {
      return ticks == 1 ? "a tick ago" : `${ticks} ticks ago`
    }

    const frames = Math.floor(ticks / ticksPerFrame)
    return frames == 1 ? "a frame ago" : `${frames} frames ago`
  }

  #writeLastWrite(node, at, stamp) {
    if (stamp == 0) {
      write(node, "never written")
      return
    }

    const machine = this.machine,
      physical = this.#space == "cpu" ? machine.physicalOf(at) : at,
      stored = machine.findWrite(physical, machine.ticks),
      ago = this.#ago(stamp)

    if (!stored) {
      write(node, `written ${ago}`)
      return
    }

    const writtenFrom = `&${hex(stored.pc, { digits: 4 })}`,
      name = named(this.symbols, stored.pc),
      writer = name ? `${writtenFrom} ${name}` : writtenFrom

    write(node, `written ${ago} by ${writer}`)
  }

  #writeReadout() {
    const offset = this.#hovered,
      readout = this.#readout,
      nodes = ["address", "value", "name", "written", "read", "executed"].map(name =>
        readout.querySelector(`.${name}`)
      ),
      [addressNode, valueNode, nameNode, lastWrite, lastRead, lastExecution] = nodes

    if (offset == null) {
      for (const node of nodes) {
        write(node, "")
      }
      return
    }

    const address = this.#base + offset,
      readStamp = this.#readAsData[offset],
      executedStamp = this.#executed[offset],
      name = this.#space == "cpu" ? named(this.symbols, address) : ""

    write(addressNode, `&${hex(address, { digits: this.#digits })}`)
    write(valueNode, `&${hex(this.#values[offset])}`)
    write(nameNode, name)
    this.#writeLastWrite(lastWrite, address, this.#written[offset])
    write(lastRead, readStamp == 0 ? "never read" : `read ${this.#ago(readStamp)}`)
    write(
      lastExecution,
      executedStamp == 0 ? "never executed" : `executed ${this.#ago(executedStamp)}`
    )
  }
}

MemoryOverviewElement.define("colophon-memory-overview")
