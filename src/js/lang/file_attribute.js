export class FileAttribute {
  #attribute
  #element
  #held

  constructor(element, attribute) {
    this.#element = element
    this.#attribute = attribute
  }

  get file() {
    const held = this.#held,
      stillHeld = held && this.#element.getAttribute(this.#attribute) == held.namedUrl

    return stillHeld ? held.file : null
  }

  set file(file) {
    if (this.#held) {
      URL.revokeObjectURL(this.#held.url)
      this.#held = null
    }

    if (!file) {
      this.#element.removeAttribute(this.#attribute)
      return
    }

    const url = URL.createObjectURL(file),
      name = encodeURIComponent(file.name),
      namedUrl = `${url}#${name}`

    this.#held = { file, url, namedUrl }
    this.#element.setAttribute(this.#attribute, namedUrl)
  }
}
