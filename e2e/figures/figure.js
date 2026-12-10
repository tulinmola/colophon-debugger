import { CPC_6128_ABDUCTION, machineReady, openBench, symbolsReady } from "../machine"
import { html } from "../../src/js/lang"

// Twice the pixels it is shown at, which is what the @2x in a figure's name
// tells the site that publishes it.
export const FIGURE = { deviceScaleFactor: 2, viewport: { width: 1600, height: 1000 } }

export function muted(setup) {
  return { ...setup, attributes: `${setup.attributes} muted` }
}

export const MUTED_ABDUCTION = muted(CPC_6128_ABDUCTION)

export const MUTED_6128_WITH_DISC = {
  attributes: 'machine="cpc6128" muted',
  hardware: html`<colophon-deck></colophon-deck>
    <colophon-disc-interface>
      <colophon-disc-drive unit="0" src="/game.dsk"></colophon-disc-drive>
      <colophon-disc-drive unit="1"></colophon-disc-drive>
    </colophon-disc-interface>`
}

export const BOOT_FRAMES = 150

const MENU_FRAMES = 300,
  PLAY_FRAMES = 500

const PRESS_FRAMES = 5,
  TYPED_FRAMES = 2

const MARGIN = 8

const KEYS_TYPED = {
  a: "KeyA",
  c: "KeyC",
  t: "KeyT",
  "\n": "Enter"
}

// The debugger starts a machine as soon as it is ready. Stopped before its
// first frame, every figure starts from the same tick.
function stoppedWhenReady() {
  addEventListener(
    "machine:ready",
    function (event) {
      queueMicrotask(() => event.target.machine.stop())
    },
    { capture: true }
  )
}

export async function openFigure(page, setup, panels = "") {
  await page.addInitScript(stoppedWhenReady)

  const element = await openBench(page, setup, panels)

  await machineReady(element)
  await symbolsReady(element)
  await page.evaluate(() => document.fonts.ready)

  return element
}

export function runFrames(element, frames) {
  return element.evaluate(function (host, count) {
    host.machine.runFrames(count)
    host.machine.present()
  }, frames)
}

export function runToBreakpoint(element) {
  return element.evaluate(function (host) {
    const { machine } = host

    do {
      machine.stepFrame()
    } while (!machine.trap)
  })
}

function press(element, code, frames = PRESS_FRAMES) {
  return element.evaluate(
    function (host, [eventCode, count]) {
      const { machine } = host,
        switches = machine.keyMatrix[eventCode]

      for (const key of switches) {
        machine.pressKey(key)
      }
      machine.runFrames(count)
      machine.present()

      for (const key of switches) {
        machine.releaseKey(key)
      }
    },
    [code, frames]
  )
}

export async function type(element, text) {
  for (const character of text) {
    await press(element, KEYS_TYPED[character], TYPED_FRAMES)
  }
}

export async function playAbduction(element) {
  await runFrames(element, MENU_FRAMES)
  await press(element, "Digit1")
  await runFrames(element, PLAY_FRAMES)
}

export async function clipAround(locators) {
  const measuring = locators.map(locator => locator.boundingBox()),
    boxes = await Promise.all(measuring),
    lefts = boxes.map(box => box.x),
    tops = boxes.map(box => box.y),
    rights = boxes.map(box => box.x + box.width),
    bottoms = boxes.map(box => box.y + box.height),
    left = Math.min(...lefts) - MARGIN,
    top = Math.min(...tops) - MARGIN,
    right = Math.max(...rights) + MARGIN,
    bottom = Math.max(...bottoms) + MARGIN

  return { x: left, y: top, width: right - left, height: bottom - top }
}
