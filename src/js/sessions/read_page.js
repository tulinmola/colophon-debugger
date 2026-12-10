import { attributesNamed, fileNameFrom } from "../lang"
import { RELEASE } from "./release"
import { familyOf } from "./family_of"
import { readPanel } from "./read_panel"
import { refused } from "./refused"

const PINNED_VERSION = /colophon-debugger@(?<version>\d+\.\d+\.\d+)/u

const VERSION_ORDER = new Intl.Collator("en", { numeric: true })

const DECK = ":scope > colophon-deck",
  DISC_INTERFACE = ":scope > colophon-disc-interface",
  DRIVES = `${DISC_INTERFACE} > colophon-disc-drive`

function pinnedVersionOf(parsed) {
  const script = parsed.querySelector('script[src*="colophon-debugger@"]'),
    pinned = script?.getAttribute("src").match(PINNED_VERSION)

  return pinned?.groups.version
}

function driveOn(host, unit) {
  const { defaultUnit } = customElements.get("colophon-disc-drive"),
    found = host.querySelectorAll(DRIVES),
    drives = Array.from(found)

  return drives.find(drive => Number(drive.getAttribute("unit") ?? defaultUnit) == unit)
}

function urlIn(host, { slot, unit }) {
  switch (slot) {
    case "snapshot":
    case "symbols":
      return host.getAttribute(slot)

    case "deck":
      return host.querySelector(DECK)?.getAttribute("src")

    case "drive-0":
    case "drive-1":
      return driveOn(host, unit)?.getAttribute("src")

    default:
      return null
  }
}

async function fileFrom(url) {
  const response = await fetch(url),
    bytes = await response.blob(),
    name = fileNameFrom(url)

  return new File([bytes], name)
}

async function filesIn(host, family) {
  const inSlots = family.slots.map(slot => ({ slot: slot.slot, url: urlIn(host, slot) })),
    named = inSlots.filter(({ url }) => url),
    inside = named.filter(({ url }) => url.startsWith("data:")),
    beside = named.filter(({ url }) => !url.startsWith("data:")),
    reading = inside.map(async ({ slot, url }) => [slot, await fileFrom(url)]),
    read = await Promise.all(reading),
    absent = beside.map(function ({ url }) {
      const name = fileNameFrom(url)

      return refused(name, "The page names it but does not hold it.")
    })

  return { files: Object.fromEntries(read), absent }
}

function panelsIn(host, family) {
  const localNames = family.panels.map(panel => panel.localName),
    known = new Set(localNames),
    panels = Array.from(host.children).filter(child => known.has(child.localName))

  return panels.map(readPanel)
}

export async function readPage(file) {
  const text = await file.text(),
    parsed = new DOMParser().parseFromString(text, "text/html"),
    host = parsed.querySelector("colophon-debugger")

  if (!host) {
    return refused(file.name, "No debugger stands in it.")
  }

  const version = pinnedVersionOf(parsed)

  if (version && VERSION_ORDER.compare(version, RELEASE.version) > 0) {
    return refused(file.name, `It was made by Colophon Debugger ${version}, newer than this one.`)
  }

  const { defaultModel } = customElements.get("colophon-debugger"),
    model = host.getAttribute("machine") ?? defaultModel,
    family = familyOf(model)

  if (!family) {
    return refused(file.name, "Its machine is not one this debugger builds.")
  }

  const attributes = attributesNamed(host, family.keptAttributes),
    discInterface = host.querySelector(DISC_INTERFACE) != null,
    { files, absent } = await filesIn(host, family),
    session = {
      name: parsed.title,
      machine: { attributes: { machine: model, ...attributes }, discInterface },
      panels: panelsIn(host, family),
      breakpoints: [],
      openedAt: Date.now()
    }

  return { name: file.name, page: { session, files, absent } }
}
