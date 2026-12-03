import { FAMILIES, familyOf } from "../sessions"
import { escapeHtml, html, write } from "../lang"
import { Element } from "./element"

const DEFAULT_MODEL = "cpc6128"

const CONJUNCTION = new Intl.ListFormat("en", { type: "conjunction" })

function renderModel({ model, name }, chosen) {
  return html`<option value="${model}" ${model == chosen ? "selected" : ""}>${name}</option>`
}

function renderFamily({ name, models }, chosen) {
  const options = models.map(entry => renderModel(entry, chosen)).join("")

  return html`<optgroup label="${name}">${options}</optgroup>`
}

function renderCrtcType(part, type, chosen) {
  return html`<option value="${type}" ${type == chosen ? "selected" : ""}>${type} ${part}</option>`
}

function renderCrtcTypes(parts, chosen) {
  if (parts.length == 0) {
    return ""
  }

  const options = parts.map((part, type) => renderCrtcType(part, type, chosen)).join("")

  return html`<label
    title="Which CRTC the machine is built with, as the CRTC Compendium numbers them"
    >CRTC<select name="crtc-type">
      ${options}
    </select></label
  >`
}

function renderFitted() {
  return html`<div class="fitted">
    <span>Fitted</span>
    <label
      class="toggle"
      title="The disc controller and AMSDOS, with a drive on each of its two units"
    >
      <input type="checkbox" name="disc-interface" />Disc interface
    </label>
  </div>`
}

function renderFile({ slot, name, accept, unit }) {
  return html`<div class="file" ${unit == null ? "" : html`data-unit="${unit}"`}>
    <label>${name}<input type="file" name="${slot}" accept="${accept}" /></label>
    <button type="button" data-action="clear" data-slot="${slot}" title="Clear ${name}">
      <span aria-hidden="true">×</span>
    </button>
  </div>`
}

function renderSettings(family, { "crtc-type": crtcType }) {
  return html`<fieldset data-family="${family.family}">
    ${renderCrtcTypes(family.crtcTypes, crtcType)}
    ${family.takesDiscInterface ? renderFitted() : ""} ${family.slots.map(renderFile).join("")}
  </fieldset>`
}

function consequenceOf(slot, name, file) {
  switch (slot) {
    case "snapshot":
      return { rebuilt: file ? `from ${file.name}` : "without a snapshot" }

    case "symbols":
      return { sentence: file ? `${name}: names read from ${file.name}.` : `${name}: no names.` }

    case "drive-0":
    case "drive-1":
    case "deck":
      return { sentence: file ? `${name}: ${file.name} goes in.` : `${name}: emptied.` }

    default:
      return {}
  }
}

function putFile(input, file) {
  const transfer = new DataTransfer()

  transfer.items.add(file)
  input.files = transfer.files
}

class SessionFormElement extends Element {
  #changed = new Set()
  #consequences
  #dialog
  #files = {}
  #form
  #proposal = null
  #session = null

  static create(parent, session = null, files = {}, proposal = null) {
    const form = document.createElement("colophon-session-form")

    form.#session = session
    form.#files = files
    form.#proposal = proposal
    parent.append(form)
  }

  init() {
    const session = this.#session,
      editing = session != null,
      attributes = session?.machine.attributes ?? { machine: DEFAULT_MODEL },
      families = editing ? [familyOf(attributes.machine)] : FAMILIES,
      optgroups = families.map(family => renderFamily(family, attributes.machine)).join(""),
      fieldsets = families.map(family => renderSettings(family, attributes)).join("")

    this.innerHTML = html`
      <dialog aria-label="Session">
        <form method="dialog">
          <h2>${editing ? "Edit session" : "New session"}</h2>
          <div class="fields">
            <label
              >Name<input
                name="name"
                value="${editing ? escapeHtml(session.name) : ""}"
                maxlength="64"
                required
                autofocus
                pattern=".*[^ ].*"
            /></label>
            <label
              >Machine<select name="machine" ${editing ? "disabled" : ""}>
                ${optgroups}
              </select></label
            >
            ${fieldsets}
          </div>
          <p role="status"></p>
          <div class="actions">
            <button type="button" data-action="cancel">Cancel</button>
            <button>${editing ? "Save" : "Create"}</button>
          </div>
        </form>
      </dialog>
    `

    this.#dialog = this.querySelector("dialog")
    this.#form = this.querySelector("form")
    this.#consequences = this.querySelector('[role="status"]')

    const { signal } = this

    this.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("change", this.onChanged.bind(this), { signal })
    this.addEventListener("submit", this.onSubmit.bind(this), { signal })
    this.#dialog.addEventListener("close", () => this.remove(), { signal })

    if (editing) {
      this.#checkDiscInterface(session.machine.discInterface)
      this.#putFiles()
      this.#propose()
    } else {
      this.#checkBuiltIn()
    }

    this.#showSettings()
    this.#writeConsequences()
    this.#dialog.showModal()
  }

