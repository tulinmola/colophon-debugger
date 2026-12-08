import { escapeHtml, html, pickFile, resetValue, write, writeValue } from "../lang"
import { familyOf, modelOf, sessions } from "../sessions"
import { Actions } from "./actions"
import { DropForm } from "./drop_form"
import { Element } from "./element"

const FILE_ATTRIBUTES = ["src", "snapshot", "symbols"]

function renderAttributes(attributes) {
  return Object.entries(attributes)
    .map(([name, value]) => html`${name}="${escapeHtml(value)}"`)
    .join(" ")
}

function renderPanel({ localName, attributes, left, top }) {
  const placed = left || top ? { style: `left: ${left}; top: ${top}` } : {},
    written = renderAttributes({ ...attributes, ...placed })

  return html`<${localName} ${written}></${localName}>`
}

function attributesNamed(element, names) {
  const present = names.filter(name => element.hasAttribute(name)),
    entries = present.map(name => [name, element.getAttribute(name)])

  return Object.fromEntries(entries)
}

function readPanel(panel) {
  const observed = panel.constructor.observedAttributes ?? [],
    attributes = attributesNamed(panel, observed),
    { left, top } = panel.style,
    spot = left || top ? { left, top } : {}

  return { localName: panel.localName, attributes, ...spot }
}

function howManyOpen(count) {
  if (count == 0) {
    return ""
  }

  return count > 1 ? `${count} open` : "open"
}

function fileIn(host, { slot, unit }) {
  switch (slot) {
    case "snapshot":
      return host.snapshotFile

    case "symbols":
      return host.symbolsFile

    case "deck":
      return host.connectDeck().file

    case "drive-0":
    case "drive-1":
      return host.discInterfaceFitted ? host.connectDrive(unit).file : null

    default:
      return null
  }
}

function putIn(host, { slot, unit }, file) {
  switch (slot) {
    case "snapshot":
      host.snapshotFile = file
      break

    case "symbols":
      host.symbolsFile = file
      break

    case "deck":
      host.connectDeck().file = file
      break

    case "drive-0":
    case "drive-1":
      host.connectDrive(unit).file = file
      break

    default:
      break
  }
}

function filesHeld(host, family) {
  const inSlots = family.slots.map(slot => [slot.slot, fileIn(host, slot)]),
    held = inSlots.filter(([, file]) => file)

  return Object.fromEntries(held)
}

class SessionElement extends Element {
  #attributesObserver
  #childrenObserver
  #family
  #host
  #model
  #name
  #problem
  #session
  #starts

