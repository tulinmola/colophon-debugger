import { escapeHtml, html, write } from "../lang"
import { familyOf, sessions, sortIntoSlots } from "../sessions"
import { Actions } from "./actions"
import { Element } from "./element"
import { SessionForm } from "./session_form"

const DECK = ":scope > colophon-deck",
  DISC_INTERFACE = ":scope > colophon-disc-interface"

function renderAttributes(attributes) {
  return Object.entries(attributes)
    .map(([name, value]) => html`${name}="${escapeHtml(value)}"`)
    .join(" ")
}

function renderElement({ localName, attributes = {} }) {
  return html`<${localName} ${renderAttributes(attributes)}></${localName}>`
}

function renderPanel({ localName, attributes, left, top }) {
  const placed = left || top ? { style: `left: ${left}; top: ${top}` } : {}

  return renderElement({ localName, attributes: { ...attributes, ...placed } })
}

function writeAttribute(element, name, value) {
  if (element.getAttribute(name) == value) {
    return
  }

  if (value) {
    element.setAttribute(name, value)
  } else {
    element.removeAttribute(name)
  }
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

class SessionElement extends Element {
  #attributesObserver = null
  #family
  #fileNames
  #files = {}
  #host
  #model
  #problem
  #session
  #title
  #urls = new Map()

  async init() {
    const { signal } = this,
      asked = this.getAttribute("session"),
      id = Number(asked),
      session = await sessions.find(id),
      files = await sessions.filesOf(id)

    if (signal.aborted) {
      return
    }

    const { attributes, discInterface } = session.machine,
      family = familyOf(attributes.machine),
      model = family.models.find(each => each.model == attributes.machine)

    this.#session = session
    this.#family = family
    this.#model = model
    this.#files = files

    for (const [slot, file] of Object.entries(files)) {
      const url = URL.createObjectURL(file)

      this.#urls.set(slot, url)
    }

    const snapshot = this.#urlAttribute("snapshot", "snapshot"),
      symbols = this.#urlAttribute("symbols", "symbols"),
      deck = this.#renderDevice("colophon-deck", "deck"),
      drives = discInterface ? this.#renderDiscInterface() : ""

    this.innerHTML = html`
      <header>
        <a href="${location.pathname}">Sessions</a>
        <h1>${escapeHtml(session.name)}</h1>
        <button type="button" data-action="edit" title="Edit session">
          <span aria-hidden="true">✎</span>
        </button>
        <span>${model.name}</span>
        <span class="files"></span>
        <p role="status"></p>
        <button type="button" data-action="add" aria-haspopup="menu">Add panel</button>
      </header>
      <div class="bench">
        <colophon-debugger ${renderAttributes({ ...attributes, ...snapshot, ...symbols })}>
          ${deck} ${drives} ${session.panels.map(renderPanel).join("")}
        </colophon-debugger>
      </div>
    `

    const header = this.querySelector(":scope > header"),
      host = this.querySelector(":scope > .bench > colophon-debugger")

    this.#host = host
    this.#title = header.querySelector("h1")
    this.#fileNames = header.querySelector(".files")
    this.#problem = header.querySelector('[role="status"]')

    document.title = session.name
    this.#writeFileNames()

    header.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("dragover", this.onDragOver.bind(this), { signal })
    this.addEventListener("drop", this.onDrop.bind(this), { signal })
    this.addEventListener("session:submitted", this.onSubmitted.bind(this), { signal })
    this.addEventListener("arrangement:changed", () => this.#save(), { signal })
    host.addEventListener("machine:ready", this.onReady.bind(this), { signal })
    host.addEventListener("machine:failed", this.onFailed.bind(this), { signal })
    host.addEventListener("medium:failed", this.onFailed.bind(this), { signal })
    host.addEventListener("symbols:failed", this.onFailed.bind(this), { signal })

    this.#observeAttributes(host)
  }

  dispose() {
    this.#attributesObserver?.disconnect()

    for (const url of this.#urls.values()) {
      URL.revokeObjectURL(url)
    }
    this.#urls.clear()
  }

  onClick(event) {
    const button = event.target.closest("button")

    if (!button) {
      return
    }

    switch (button.dataset.action) {
      case "edit":
        SessionForm.create(this, this.#session, this.#files)
        break

      case "add":
        this.#offerPanels(button)
        break

      default:
        break
    }
  }

  onDragOver(event) {
    const { dataTransfer, target } = event

    if (!dataTransfer.types.includes("Files") || target.type == "file") {
      return
    }

    event.preventDefault()
    dataTransfer.dropEffect = target.closest("colophon-session-form") ? "none" : "copy"
  }

  onDrop(event) {
    const dropped = Array.from(event.dataTransfer.files)

    if (dropped.length == 0 || event.target.closest("colophon-session-form")) {
      return
    }

    event.preventDefault()

    const fitted = this.#host.querySelector(DISC_INTERFACE) != null,
      { files, discInterface, refused } = sortIntoSlots(
        dropped,
        this.#family.slots,
        this.#files,
        fitted
      ),
      names = refused.map(file => file.name).join(", ")

    if (refused.length > 0) {
      write(this.#problem, `Nothing in a ${this.#model.name} takes ${names}`)
    }

    if (Object.keys(files).length > 0) {
      SessionForm.create(this, this.#session, this.#files, { files, discInterface })
    }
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

  onFailed(event) {
    write(this.#problem, event.detail.message)
  }

  onSubmitted(event) {
    const { name, attributes, discInterface, files } = event.detail

    this.#session.name = name
    write(this.#title, name)
    write(this.#problem, "")
    document.title = name

    for (const [attribute, value] of Object.entries(attributes)) {
      writeAttribute(this.#host, attribute, value)
    }

    for (const [slot, file] of Object.entries(files)) {
      this.#keepFile(slot, file)
    }

    this.#fitDiscInterface(discInterface)

    for (const slot of Object.keys(files)) {
      this.#giveFile(slot)
    }

    this.#writeFileNames()
    sessions.saveFiles(this.#session.id, this.#files)
    this.#save()
  }

  #fileUrl(slot) {
    const url = this.#urls.get(slot),
      name = encodeURIComponent(this.#files[slot].name)

    return `${url}#${name}`
  }

  #urlAttribute(slot, attribute) {
    return this.#files[slot] ? { [attribute]: this.#fileUrl(slot) } : {}
  }

  #renderDevice(localName, slot, attributes = {}) {
    const src = this.#urlAttribute(slot, "src")

    return renderElement({ localName, attributes: { ...attributes, ...src } })
  }

  #renderDiscInterface() {
    const drives = this.#family.slots.filter(({ unit }) => unit != null),
      rendered = drives.map(({ slot, unit }) =>
        this.#renderDevice("colophon-disc-drive", slot, { unit })
      )

    return html`<colophon-disc-interface>${rendered.join("")}</colophon-disc-interface>`
  }

  #keepFile(slot, file) {
    const standing = this.#urls.get(slot)

    if (standing) {
      URL.revokeObjectURL(standing)
      this.#urls.delete(slot)
      delete this.#files[slot]
    }

    if (file) {
      const url = URL.createObjectURL(file)

      this.#urls.set(slot, url)
      this.#files[slot] = file
    }
  }

  #fitDiscInterface(fitted) {
    const host = this.#host,
      standing = host.querySelector(DISC_INTERFACE)

    if (fitted && standing == null) {
      const deck = host.querySelector(DECK),
        rendered = this.#renderDiscInterface()

      deck.insertAdjacentHTML("afterend", rendered)
    } else if (!fitted) {
      standing?.remove()
    }
  }

  #giveFile(slot) {
    const host = this.#host,
      url = this.#files[slot] ? this.#fileUrl(slot) : null

    switch (slot) {
      case "snapshot":
      case "symbols":
        writeAttribute(host, slot, url)
        break

      case "deck": {
        const deck = host.querySelector(DECK)

        writeAttribute(deck, "src", url)
        break
      }

      case "drive-0":
      case "drive-1": {
        const { unit } = this.#family.slots.find(each => each.slot == slot),
          drive = host.querySelector(`${DISC_INTERFACE} > colophon-disc-drive[unit="${unit}"]`),
          takenOff = drive == null

        if (!takenOff) {
          writeAttribute(drive, "src", url)
        }
        break
      }

      default:
        break
    }
  }

  #writeFileNames() {
    const names = Object.values(this.#files).map(file => file.name)

    write(this.#fileNames, names.join(" · "))
  }

  #offerPanels(button) {
    const box = button.getBoundingClientRect(),
      below = { clientX: box.left, clientY: box.bottom },
      items = this.#family.panels.map(panel => ({
        label: panel.name,
        execute: () => this.#addPanel(panel)
      }))

    Actions.create(below, items)
  }

  #addPanel(panel) {
    const rendered = renderElement(panel)

    this.#host.insertAdjacentHTML("beforeend", rendered)
    this.#host.place()
    this.#save()
    this.#host.lastElementChild.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  #keepBreakpoints(breakpoints) {
    const lasting = breakpoints.all().filter(entry => !entry.once)

    this.#session.breakpoints = lasting.map(function ({ address, until, kind, label, enabled }) {
      return { address, until, kind, label, enabled }
    })
    this.#save()
  }

  #observeAttributes(host) {
    const localNames = [host.localName, ...this.#family.panels.map(panel => panel.localName)],
      names = localNames.flatMap(
        localName => customElements.get(localName).observedAttributes ?? []
      ),
      unique = new Set(names),
      attributeFilter = Array.from(unique)

    this.#attributesObserver = new MutationObserver(() => this.#save())
    this.#attributesObserver.observe(host, { attributes: true, attributeFilter, subtree: true })
  }

  #save() {
    const host = this.#host,
      attributes = attributesNamed(host, this.#family.keptAttributes),
      discInterface = host.querySelector(DISC_INTERFACE) != null,
      panels = host.panels.map(readPanel)

    this.#session = { ...this.#session, machine: { attributes, discInterface }, panels }

    sessions.save(this.#session)
  }
}

SessionElement.define("colophon-session")
