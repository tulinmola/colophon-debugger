import {
  CPC_6128,
  CPC_6128_NAMED,
  ORIGIN,
  SPECTRUM_48,
  bootStopped,
  collectFailures,
  countReboots,
  openBench,
  panelBoxes,
  placeProgram,
  step
} from "./machine"
import { expect, test } from "@playwright/test"
import { html } from "../src/js/lang"

const NOP = [0x00],
  IDLING = [[ORIGIN, NOP]]

test("names read again build the panels again around them, and the machine runs on", async function ({
  page
}) {
  const element = await bootStopped(page, CPC_6128_NAMED, "<colophon-symbols></colophon-symbols>"),
    rows = page.locator("colophon-symbols .symbol")

  await expect(rows).not.toHaveCount(0)
  await countReboots(element)

  await element.evaluate(host => host.removeAttribute("symbols"))
  await expect(rows).toHaveCount(0)

  await element.evaluate(host => host.setAttribute("symbols", "/abduction.noi"))
  await expect(rows).not.toHaveCount(0)
  expect(await element.evaluate(host => host.reboots)).toBe(0)
})

test("a file the debugger cannot read as names is refused by name, and the panels go on without", async function ({
  page
}) {
  await collectFailures(page, "symbols:failed")

  await openBench(
    page,
    { ...CPC_6128, attributes: 'machine="cpc6128" symbols="/abduction.sna"' },
    "<colophon-symbols></colophon-symbols>"
  )

  await expect
    .poll(() => page.evaluate(() => window.failures))
    .toEqual(["abduction.sna is not a symbol file this debugger can read"])
  await expect(page.locator("colophon-symbols h2")).toBeVisible()
  await expect(page.locator("colophon-symbols .symbol")).toHaveCount(0)
})

async function dragHeading(page, panel, by) {
  const heading = await panel.locator(":scope > header > h2").boundingBox(),
    x = heading.x + 4,
    y = heading.y + heading.height / 2

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + by.x, y + by.y, { steps: 8 })
}

test("panels stand on the spots their page gives them, those given none in a row below, and one that grows moves what it would cover until it shrinks", async function ({
  page
}) {
  await page.setViewportSize({ width: 1400, height: 1100 })
  await page.addInitScript(function () {
    window.errors = []
    window.addEventListener("error", event => window.errors.push(event.message))
  })

  const element = await bootStopped(
    page,
    CPC_6128,
    html`<colophon-monitor style="left: 1rem; top: 1rem" zoom="1"></colophon-monitor>
      <colophon-crtc style="left: 30rem; top: 1rem"></colophon-crtc>
      <colophon-memory></colophon-memory>
      <colophon-tape></colophon-tape>`
  )

  await expect
    .poll(async function () {
      const [monitor, , memory] = await panelBoxes(element)

      return memory.top == monitor.bottom + 16
    })
    .toBe(true)

  const [monitor, crtc, memory, tape] = await panelBoxes(element),
    below = await element.evaluate(function (host) {
      const bottoms = host.panels.map(panel => panel.getBoundingClientRect().bottom)

      return host.getBoundingClientRect().bottom - Math.max(...bottoms)
    })

  expect([monitor.left, monitor.top]).toEqual([16, 16])
  expect([crtc.left, crtc.top]).toEqual([480, 16])
  expect(memory.left).toBe(16)
  expect([tape.left, tape.top]).toEqual([memory.right + 16, memory.top])
  expect(below).toBeCloseTo(16, 0)

  await element.evaluate(host => host.querySelector("colophon-monitor").setAttribute("zoom", "2"))
  await expect
    .poll(async function () {
      const [grown, beside, under] = await panelBoxes(element)

      return beside.left == grown.right + 16 && beside.top == 16 && under.top == grown.bottom + 16
    })
    .toBe(true)

  await dragHeading(page, page.locator("colophon-tape"), { x: 0, y: 68 })
  await page.mouse.up()

  await expect(page.locator("colophon-tape")).toHaveAttribute(
    "style",
    /left: [\d.]+rem; top: [\d.]+rem;/u
  )
  await expect(page.locator("colophon-crtc")).toHaveAttribute(
    "style",
    /^left: 30rem; top: 1rem; translate: /u
  )

  await element.evaluate(host => host.querySelector("colophon-monitor").setAttribute("zoom", "1"))
  await expect.poll(() => panelBoxes(element)).toEqual(expect.arrayContaining([monitor, crtc]))
  expect(await page.evaluate(() => window.errors)).toEqual([])
})

