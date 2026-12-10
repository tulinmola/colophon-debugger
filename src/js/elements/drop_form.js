import { MODELS, modelFor, modelOf, newSession, planDrop, planPage, readDropped } from "../sessions"
import { escapeHtml, html, write } from "../lang"
import { Element } from "./element"

const CONJUNCTION = new Intl.ListFormat("en", { type: "conjunction" })

const NAME_FIELD = html`
  <label class="name">Name<input name="name" maxlength="64" autocomplete="off" /></label>
`

function formOn(element) {
  return element.querySelector("colophon-drop-form") != null
}

function onDragOver(event) {
  const { dataTransfer, currentTarget } = event

  if (!dataTransfer.types.includes("Files")) {
    return
  }

  event.preventDefault()
  dataTransfer.dropEffect = formOn(currentTarget) ? "none" : "copy"
}

function sessionNameFrom(fileName) {
  const dot = fileName.lastIndexOf("."),
    stem = dot > 0 ? fileName.slice(0, dot) : fileName

  return stem.charAt(0).toUpperCase() + stem.slice(1)
}

function forAnotherMachine(plan) {
  return plan.entries.filter(function ({ slot, families }) {
    return !slot && families.length > 0 && !families.includes(plan.family)
  })
}

function reasonOf({ name, families: [family], toldBy }) {
  switch (toldBy) {
    case "name":
      return `Of these machines, only the ${family.name} takes ${name}.`

    case "opening":
      return family.snapshotSignature
        ? `${name} begins “${family.snapshotSignature}”, as the ${family.name}’s snapshots do.`
        : `${name} does not begin as another machine’s snapshots do, so it is the ${family.name}’s.`

    default:
      return ""
  }
}

function slotLabelOf({ slot, letter }) {
  switch (slot) {
    case "snapshot":
      return "Start from it"

    case "drive-0":
    case "drive-1":
      return `Drive ${letter}`

    case "deck":
      return "Into the deck"

    case "symbols":
      return "Read its names"

    default:
      return ""
  }
}

function goingIn({ name, slot, slots }, held) {
  const before = held[slot]

  switch (slot) {
    case "snapshot":
      return ""

    case "drive-0":
    case "drive-1": {
      const { letter } = slots.find(each => each.slot == slot)

      return before
        ? `${name} replaces ${before} in drive ${letter}.`
        : `${name} goes into drive ${letter}.`
    }

    case "deck":
      return before ? `${name} replaces ${before} in the deck.` : `${name} goes into the deck.`

    case "symbols":
      return `The names are read from ${name}.`

    default:
      return ""
  }
}

function joiningOf(plan) {
  if (plan.panels.length == 0) {
    return ""
  }

  const names = plan.panels.map(
      localName => plan.family.panels.find(panel => panel.localName == localName).name
    ),
    listed = CONJUNCTION.format(names)

  return names.length > 1
    ? `The ${listed} panels join the bench.`
    : `The ${listed} panel joins the bench.`
}

function renderModel({ model, name }) {
  return html`<label><input type="radio" name="model" value="${model}" />${name}</label>`
}

function renderSlot(offered) {
  return html`<option value="${offered.slot}">${slotLabelOf(offered)}</option>`
}

function renderEntry({ name, from, slots = [] }, index) {
  const chooser = slots.length
      ? html`<select name="slot" data-entry="${index}" aria-label="Where ${escapeHtml(name)} goes">
          ${slots.map(renderSlot).join("")}
          <option value="">Leave it out</option>
        </select>`
      : "",
    badge = slots.length ? slots[0].badge : "File",
    source = from ? html`from ${escapeHtml(from)}` : ""

  return html`<li>
    <span class="badge">${badge}</span>
    <span class="file"
      >${escapeHtml(name)}<small><span>${source}</span> <span class="note"></span></small
    ></span>
    ${chooser}
  </li>`
}

class DropFormElement extends Element {
  #choices = new Map()
  #dialog
  #dropped = []
  #holding
  #list
  #model
  #name
  #newSessionButton
  #plan
  #primary
  #reason
  #status

  static create(parent, dropped, holding) {
    const form = document.createElement("colophon-drop-form")

    form.#dropped = dropped
    form.#holding = holding
    parent.append(form)
  }

  // Files dropped while a dialog stands are not taken, so that what it says
  // stays true.
  static askOnDrop(element, holdingOf) {
    const { signal } = element

    element.addEventListener("dragover", onDragOver, { signal })
    element.addEventListener("drop", event => this.#ask(element, holdingOf, event), { signal })
  }

  static async #ask(element, holdingOf, event) {
    const files = Array.from(event.dataTransfer.files)

    if (files.length == 0) {
      return
    }

    event.preventDefault()

    if (formOn(element)) {
      return
    }

    const dropped = await readDropped(files)

    if (element.standing && !formOn(element)) {
      const opensPage = dropped.some(entry => entry.page),
        holding = opensPage ? null : holdingOf?.()

      this.create(element, dropped, holding)
    }
  }

