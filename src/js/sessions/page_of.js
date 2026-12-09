import { escapeHtml, html, renderAttributes } from "../lang"
import { RELEASE } from "./release"
import { familyOf } from "./family_of"
import { renderPanel } from "./render_panel"

const CHILD_LINE = "\n      "

function namedDataUrlOf(file) {
  const reader = new FileReader(),
    fragment = encodeURIComponent(file.name)

  return new Promise(function (resolve, reject) {
    reader.addEventListener("load", () => resolve(`${reader.result}#${fragment}`))
    reader.addEventListener("error", () => reject(reader.error))
    reader.readAsDataURL(file)
  })
}

async function urlsOf(files) {
  const held = Object.entries(files),
    reading = held.map(async ([slot, file]) => [slot, await namedDataUrlOf(file)]),
    read = await Promise.all(reading)

  return Object.fromEntries(read)
}

function urlAttribute(name, url) {
  return url ? { [name]: url } : {}
}

function renderDevice(localName, attributes, url) {
  const source = urlAttribute("src", url),
    written = renderAttributes({ ...attributes, ...source })

  return html`<${localName}${written}></${localName}>`
}

function renderHardware(family, discInterface, urls) {
  const deck = renderDevice("colophon-deck", {}, urls.deck)

  if (!discInterface) {
    return deck
  }

  const driveSlots = family.slots.filter(({ slot }) => slot.startsWith("drive-")),
    drives = driveSlots.map(function ({ slot, unit }) {
      const drive = renderDevice("colophon-disc-drive", { unit: String(unit) }, urls[slot])

      return `  ${drive}`
    }),
    lines = [deck, "<colophon-disc-interface>", ...drives, "</colophon-disc-interface>"]

  return lines.join(CHILD_LINE)
}

export async function pageOf(session, files) {
  const { attributes, discInterface } = session.machine,
    family = familyOf(attributes.machine),
    urls = await urlsOf(files),
    sources = {
      ...urlAttribute("snapshot", urls.snapshot),
      ...urlAttribute("symbols", urls.symbols)
    },
    written = renderAttributes({ ...attributes, ...sources }),
    hardware = renderHardware(family, discInterface, urls),
    panels = session.panels.map(renderPanel),
    contents = [hardware, ...panels].join(CHILD_LINE),
    markup = html`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(session.name)}</title>
    <link rel="stylesheet" href="${RELEASE.stylesheet}" />
    <script type="module" src="${RELEASE.module}"></script>
  </head>
  <body>
    <colophon-debugger${written}>${CHILD_LINE}${contents}
    </colophon-debugger>
  </body>
</html>
`

  return new File([markup], `${session.name}.html`, { type: "text/html" })
}