  onClick(event) {
    const button = event.target.closest("button")

    if (!button) {
      return
    }

    switch (button.dataset.action) {
      case "cancel":
        this.#dialog.close()
        break

      case "clear":
        this.#clear(button.dataset.slot)
        break

      default:
        break
    }
  }

  onChanged(event) {
    const control = event.target

    switch (control.name) {
      case "machine":
        this.#checkBuiltIn()
        this.#showSettings()
        break

      case "disc-interface":
        this.#showSettings()
        break

      case "snapshot":
      case "drive-0":
      case "drive-1":
      case "deck":
      case "symbols":
        this.#changed.add(control.name)
        break

      default:
        break
    }

    this.#writeConsequences()
  }

  onSubmit() {
    const fields = this.#form.elements,
      settings = this.#settings().elements,
      model = fields.machine.value,
      discInterface = this.#discInterfaceChecked(),
      attributes = {},
      files = {}

    if (settings["crtc-type"]) {
      attributes["crtc-type"] = settings["crtc-type"].value
    }

    for (const { slot, unit } of this.#family().slots) {
      const driveTakenOff = unit != null && !discInterface

      if (driveTakenOff) {
        if (this.#files[slot]) {
          files[slot] = null
        }
      } else if (this.#changed.has(slot)) {
        files[slot] = settings[slot].files[0] ?? null
      }
    }

    const submission = { name: fields.name.value.trim(), model, attributes, discInterface, files },
      submitted = new CustomEvent("session:submitted", { bubbles: true, detail: submission })

    this.dispatchEvent(submitted)
  }

  #family() {
    const model = this.#form.elements.machine.value

    return familyOf(model)
  }

  #settings() {
    const family = this.#family()

    return this.querySelector(`fieldset[data-family="${family.family}"]`)
  }

  #clear(slot) {
    this.#settings().elements[slot].value = ""
    this.#changed.add(slot)
    this.#writeConsequences()
  }

  #discInterfaceChecked() {
    return this.#family().takesDiscInterface && this.#settings().elements["disc-interface"].checked
  }

  #checkDiscInterface(checked) {
    if (this.#family().takesDiscInterface) {
      this.#settings().elements["disc-interface"].checked = checked
    }
  }

  #checkBuiltIn() {
    const model = this.#form.elements.machine.value,
      { builtInDiscInterface } = this.#family().models.find(each => each.model == model)

    this.#checkDiscInterface(builtInDiscInterface)
  }

  #showSettings() {
    const shown = this.#settings(),
      fitted = this.#discInterfaceChecked()

    for (const fieldset of this.querySelectorAll("fieldset")) {
      fieldset.hidden = fieldset != shown
    }

    for (const row of shown.querySelectorAll("[data-unit]")) {
      row.hidden = !fitted
    }
  }

  #putFiles() {
    const settings = this.#settings().elements

    for (const { slot } of this.#family().slots) {
      const file = this.#files[slot]

      if (file) {
        putFile(settings[slot], file)
      }
    }
  }

  #propose() {
    const proposal = this.#proposal

    if (proposal == null) {
      return
    }

    const settings = this.#settings().elements

    this.#checkDiscInterface(proposal.discInterface)

    for (const [slot, file] of Object.entries(proposal.files)) {
      putFile(settings[slot], file)
      this.#changed.add(slot)
    }
  }

  #writeConsequences() {
    if (this.#session == null) {
      return
    }

    const { attributes, discInterface } = this.#session.machine,
      settings = this.#settings().elements,
      crtcField = settings["crtc-type"],
      fitted = this.#discInterfaceChecked(),
      rebuilt = [],
      sentences = []

    if (crtcField && crtcField.value != attributes["crtc-type"]) {
      rebuilt.push(`with a type ${crtcField.value} CRTC`)
    }

    if (fitted != discInterface) {
      rebuilt.push(fitted ? "with a disc interface" : "without its disc interface and drives")
    }

    for (const { slot, name, unit } of this.#family().slots) {
      const [file] = settings[slot].files,
        touched = this.#changed.has(slot) && (file != null || this.#files[slot] != null)

      if (!touched || (unit != null && !fitted)) {
        continue
      }

      const consequence = consequenceOf(slot, name, file)

      if (consequence.rebuilt) {
        rebuilt.push(consequence.rebuilt)
      }

      if (consequence.sentence) {
        sentences.push(consequence.sentence)
      }
    }

    if (rebuilt.length > 0) {
      const how = CONJUNCTION.format(rebuilt)

      sentences.unshift(`The machine is built again ${how}.`)
    }

    write(this.#consequences, sentences.join(" "))
  }
}

SessionFormElement.define("colophon-session-form")

export { SessionFormElement as SessionForm }
