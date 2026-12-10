import { expect } from "@playwright/test"
import { html } from "../src/js/lang"

// No file backs this address: the test fulfils it. It is on the dev server all
// the same, so the module and the stylesheet are the real ones.
const BENCH = "/e2e-bench.html"

const DECK = html`<colophon-deck></colophon-deck>`

export const DISC_INTERFACE = html`<colophon-disc-interface>
  <colophon-disc-drive unit="0"></colophon-disc-drive>
  <colophon-disc-drive unit="1"></colophon-disc-drive>
</colophon-disc-interface>`

export const CPC_6128 = { attributes: 'machine="cpc6128"', hardware: DECK + DISC_INTERFACE }

export const CPC_6128_NAMED = {
  attributes: 'machine="cpc6128" symbols="/abduction.noi"',
  hardware: DECK + DISC_INTERFACE
}

export const CPC_6128_ABDUCTION = {
  attributes: 'machine="cpc6128" snapshot="/abduction.sna" symbols="/abduction.noi"',
  hardware: DECK + DISC_INTERFACE
}

export const CPC_464 = { attributes: 'machine="cpc464"', hardware: DECK }

export const SPECTRUM_48 = { attributes: 'machine="spectrum48"', hardware: DECK }

export const SPECTRUM_PLUS2 = { attributes: 'machine="spectrumplus2"', hardware: DECK }

function markup({ attributes, hardware }, panels) {
  return html`<!doctype html>
    <html lang="en" dir="ltr">
      <head>
        <meta charset="UTF-8" />
        <title>A machine under test</title>
        <link rel="stylesheet" href="/css/index.css" />
      </head>
      <body>
        <colophon-debugger ${attributes}>${hardware}${panels}</colophon-debugger>
        <script src="/js/index.js" type="module"></script>
      </body>
    </html>`
}

export async function openBench(page, machine, panels = "") {
  await page.route(`**${BENCH}`, function (route) {
    return route.fulfill({ contentType: "text/html", body: markup(machine, panels) })
  })

  await page.goto(BENCH)

  return page.locator("colophon-debugger")
}

export function machineReady(element) {
  return element.evaluate(function (host) {
    return new Promise(function (resolve) {
      if (host.machine) {
        resolve()
        return
      }

      host.addEventListener("machine:ready", () => resolve(), { once: true })
    })
  })
}

export function symbolsReady(element) {
  return element.evaluate(function (host) {
    return new Promise(function (resolve) {
      if (host.symbols) {
        resolve()
        return
      }

      host.addEventListener("symbols:ready", () => resolve(), { once: true })
    })
  })
}

// Playwright's own calls into the page count as presses in Chromium, so here
// only the test's own input does.
export function pressedByInputOnly() {
  let activated = false

  function activate() {
    activated = true
  }

  addEventListener("keydown", activate, { capture: true })
  addEventListener("pointerdown", activate, { capture: true })
  Object.defineProperty(navigator, "userActivation", { get: () => ({ hasBeenActive: activated }) })
}

export async function bootStopped(page, machine, panels = "") {
  const element = await openBench(page, machine, panels)

  await machineReady(element)
  // A machine stopped before its first frame has run none of its firmware.
  await expect.poll(() => element.evaluate(host => host.machine.frame)).toBeGreaterThan(1)
  await element.evaluate(host => host.machine.stop())

  return element
}

export const ORIGIN = 0x4000

export async function placeProgram(element, pieces) {
  await element.evaluate(
    function (host, [origin, placed]) {
      const machine = host.machine

      for (const [at, bytes] of placed) {
        for (let offset = 0; offset < bytes.length; offset++) {
          machine.poke(at + offset, bytes[offset])
        }
      }

      machine.z80.iff1 = false
      machine.z80.halted = false
      machine.z80.pc = origin
      machine.changed()
    },
    [ORIGIN, pieces]
  )
}

export function step(element, times = 1) {
  return element.evaluate(function (host, count) {
    for (let taken = 0; taken < count; taken++) {
      host.machine.step()
    }
  }, times)
}

export function countReboots(element) {
  return element.evaluate(function (host) {
    host.reboots = 0
    host.addEventListener("machine:reboot", () => host.reboots++)
  })
}

export function drawersOf(element) {
  return element.evaluate(function (host) {
    const { machine } = host

    return machine.drives.map((drive, unit) => (drive.floppy ? machine.discName(unit) : null))
  })
}

export function panelBoxes(element) {
  return element.evaluate(function (host) {
    const box = host.getBoundingClientRect(),
      spotOrigin = { x: box.left + host.clientLeft, y: box.top + host.clientTop }

    return host.panels.map(function (panel) {
      const { left, right, top, bottom } = panel.getBoundingClientRect()

      return {
        name: panel.localName,
        left: Math.round(left - spotOrigin.x),
        right: Math.round(right - spotOrigin.x),
        top: Math.round(top - spotOrigin.y),
        bottom: Math.round(bottom - spotOrigin.y)
      }
    })
  })
}

export function collectFailures(page, type) {
  return page.addInitScript(function (watched) {
    window.failures = []
    window.addEventListener(watched, event => window.failures.push(event.detail.message), {
      capture: true
    })
  }, type)
}

export function pressed(element, key) {
  return element.evaluate((host, number) => host.machine.keyboard.pressed(number), key)
}

export async function expectPressed(element, keys) {
  for (const key of keys) {
    await expect.poll(() => pressed(element, key), `key ${key} pressed`).toBe(true)
  }
}

export async function expectReleased(element, keys) {
  for (const key of keys) {
    await expect.poll(() => pressed(element, key), `key ${key} released`).toBe(false)
  }
}
