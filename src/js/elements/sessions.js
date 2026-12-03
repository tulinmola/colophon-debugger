import { escapeHtml, html } from "../lang"
import { familyOf, sessions } from "../sessions"
import { Element } from "./element"
import { SessionForm } from "./session_form"

function renderItem({ id, name, machine }, files) {
  const names = Object.values(files).map(file => escapeHtml(file.name)),
    family = familyOf(machine.attributes.machine),
    model = family.models.find(each => each.model == machine.attributes.machine)

  return html`<li>
    <a href="?session=${id}">${escapeHtml(name)}</a>
    <span>${model.name}</span>
    <span>${names.join(" · ")}</span>
    <button type="button" data-action="delete" data-session="${id}" title="Delete session">
      <span aria-hidden="true">×</span>
    </button>
  </li>`
}

class SessionsElement extends Element {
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
    } else {
      await this.#list(signal)
    }
  }

  async #list(signal) {
    const kept = await sessions.all(),
      reading = kept.map(session => sessions.filesOf(session.id)),
      files = await Promise.all(reading)

    if (signal.aborted) {
      return
    }

    const items = kept.map((session, index) => renderItem(session, files[index]))

    this.innerHTML = html`
      <main>
        <header>
          <h1>Sessions</h1>
          <button type="button" data-action="create">New session</button>
        </header>
        <p>
          A session is a machine, the files it starts from and the panels set around it, kept in
          this browser and nowhere else.
        </p>
        <ul>
          ${items.join("")}
        </ul>
      </main>
    `

    this.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("session:submitted", this.onSubmitted.bind(this), { signal })
  }

  onClick(event) {
    const button = event.target.closest("button")

    if (!button) {
      return
    }

    switch (button.dataset.action) {
      case "create":
        SessionForm.create(this)
        break

      case "delete":
        this.#remove(button)
        break

      default:
        break
    }
  }

  async onSubmitted(event) {
    const { name, model, attributes, discInterface, files } = event.detail,
      given = Object.entries(files).filter(([, file]) => file),
      starting = Object.fromEntries(given),
      id = await sessions.add({ name, model, attributes, discInterface }, starting)

    location.assign(`?session=${id}`)
  }

  async #remove(button) {
    const item = button.closest("li"),
      name = item.querySelector("a").textContent,
      question = `Delete “${name}”?`

    if (confirm(question)) {
      await sessions.remove(Number(button.dataset.session))
      item.remove()
    }
  }
}

SessionsElement.define("colophon-sessions")