  get #entries() {
    return this.#plan?.entries ?? this.#dropped
  }

  get #droppedPage() {
    return this.#dropped.find(entry => entry.page)
  }

  get #choosingMachine() {
    return !this.#holding && !this.#droppedPage
  }

  init() {
    const { model, decidedBy, title, fields } = this.#beginning()

    this.innerHTML = html`
      <dialog aria-label="${title}">
        <form method="dialog">
          <h2>${title}</h2>
          ${fields}
          <ul></ul>
          <p class="outcome" role="status"></p>
          <div class="actions">
            <button type="button" data-action="cancel">Cancel</button>
            <button type="button" data-action="new-session" hidden></button>
            <button class="primary"></button>
          </div>
        </form>
      </dialog>
    `

    this.#dialog = this.querySelector("dialog")
    this.#list = this.querySelector("ul")
    this.#name = this.querySelector('input[name="name"]')
    this.#status = this.querySelector(".outcome")
    this.#primary = this.querySelector(".primary")
    this.#reason = this.querySelector(".reason")
    this.#newSessionButton = this.querySelector('[data-action="new-session"]')

    if (this.#choosingMachine) {
      const reason = decidedBy ? reasonOf(decidedBy) : "Choose the machine these are for."

      write(this.#reason, reason)
    }

    const { signal } = this

    this.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("change", this.onChanged.bind(this), { signal })
    this.addEventListener("input", this.onInput.bind(this), { signal })
    this.addEventListener("submit", this.onSubmit.bind(this), { signal })
    this.#dialog.addEventListener("close", () => this.remove(), { signal })

    this.#chooseModel(model)
    this.#dialog.showModal()
    this.querySelector('input[name="model"]:checked')?.focus()
  }

  onClick(event) {
    const button = event.target.closest("button")

    switch (button?.dataset.action) {
      case "cancel":
        this.#dialog.close()
        break

      case "new-session":
        this.#makeNewSessionInstead()
        break

      default:
        break
    }
  }

  onChanged(event) {
    const control = event.target

    switch (control.name) {
      case "model":
        write(this.#reason, "")
        this.#chooseModel(control.value)
        break

      case "slot": {
        const index = Number(control.dataset.entry)

        this.#place(index, control.value)
        break
      }

      default:
        break
    }
  }

  onInput(event) {
    if (event.target == this.#name) {
      this.#writeStatus()
    }
  }

  onSubmit() {
    const plan = this.#plan,
      creating = !this.#holding,
      placed = plan.entries.filter(entry => entry.slot),
      held = placed.map(({ slot, file }) => [slot, file]),
      files = Object.fromEntries(held),
      detail = creating
        ? { creating, session: this.#sessionToCreate(), files }
        : { creating, discInterface: plan.discInterface, panels: plan.panels, files },
      confirmed = new CustomEvent("drop:confirmed", { bubbles: true, detail })

    this.dispatchEvent(confirmed)
  }

  #beginning() {
    const droppedPage = this.#droppedPage,
      holding = this.#holding

    if (droppedPage) {
      const { machine } = droppedPage.page.session.machine.attributes,
        title = html`A new session from ${escapeHtml(droppedPage.name)}`

      return { model: machine, title, fields: NAME_FIELD }
    }

    if (holding) {
      return { model: holding.model, title: html`Into ${escapeHtml(holding.name)}`, fields: "" }
    }

    const { model, decidedBy } = modelFor(this.#dropped)

    return {
      model,
      decidedBy,
      title: "A new session from what you dropped",
      fields: html`<fieldset class="machines">
          <legend>Machine</legend>
          ${MODELS.map(renderModel).join("")}
        </fieldset>
        <p class="reason"></p>
        ${NAME_FIELD}`
    }
  }

  #chooseModel(model) {
    this.#model = model
    this.#choices.clear()
    this.#plan = model ? this.#planned() : null

    if (this.#choosingMachine && model) {
      this.querySelector(`input[name="model"][value="${model}"]`).checked = true
    }

    this.#list.innerHTML = this.#entries.map(renderEntry).join("")
    this.#writePlan()
  }

  // Deleted first, so that the map orders it as the latest choice, which the
  // plan keeps over an earlier one of the same slot.
  #place(index, slot) {
    this.#choices.delete(index)
    this.#choices.set(index, slot)
    this.#plan = this.#planned()
    this.#writePlan()
  }

  #planned() {
    const droppedPage = this.#droppedPage

    if (droppedPage) {
      return planPage(droppedPage.page, this.#choices)
    }

    return planDrop(this.#dropped, {
      model: this.#model,
      holding: this.#holding,
      choices: this.#choices
    })
  }

  #makeNewSessionInstead() {
    this.#dropped = forAnotherMachine(this.#plan)
    this.#holding = null
    this.#choices.clear()
    this.rebuild()
  }

  #sessionName() {
    return this.#name.value.trim() || this.#suggestedName()
  }

  #sessionToCreate() {
    const droppedPage = this.#droppedPage,
      name = this.#sessionName()

    if (droppedPage) {
      return { ...droppedPage.page.session, name }
    }

    const plan = this.#plan

    return newSession({
      name,
      model: plan.model,
      discInterface: plan.discInterface,
      panels: plan.panels
    })
  }

  #suggestedName() {
    const droppedPage = this.#droppedPage

    if (droppedPage) {
      return droppedPage.page.session.name || sessionNameFrom(droppedPage.name)
    }

    const zipped = this.#dropped.find(entry => entry.from),
      placed = this.#plan.entries.find(entry => entry.slot)

    if (zipped) {
      return sessionNameFrom(zipped.from)
    }

    return placed ? sessionNameFrom(placed.name) : modelOf(this.#model).name
  }

  #writePlan() {
    const entries = this.#entries,
      rows = Array.from(this.#list.children)

    for (const [index, row] of rows.entries()) {
      const entry = entries[index],
        select = row.querySelector("select"),
        note = row.querySelector(".note"),
        noted = this.#noteOn(entry)

      row.classList.toggle("left-out", !entry.slot)
      write(note, noted)

      if (select) {
        select.value = entry.slot ?? ""
      }
    }

    if (!this.#holding && this.#plan) {
      this.#name.placeholder = this.#suggestedName()
    }

    this.#writeStatus()
  }

  #noteOn(entry) {
    if (entry.refusal) {
      return entry.refusal
    }

    if (!this.#model) {
      return "It waits for the machine to be chosen."
    }

    if (entry.slots.length > 0) {
      return ""
    }

    const { name } = modelOf(this.#model)

    return entry.families.length > 0
      ? `It is not for a ${name}.`
      : "Nothing in these machines reads it."
  }

  #writeStatus() {
    const plan = this.#plan,
      outcome = plan ? this.#outcomeOf(plan) : null,
      others = this.#holding && outcome?.nothingGoesIn ? forAnotherMachine(plan) : [],
      { model: otherModel } = modelFor(others)

    this.#status.classList.toggle("rebuilt", outcome?.rebuilt ?? false)
    write(this.#status, outcome?.text ?? "")
    write(this.#primary, outcome?.label ?? "Create session")
    this.#primary.disabled = !outcome || outcome.nothingGoesIn
    this.#newSessionButton.hidden = !otherModel

    if (otherModel) {
      const { name } = modelOf(otherModel)

      write(this.#newSessionButton, `A new ${name} session instead`)
    }
  }

  #outcomeOf(plan) {
    const holding = this.#holding,
      { name } = modelOf(plan.model),
      held = holding?.held ?? {},
      placed = plan.entries.filter(entry => entry.slot),
      snapshot = placed.find(entry => entry.slot == "snapshot"),
      going = placed.map(entry => goingIn(entry, held)),
      after = [...going, joiningOf(plan)].filter(Boolean)

    if (!holding) {
      const starts = snapshot ? snapshot.name : "its firmware",
        fitted = plan.fitting ? ", with a disc interface fitted" : "",
        sessionName = this.#sessionName(),
        opening = `Creates a ${name} session named “${sessionName}”, which starts from ${starts}${fitted}.`

      return {
        text: [opening, ...after].join(" "),
        label: "Create session",
        rebuilt: false,
        nothingGoesIn: false
      }
    }

    if (placed.length == 0) {
      return {
        text: "Nothing here goes into this machine.",
        label: "Put it in",
        rebuilt: false,
        nothingGoesIn: true
      }
    }

    const rebuiltBy = [
        snapshot ? `from ${snapshot.name}` : "",
        plan.fitting ? "with a disc interface fitted" : ""
      ].filter(Boolean),
      rebuilt = rebuiltBy.length > 0,
      listed = CONJUNCTION.format(rebuiltBy),
      opening = rebuilt
        ? `The machine is built again ${listed}: what it did since it started is lost, its record with it.`
        : "The machine runs on.",
      label = rebuilt ? "Build it again" : placed.length == 1 ? "Put it in" : "Put them in"

    return { text: [opening, ...after].join(" "), label, rebuilt, nothingGoesIn: false }
  }
}

DropFormElement.define("colophon-drop-form")

export { DropFormElement as DropForm }
