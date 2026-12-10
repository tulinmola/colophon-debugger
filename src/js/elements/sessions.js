import { MODELS, RELEASE, familyOf, modelOf, newSession, pageOf, sessions } from "../sessions"
import { download, escapeHtml, html, write } from "../lang"
import { Actions } from "./actions"
import { DropForm } from "./drop_form"
import { Element } from "./element"

const UNDOABLE_FOR = 8000

const DAY = 24 * 60 * 60 * 1000

const TIME = new Intl.DateTimeFormat("en", { timeStyle: "short" }),
  THIS_YEAR = new Intl.DateTimeFormat("en", { day: "numeric", month: "short" }),
  ANOTHER_YEAR = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" })

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function openedOn(time) {
  const opened = new Date(time),
    today = new Date(),
    days = Math.round((startOfDay(today) - startOfDay(opened)) / DAY)

  if (days == 0) {
    return `Today, ${TIME.format(opened)}`
  }

  if (days == 1) {
    return "Yesterday"
  }

  return opened.getFullYear() == today.getFullYear()
    ? THIS_YEAR.format(opened)
    : ANOTHER_YEAR.format(opened)
}

function renderModel({ model, name, ramSize, builtInDiscInterface }) {
  const memory = `${ramSize / 1024}K`,
    description = builtInDiscInterface ? `${memory} · disc drive` : memory

  return html`<li>
    <button type="button" data-action="create" data-model="${model}">
      <span>${name}</span><span>${description}</span>
    </button>
  </li>`
}

function renderSession({ id, name, machine, openedAt }, files) {
  const model = machine.attributes.machine,
    { slots } = familyOf(model),
    filled = slots.filter(({ slot }) => files[slot]),
    held = filled.map(({ slot }) => escapeHtml(files[slot].name)),
    contents = held.length ? held.join(" · ") : "its firmware",
    { name: modelName } = modelOf(model)

  return html`<tr data-session="${id}">
    <td><a href="?session=${id}">${escapeHtml(name)}</a></td>
    <td class="machine">${modelName}</td>
    <td class="held">${contents}</td>
    <td class="opened">${openedOn(openedAt)}</td>
    <td>
      <button
        type="button"
        data-action="more"
        aria-haspopup="menu"
        title="More for ${escapeHtml(name)}"
      >
        <span aria-hidden="true">⋮</span>
      </button>
    </td>
  </tr>`
}

class SessionsElement extends Element {
  #empty
  #kept = []
  #removed
  #rows
  #table
  #toast
  #toastText
  #undoTimer = 0

  async init() {
    const { signal } = this,
      asked = new URLSearchParams(location.search).get("session"),
      id = Number(asked),
      session = id ? await sessions.find(id) : null

    if (signal.aborted) {
      return
    }

    if (session) {
      this.innerHTML = html`<colophon-session session="${session.id}"></colophon-session>`
      return
    }

    this.innerHTML = html`
      <main>
        <h1>Sessions</h1>
        <p>
          A session is a machine, the files it starts from and the panels set around it, kept in
          this browser and nowhere else.
        </p>
        <h2>A new one</h2>
        <ul class="machines">
          ${MODELS.map(renderModel).join("")}
        </ul>
        <p class="hint">
          Or drop a snapshot, a disc, a tape, a .zip or a session’s page anywhere on this page.
        </p>
        <table hidden>
          <thead>
            <tr>
              <th>Name</th>
              <th>Machine</th>
              <th>In it</th>
              <th>Opened</th>
              <th aria-label="Actions"></th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
        <p class="empty" hidden>No sessions in this browser yet.</p>
        <footer><a href="${RELEASE.notes}">Colophon Debugger ${RELEASE.version}</a></footer>
      </main>
      <p class="toast" role="status" hidden>
        <span></span><button type="button" data-action="undo">Undo</button>
      </p>
    `

    this.#table = this.querySelector("table")
    this.#rows = this.querySelector("tbody")
    this.#empty = this.querySelector(".empty")
    this.#toast = this.querySelector(".toast")
    this.#toastText = this.#toast.querySelector("span")

    this.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("drop:confirmed", this.onDropConfirmed.bind(this), { signal })
    this.addEventListener("keydown", this.onKeyDown.bind(this), { signal })
    this.addEventListener("focusout", this.onFocusOut.bind(this), { signal })
    DropForm.askOnDrop(this)

    await this.#list()
  }

