import { ChangedReadings } from "./changed_readings"
import { FileAttribute } from "./file_attribute"

function hex(value, { digits = 2, prefix = "" } = {}) {
  return `${prefix}${value.toString(16).toUpperCase().padStart(digits, "0")}`
}

function parseHex(text) {
  const withoutPrefix = text.replace("&", "")
  return parseInt(withoutPrefix, 16)
}

const html = String.raw

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function renderAttributes(attributes) {
  return Object.entries(attributes)
    .map(([name, value]) => html` ${name}="${escapeHtml(value)}"`)
    .join("")
}

function attributesNamed(element, names) {
  const present = names.filter(name => element.hasAttribute(name)),
    entries = present.map(name => [name, element.getAttribute(name)])

  return Object.fromEntries(entries)
}

function bit(on) {
  return on ? "1" : "."
}

function write(node, text) {
  if (node.textContent != text) {
    node.textContent = text
  }
}

function resetValue(control) {
  control.setCustomValidity("")
  control.value = control.defaultValue
}

function writeValue(control, value) {
  if (control.type == "checkbox" || control.type == "radio") {
    control.defaultChecked = value
    control.checked = value
    return
  }

  const focused = document.activeElement == control

  // A clean field's value follows its default, and a form's reset leaves it clean;
  // assigning the value unchanged makes it dirty, so the default cannot move it.
  if (focused) {
    const typed = control.value

    control.value = typed
  }

  control.defaultValue = value

  if (!focused) {
    resetValue(control)
  }
}

function fitText(text, room) {
  if (text.length <= room) {
    return text
  }

  const head = Math.ceil((room - 1) / 2),
    tail = room - 1 - head

  return `${text.slice(0, head)}\u2026${text.slice(text.length - tail)}`
}

function writeFitted(node, text, room) {
  const fitted = fitText(text, room),
    whole = fitted == text ? "" : text

  write(node, fitted)

  if (node.title != whole) {
    node.title = whole
  }
}

function fileNameFrom(url) {
  const { protocol, pathname, hash } = new URL(url, document.baseURI)

  if (protocol == "blob:" || protocol == "data:") {
    const fragment = hash.slice(1)

    return decodeURIComponent(fragment)
  }

  return pathname.slice(pathname.lastIndexOf("/") + 1)
}

// A custom element carries none of its properties until it is upgraded, and
// the one holding the machine may be defined after the one looking for it.
async function closestWith(element, property) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (node.localName.includes("-")) {
      await customElements.whenDefined(node.localName)
    }

    if (property in node) {
      return node
    }
  }

  return null
}

function pickFile(accept) {
  const picker = document.createElement("input")

  picker.type = "file"
  picker.accept = accept

  return new Promise(function (resolve) {
    picker.addEventListener("change", () => resolve(picker.files[0]))
    picker.click()
  })
}

function download(blob, name) {
  const url = URL.createObjectURL(blob),
    link = document.createElement("a")

  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export {
  ChangedReadings,
  FileAttribute,
  attributesNamed,
  bit,
  closestWith,
  download,
  escapeHtml,
  fileNameFrom,
  fitText,
  hex,
  html,
  parseHex,
  pickFile,
  renderAttributes,
  resetValue,
  write,
  writeFitted,
  writeValue
}