  async init() {
    const { signal } = this,
      asked = this.getAttribute("session"),
      id = Number(asked),
      session = await sessions.find(id),
      files = await sessions.filesOf(id)

    if (signal.aborted) {
      return
    }

    const { machine } = session.machine.attributes,
      family = familyOf(machine),
      model = modelOf(machine)

    this.#session = session
    this.#family = family
    this.#model = model

    this.innerHTML = html`
      <header>
        <a class="back" href="${location.pathname}"><span aria-hidden="true">‹</span> Sessions</a>
        <input
          class="name"
          name="name"
          aria-label="Session name"
          maxlength="64"
          required
          pattern=".*[^ ].*"
          autocomplete="off"
        />
        <button type="button" class="machine" data-action="machine" aria-haspopup="menu">
          <span>${model.name}</span><span class="starts"></span
          ><span class="caret" aria-hidden="true">▾</span>
        </button>
        <p role="status"></p>
        <span class="hint">Drop files anywhere</span>
        <button type="button" data-action="add" aria-haspopup="menu">
          Add panel<span class="caret" aria-hidden="true">▾</span>
        </button>
      </header>
      <div class="bench"></div>
    `

    const header = this.querySelector(":scope > header"),
      bench = this.querySelector(":scope > .bench"),
      host = this.#debuggerFor(session, files)

    this.#host = host
    this.#name = header.querySelector(".name")
    this.#starts = header.querySelector(".starts")
    this.#problem = header.querySelector('[role="status"]')

    writeValue(this.#name, session.name)
    document.title = session.name
    bench.append(host)
    this.#writeStarts()

    header.addEventListener("click", this.onClick.bind(this), { signal })
    this.#name.addEventListener("change", this.onNameChanged.bind(this), { signal })
    this.#name.addEventListener("keydown", this.onNameKeyDown.bind(this), { signal })
    this.addEventListener("drop:confirmed", this.onDropConfirmed.bind(this), { signal })
    this.addEventListener("arrangement:changed", () => this.#save(), { signal })
    host.addEventListener("machine:ready", this.onReady.bind(this), { signal })
    host.addEventListener("machine:reboot", this.onReboot.bind(this), { signal })
    host.addEventListener("machine:failed", this.onFailed.bind(this), { signal })
    host.addEventListener("medium:failed", this.onFailed.bind(this), { signal })
    host.addEventListener("symbols:failed", this.onSymbolsFailed.bind(this), { signal })
    DropForm.askOnDrop(this, this.#holding.bind(this))

    this.#session.openedAt = Date.now()
    this.#observe(host)
    this.#save()
  }

  dispose() {
    this.#attributesObserver?.disconnect()
    this.#childrenObserver?.disconnect()
  }

  onClick(event) {
    const button = event.target.closest("button")

    switch (button?.dataset.action) {
      case "machine":
        this.#offerMachine(button)
        break

      case "add":
        this.#offerPanels(button)
        break

      default:
        break
    }
  }

  onNameChanged() {
    const input = this.#name

    if (!input.checkValidity()) {
      return
    }

    const name = input.value.trim()

    this.#session.name = name
    writeValue(input, name)
    document.title = name
    this.#save()
  }

  onNameKeyDown(event) {
    if (event.key == "Escape") {
      resetValue(this.#name)
    }
  }

  async onDropConfirmed(event) {
    const { creating, model, name, discInterface, panels, files } = event.detail

    if (creating) {
      const id = await sessions.add({ name, model, discInterface, panels }, files)

      location.assign(`?session=${id}`)
      return
    }

    this.#putIn(this.#host, discInterface, files)

    for (const localName of panels) {
      this.#addPanel(localName)
    }

    write(this.#problem, "")
  }

  onReady() {
    const { breakpoints } = this.#host.machine

    for (const { address, until, kind, label, enabled } of this.#session.breakpoints) {
      breakpoints.add(address, kind, { until, label })

      if (!enabled) {
        breakpoints.enable(address, kind, false)
      }
    }

    breakpoints.addEventListener("breakpoints:changed", () => this.#keepBreakpoints(breakpoints), {
      signal: this.signal
    })
  }

  onReboot() {
    write(this.#problem, "")
  }

  onFailed(event) {
    write(this.#problem, event.detail.message)
  }

  onSymbolsFailed(event) {
    this.#host.symbolsFile = null
    this.onFailed(event)
  }

  // Set before it is on the page, so that the machine is built once, with all of it.
  #debuggerFor(session, files) {
    const { attributes, discInterface } = session.machine,
      holder = document.createElement("div"),
      written = renderAttributes(attributes),
      panels = session.panels.map(renderPanel)

    holder.innerHTML = html`<colophon-debugger ${written}> ${panels.join("")} </colophon-debugger>`

    const host = holder.firstElementChild

    host.connectDeck()
    this.#putIn(host, discInterface, files)

    return host
  }

  #putIn(host, discInterface, files) {
    if (discInterface && !host.discInterfaceFitted) {
      host.fitDiscInterface()
    }

    for (const slot of this.#family.slots) {
      if (files[slot.slot]) {
        putIn(host, slot, files[slot.slot])
      }
    }
  }

  #holding() {
    const host = this.#host,
      files = filesHeld(host, this.#family),
      names = Object.entries(files).map(([slot, file]) => [slot, file.name]),
      held = Object.fromEntries(names),
      panels = host.panels.map(panel => panel.localName)

    return {
      name: this.#session.name,
      model: this.#model.model,
      discInterface: host.discInterfaceFitted,
      held,
      panels
    }
  }

  async #pickSnapshot() {
    const { accept } = this.#family.slots.find(({ slot }) => slot == "snapshot"),
      file = await pickFile(accept)

    this.#host.snapshotFile = file
  }

  #writeStarts() {
    const file = this.#host.snapshotFile

    write(this.#starts, file ? `from ${file.name}` : "from its firmware")
  }

  #offerMachine(button) {
    const host = this.#host,
      family = this.#family,
      { snapshotFile, crtcType, discInterfaceFitted } = host,
      items = [
        { label: "Reset", detail: "from its files", execute: () => host.askReboot() },
        { heading: "Starts from" },
        {
          label: "Its firmware",
          checked: !snapshotFile,
          execute: () => (host.snapshotFile = null)
        }
      ]

    if (snapshotFile) {
      items.push({ label: snapshotFile.name, checked: true, execute: () => {} })
    }

    items.push({ label: "A snapshot…", execute: () => this.#pickSnapshot() })

    if (family.crtcTypes.length > 0) {
      const types = family.crtcTypes.map(function (part, type) {
        return {
          label: `Type ${type}`,
          detail: part,
          checked: type == crtcType,
          execute() {
            if (type != crtcType) {
              host.setAttribute("crtc-type", type)
            }
          }
        }
      })

      items.push({ heading: "CRTC" }, ...types)
    }

    if (family.takesDiscInterface) {
      items.push(
        { heading: "Fitted" },
        {
          label: "Disc interface",
          detail: this.#model.builtInDiscInterface ? "in its case" : "beside it",
          checked: discInterfaceFitted,
          execute: () =>
            discInterfaceFitted ? host.takeOffDiscInterface() : host.fitDiscInterface()
        }
      )
    }

    items.push({
      note: "Each of these builds the machine again: what it did since it started is lost."
    })

    Actions.createBelow(button, items)
  }

  #offerPanels(button) {
    const onBench = this.#host.panels.map(panel => panel.localName),
      items = []

    let group = null

    for (const panel of this.#family.panels) {
      const count = onBench.filter(localName => localName == panel.localName).length

      if (panel.group != group) {
        group = panel.group
        items.push({ heading: group })
      }

      items.push({
        label: panel.name,
        detail: howManyOpen(count),
        execute: () => this.#addPanel(panel.localName)
      })
    }

    Actions.createBelow(button, items)
  }

  #addPanel(localName) {
    const panel = this.#family.panels.find(each => each.localName == localName),
      rendered = renderPanel({ localName, attributes: panel.attributes ?? {} })

    this.#host.insertAdjacentHTML("beforeend", rendered)
    this.#host.place()
    this.#host.lastElementChild.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  #keepBreakpoints(breakpoints) {
    const lasting = breakpoints.all().filter(entry => !entry.once)

    this.#session.breakpoints = lasting.map(function ({ address, until, kind, label, enabled }) {
      return { address, until, kind, label, enabled }
    })
    this.#save()
  }