  dispose() {
    clearTimeout(this.#undoTimer)
  }

  onClick(event) {
    const button = event.target.closest("button")

    switch (button?.dataset.action) {
      case "create":
        this.#create(button.dataset.model)
        break

      case "more":
        this.#offerSession(button)
        break

      case "undo":
        this.#restore()
        break

      default:
        break
    }
  }

  async onDropConfirmed(event) {
    const { session, files } = event.detail,
      id = await sessions.add(session, files)

    location.assign(`?session=${id}`)
  }

  onKeyDown(event) {
    const input = event.target

    if (!input.matches("input.rename")) {
      return
    }

    switch (event.key) {
      case "Enter":
        input.blur()
        break

      case "Escape":
        input.value = input.defaultValue
        input.blur()
        break

      default:
        break
    }
  }

  onFocusOut(event) {
    if (event.target.matches("input.rename")) {
      this.#rename(event.target)
    }
  }

  async #list() {
    const kept = await sessions.all(),
      reading = kept.map(session => sessions.filesOf(session.id)),
      files = await Promise.all(reading)

    if (!this.standing) {
      return
    }

    const rows = kept.map((session, index) => renderSession(session, files[index]))

    this.#kept = kept
    this.#rows.innerHTML = rows.join("")
    this.#table.hidden = kept.length == 0
    this.#empty.hidden = kept.length > 0
  }

  async #create(model) {
    const { name, builtInDiscInterface } = modelOf(model),
      session = newSession({ name, model, discInterface: builtInDiscInterface, panels: [] }),
      id = await sessions.add(session, {})

    location.assign(`?session=${id}`)
  }

  #offerSession(button) {
    const id = Number(button.closest("tr").dataset.session)

    Actions.createBelow(button, [
      { label: "Rename", execute: () => this.#startRenaming(id) },
      { label: "Duplicate", execute: () => this.#duplicate(id) },
      { label: "Export as a page", execute: () => this.#export(id) },
      { label: "Delete", execute: () => this.#remove(id) }
    ])
  }

  #startRenaming(id) {
    const link = this.querySelector(`tr[data-session="${id}"] a`),
      input = document.createElement("input")

    input.className = "rename"
    input.value = link.textContent
    input.defaultValue = link.textContent
    input.maxLength = 64
    input.required = true
    input.pattern = ".*[^ ].*"
    input.ariaLabel = "Name"
    link.replaceWith(input)
    input.select()
  }

  async #rename(input) {
    const id = Number(input.closest("tr").dataset.session),
      session = this.#kept.find(each => each.id == id),
      name = input.value.trim()

    if (input.checkValidity() && name != session.name) {
      session.name = name
      await sessions.save(session)
    }

    await this.#list()
  }

  async #duplicate(id) {
    await sessions.duplicate(id)
    await this.#list()
  }

  async #export(id) {
    const session = await sessions.find(id),
      files = await sessions.filesOf(id),
      page = await pageOf(session, files)

    download(page, page.name)
  }

  async #remove(id) {
    const session = this.#kept.find(each => each.id == id),
      files = await sessions.filesOf(id)

    await sessions.remove(id)
    await this.#list()

    write(this.#toastText, `Deleted “${session.name}”.`)
    this.#toast.hidden = false
    this.#removed = { session, files }

    clearTimeout(this.#undoTimer)
    this.#undoTimer = setTimeout(() => this.#forgetRemoved(), UNDOABLE_FOR)
  }

  async #restore() {
    const { session, files } = this.#removed

    clearTimeout(this.#undoTimer)
    this.#forgetRemoved()
    await sessions.put(session, files)
    await this.#list()
  }

  #forgetRemoved() {
    this.#toast.hidden = true
    this.#removed = null
  }
}

SessionsElement.define("colophon-sessions")