test("on a page of its own, a panel set past the window's edge keeps its width, and a drag scrolls the window only near the window's edge", async function ({
  page
}) {
  await bootStopped(
    page,
    CPC_6128,
    html`<colophon-profile style="left: 1rem; top: 1rem"></colophon-profile>
      <colophon-profile style="left: 78rem; top: 1rem"></colophon-profile>
      <colophon-z80 style="left: 1rem; top: 80rem"></colophon-z80>
      <colophon-tape style="left: 1rem; top: 160rem"></colophon-tape>`
  )

  const [near, far] = await page.locator("colophon-profile").evaluateAll(function (panels) {
    return panels.map(panel => panel.getBoundingClientRect().width)
  })

  expect(far).toBe(near)

  await page.evaluate(() => window.scrollTo(0, 1100))
  await dragHeading(page, page.locator("colophon-z80"), { x: 40, y: 0 })

  expect(await page.evaluate(() => window.scrollY)).toBe(1100)

  const { width, height } = page.viewportSize()

  await page.mouse.move(width / 2, height - 8, { steps: 4 })
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(1100)

  await page.mouse.up()
})

test("a panel let go stands where it was let go, drawn onto what it lines up with, and what it would cover makes way and stays where it went", async function ({
  page
}) {
  const element = await bootStopped(
    page,
    CPC_6128,
    html`<colophon-z80 style="left: 1rem; top: 10rem"></colophon-z80>
      <colophon-crtc style="left: 30rem; top: 1rem"></colophon-crtc>`
  )

  const z80 = page.locator("colophon-z80"),
    crtc = page.locator("colophon-crtc"),
    heading = await crtc.locator(":scope > header > h2").boundingBox(),
    [, standing] = await panelBoxes(element),
    grip = { x: heading.x + 4 - standing.left, y: heading.y + heading.height / 2 - standing.top },
    across = page.locator("colophon-arrangement .across"),
    down = page.locator("colophon-arrangement .down")

  await page.mouse.move(heading.x + 4, heading.y + heading.height / 2)
  await page.mouse.down()
  await page.mouse.move(16 + 5 + grip.x, 160 + 3 + grip.y, { steps: 8 })

  await expect(across).toBeVisible()
  await expect(across).not.toHaveClass(/lost/u)
  await expect(down).toBeVisible()
  await expect(down).toHaveClass(/lost/u)

  await page.mouse.up()

  await expect(page.locator("colophon-arrangement")).toHaveCount(0)
  await expect(crtc).toHaveAttribute("style", /^left: 1rem; top: 10rem;/u)

  const [below, dropped] = await panelBoxes(element)

  expect([dropped.left, dropped.top]).toEqual([16, 160])
  expect([below.left, below.top]).toEqual([16, dropped.bottom + 16])
  await expect(z80).not.toHaveAttribute("style", /top: 10rem/u)
  await expect(z80).not.toHaveAttribute("style", /translate/u)
})

test("every panel closes from its own menu", async function ({ page }) {
  const panels = [
      "colophon-controls",
      "colophon-monitor",
      "colophon-volume",
      "colophon-cpc-screen",
      "colophon-cpc-joystick",
      "colophon-z80",
      "colophon-crtc",
      "colophon-gate-array",
      "colophon-keyboard",
      "colophon-disassembly",
      "colophon-memory",
      "colophon-memory-overview",
      "colophon-symbols",
      "colophon-breakpoints",
      "colophon-profile",
      "colophon-tape",
      "colophon-disc",
      "colophon-drive",
      "colophon-upd765",
      "colophon-track"
    ],
    written = panels.map(name => html`<${name}></${name}>`),
    element = await bootStopped(page, CPC_6128_NAMED, written.join(""))

  for (const name of panels) {
    const panel = page.locator(name)

    await panel.locator(":scope > header colophon-options > button").click()
    await panel.getByRole("button", { name: "Close" }).click()
    await expect(panel).toHaveCount(0)
  }

  expect(await element.evaluate(host => host.panels.length)).toBe(0)
})

test("a Spectrum's ULA closes from its own menu", async function ({ page }) {
  await bootStopped(page, SPECTRUM_48, "<colophon-ula></colophon-ula>")

  const ula = page.locator("colophon-ula")

  await ula.locator(":scope > header colophon-options > button").click()
  await ula.getByRole("button", { name: "Close" }).click()
  await expect(ula).toHaveCount(0)
})

test("a value typed into a chip's panel is lit through a redraw where the machine stands, and goes out when the machine moves on", async function ({
  page
}) {
  const typedOver = [
      ["colophon-z80", "sp", "1234"],
      ["colophon-crtc", "r1", "20"],
      ["colophon-gate-array", "ink1", "0B"],
      ["colophon-upd765", "stepTime", "9000"],
      ["colophon-drive", "cylinder", "5"]
    ],
    panels = typedOver.map(([panel]) => html`<${panel}></${panel}>`),
    markup = panels.join(""),
    element = await bootStopped(page, CPC_6128, markup),
    controls = typedOver.map(function ([panel, field, value]) {
      return { control: page.locator(`${panel} input[name="${field}"]`), value }
    })

  await placeProgram(element, IDLING)

  for (const { control, value } of controls) {
    await control.fill(value)
    await control.press("Enter")
    await expect(control).toHaveClass(/changed/u)
  }

  await element.evaluate(host => host.machine.changed())
  for (const { control } of controls) {
    await expect(control).toHaveClass(/changed/u)
  }

  await step(element)
  for (const { control } of controls) {
    await expect(control).not.toHaveClass(/changed/u)
  }
})