  #observe(host) {
    const localNames = [host.localName, ...this.#family.panels.map(panel => panel.localName)],
      names = localNames.flatMap(
        localName => customElements.get(localName).observedAttributes ?? []
      ),
      observed = new Set([...names, ...FILE_ATTRIBUTES]),
      attributeFilter = Array.from(observed),
      changed = this.#hostChanged.bind(this)

    this.#attributesObserver = new MutationObserver(changed)
    this.#attributesObserver.observe(host, { attributes: true, attributeFilter, subtree: true })

    this.#childrenObserver = new MutationObserver(changed)
    this.#childrenObserver.observe(host, { childList: true })
  }

  #hostChanged(records) {
    const filesChanged = records.some(
      record => record.type == "childList" || FILE_ATTRIBUTES.includes(record.attributeName)
    )

    if (filesChanged) {
      const files = filesHeld(this.#host, this.#family)

      this.#writeStarts()
      sessions.saveFiles(this.#session.id, files)
    }

    this.#save()
  }

  #save() {
    const host = this.#host,
      attributes = attributesNamed(host, this.#family.keptAttributes),
      discInterface = host.discInterfaceFitted,
      panels = host.panels.map(readPanel)

    this.#session = { ...this.#session, machine: { attributes, discInterface }, panels }

    sessions.save(this.#session)
  }
}

SessionElement.define("colophon-session")
