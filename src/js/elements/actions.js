import { escapeHtml, html } from "../lang"
import { Element } from "./element"

const EDGE = 4

function renderButton({ label, checked, detail }, index) {
  const role = checked == null ? "menuitem" : "menuitemcheckbox",
    ariaChecked = checked == null ? "" : html`aria-checked="${checked}"`,
    aside = detail ? html`<span class="detail">${escapeHtml(detail)}</span>` : ""

  return html`<li role="none">
    <button type="button" role="${role}" ${ariaChecked} data-index="${index}">
      ${escapeHtml(label)}${aside}
    </button>
  </li>`
}

function sectionsOf(items) {
  const sections = [{ buttons: [] }]

  for (const [index, item] of items.entries()) {
    if (item.heading || item.note) {
      sections.push({ heading: item.heading, note: item.note, buttons: [] })
    } else {
      sections.at(-1).buttons.push(renderButton(item, index))
    }
  }

  return sections
}

function renderSection({ heading, note, buttons }) {
  if (note) {
    return html`<li role="none" class="note">${escapeHtml(note)}</li>`
  }

  if (!heading) {
    return buttons.join("")
  }

  return html`<li role="group" aria-label="${escapeHtml(heading)}">
    <span class="heading" aria-hidden="true">${escapeHtml(heading)}</span>
    <ul role="none">
      ${buttons.join("")}
    </ul>
  </li>`
}

function movedTo(key, buttons, at) {
  switch (key) {
    case "ArrowDown":
      return buttons[(at + 1) % buttons.length]

    case "ArrowUp":
      return buttons.at(at - 1)

    case "Home":
      return buttons[0]

    case "End":
      return buttons.at(-1)

    default:
      return null
  }
}

class ActionsElement extends Element {
  items = []
  x = 0
  y = 0

  #menu

  static create(point, items) {
    const actions = document.createElement("colophon-actions")

    actions.items = items
    actions.x = point.clientX
    actions.y = point.clientY
    document.body.append(actions)
  }

  static createBelow(button, items) {
    const box = button.getBoundingClientRect(),
      point = { clientX: box.left, clientY: box.bottom + EDGE }

    this.create(point, items)
  }

  init() {
    const sections = sectionsOf(this.items),
      notes = this.items.filter(item => item.note).map(item => item.note),
      description = notes.length ? html`aria-description="${escapeHtml(notes.join(" "))}"` : ""

    this.innerHTML = html`<menu role="menu" popover="auto" ${description}>
      ${sections.map(renderSection).join("")}
    </menu>`
    this.#menu = this.querySelector("menu")

    const { signal } = this
    this.addEventListener("click", this.onClick.bind(this), { signal })
    this.addEventListener("keydown", this.onKeyDown.bind(this), { signal })
    this.#menu.addEventListener("toggle", this.onToggle.bind(this), { signal })

    this.#menu.style.left = `${this.x}px`
    this.#menu.style.top = `${this.y}px`
    this.#menu.showPopover()
    this.#keepInView()
    this.#menu.querySelector("button").focus()
  }

  onClick(event) {
    const button = event.target.closest("button"),
      index = button?.dataset.index

    if (index != null) {
      this.#menu.hidePopover()
      this.items[index].execute()
    }
  }

  onKeyDown(event) {
    const buttons = Array.from(this.#menu.querySelectorAll("button")),
      at = buttons.indexOf(event.target),
      next = movedTo(event.key, buttons, at)

    if (next) {
      event.preventDefault()
      next.focus()
    }
  }

  onToggle(event) {
    if (event.newState == "closed") {
      this.remove()
    }
  }

  #keepInView() {
    const box = this.#menu.getBoundingClientRect()

    if (box.right > window.innerWidth) {
      this.#menu.style.left = `${window.innerWidth - box.width - EDGE}px`
    }

    if (box.bottom > window.innerHeight) {
      this.#menu.style.top = `${window.innerHeight - box.height - EDGE}px`
    }
  }
}

ActionsElement.define("colophon-actions")

export { ActionsElement as Actions }
