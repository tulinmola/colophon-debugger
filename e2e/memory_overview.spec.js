import { CPC_6128, CPC_6128_ABDUCTION, SPECTRUM_48, bootStopped } from "./machine"
import { expect, test } from "@playwright/test"
import { html } from "../src/js/lang"

// DI, LD SP,&9F00, PUSH AF and PUSH BC: two stores a push, and nothing else.
const PUSHING = [0xf3, 0x31, 0x00, 0x9f, 0xf5, 0xc5],
  PUSHING_AT = 0x9000,
  PUSHING_INSTRUCTIONS = 4,
  PUSHED_FIRST = [0x9efe, 0x9eff],
  PUSHED_LAST = [0x9efc, 0x9efd]

// Where Abduction's symbols name _main.
const MAIN_AT = 0x0040

function channels(colour) {
  return [colour & 0xff, (colour >> 8) & 0xff, (colour >> 16) & 0xff]
}

function coloursAt(panel, from, count) {
  return panel.evaluate(
    function (element, [first, length]) {
      const canvas = element.querySelector("canvas"),
        context = canvas.getContext("2d"),
        x = first % canvas.width,
        y = Math.floor(first / canvas.width),
        { data } = context.getImageData(x, y, length, 1),
        samples = []

      for (let index = 0; index < length; index++) {
        samples.push(Array.from(data.slice(index * 4, index * 4 + 3)))
      }

      return samples
    },
    [from, count]
  )
}

test("an overview's options start from what its attributes declare", async function ({ page }) {
  await bootStopped(
    page,
    CPC_6128,
    html`<colophon-memory-overview
      space="ram"
      base="&4000"
      end="&7FFF"
      width="64"
      height="128"
      pixels
      mode="0"
      zoom="2"
      heat="write read"
    ></colophon-memory-overview>`
  )

  const overview = page.locator("colophon-memory-overview")

  await expect(overview.locator('select[name="space"]')).toHaveValue("ram")
  await expect(overview.locator('input[name="base"]')).toHaveValue("04000")
  await expect(overview.locator('input[name="end"]')).toHaveValue("07FFF")
  await expect(overview.locator('input[name="width"]')).toHaveValue("64")
  await expect(overview.locator('input[name="height"]')).toHaveValue("128")
  await expect(overview.locator('input[name="pixels"]')).toBeChecked()
  await expect(overview.locator('input[name="mode"][value="0"]')).toBeChecked()
  await expect(overview.locator('input[name="zoom"][value="2"]')).toBeChecked()
  await expect(overview.locator('input[name="write"]')).toBeChecked()
  await expect(overview.locator('input[name="read"]')).toBeChecked()
  await expect(overview.locator('input[name="execute"]')).not.toBeChecked()

  expect(await overview.evaluate(panel => panel.querySelector("canvas").width)).toBe(2 * 64 * 8)
})

test("a kind of heat is shown or hidden by its switch, and written on the element", async function ({
  page
}) {
  await bootStopped(page, CPC_6128, "<colophon-memory-overview></colophon-memory-overview>")

  const overview = page.locator("colophon-memory-overview"),
    read = overview.locator(".heat label").filter({ hasText: "Read" })

  await read.click()
  await expect(overview).toHaveAttribute("heat", "write execute")

  await read.click()
  await expect(overview).not.toHaveAttribute("heat")

  await overview.evaluate(panel => panel.setAttribute("heat", ""))
  await expect(overview.locator(".heat input:checked")).toHaveCount(0)
})

test("a step lights at full heat what it wrote, and what an earlier step wrote at less", async function ({
  page
}) {
  const element = await bootStopped(
    page,
    CPC_6128,
    '<colophon-memory-overview heat="write"></colophon-memory-overview>'
  )

  await element.evaluate(
    function (host, [program, at, instructions]) {
      const machine = host.machine

      for (const [offset, byte] of program.entries()) {
        machine.poke(at + offset, byte)
      }

      machine.z80.pc = at

      for (let step = 0; step < instructions; step++) {
        machine.step()
      }
    },
    [PUSHING, PUSHING_AT, PUSHING_INSTRUCTIONS]
  )

  const overview = page.locator("colophon-memory-overview"),
    [last, earlier, beside] = await Promise.all([
      coloursAt(overview, PUSHED_LAST[0], 2),
      coloursAt(overview, PUSHED_FIRST[0], 2),
      coloursAt(overview, PUSHED_LAST[0] - 1, 1)
    ])

  for (const [red, green, blue] of last) {
    expect(red).toBe(255)
    expect(red - blue).toBeGreaterThan(100)
    expect(green).toBeGreaterThan(blue)
  }

  for (const [red, , blue] of earlier) {
    expect(red).toBeLessThan(255)
    expect(red).toBeGreaterThan(blue)
  }

  expect(beside[0][0]).toBeLessThan(255)
})

test("a byte is its value in grey, dimmed while heat is shown and not otherwise", async function ({
  page
}) {
  const element = await bootStopped(
    page,
    CPC_6128,
    '<colophon-memory-overview base="&9000" end="&9000" width="1" heat="read"></colophon-memory-overview>'
  )

  await element.evaluate(function (host) {
    host.machine.poke(0x9000, 0xff)
    host.machine.changed()
  })

  const overview = page.locator("colophon-memory-overview"),
    [[dimmed]] = await Promise.all([coloursAt(overview, 0, 1)])

  expect(dimmed[0]).toBeLessThan(255)

  await overview.evaluate(panel => panel.setAttribute("heat", ""))
  expect(await coloursAt(overview, 0, 1)).toEqual([[255, 255, 255]])
})

test("a Spectrum's ROM takes no store, and shows none of the RAM's", async function ({ page }) {
  await bootStopped(
    page,
    SPECTRUM_48,
    '<colophon-memory-overview base="&1000" end="&4FFF" heat="write"></colophon-memory-overview>'
  )

  const overview = page.locator("colophon-memory-overview"),
    rom = await coloursAt(overview, 0, 256)

  for (const [red, green, blue] of rom) {
    expect([red, green]).toEqual([blue, blue])
  }
})

test("a byte drawn as pixels is drawn as its mode draws it, in the palette given", async function ({
  page
}) {
  const element = await bootStopped(
    page,
    CPC_6128,
    '<colophon-memory-overview pixels mode="2" base="&9000" end="&9000" width="1" palette="&14 &0B" heat=""></colophon-memory-overview>'
  )

  const colours = await element.evaluate(function (host) {
      const machine = host.machine

      machine.poke(0x9000, 0x80)
      machine.changed()

      return { ink: machine.palette[0x0b], paper: machine.palette[0x14] }
    }),
    overview = page.locator("colophon-memory-overview"),
    ink = channels(colours.ink),
    paper = channels(colours.paper)

  expect(await coloursAt(overview, 0, 8)).toEqual([ink, ...Array.from({ length: 7 }, () => paper)])
})

test("a Spectrum's byte drawn as pixels is its bits, ink on paper", async function ({ page }) {
  const element = await bootStopped(
    page,
    SPECTRUM_48,
    // The second line of the ROM's "!": 00010000.
    '<colophon-memory-overview pixels base="&3D09" end="&3D09" width="1" heat=""></colophon-memory-overview>'
  )

  const colours = await element.evaluate(function (host) {
      const { palette } = host.machine

      return { ink: palette[0], paper: palette[7] }
    }),
    overview = page.locator("colophon-memory-overview"),
    ink = channels(colours.ink),
    paper = channels(colours.paper)

  expect(await coloursAt(overview, 0, 8)).toEqual([
    paper,
    paper,
    paper,
    ink,
    paper,
    paper,
    paper,
    paper
  ])
})

test("the line under the pointer names the byte, and the right button offers what can be done with it", async function ({
  page
}) {
  await bootStopped(
    page,
    CPC_6128_ABDUCTION,
    html`<colophon-memory></colophon-memory>
      <colophon-memory-overview zoom="2"></colophon-memory-overview>`
  )

  const element = page.locator("colophon-debugger"),
    overview = page.locator("colophon-memory-overview"),
    picture = overview.locator(".picture"),
    at = address => ({ x: (address % 0x100) * 2 + 1, y: Math.floor(address / 0x100) * 2 + 1 }),
    stackPointer = await element.evaluate(host => host.machine.z80.sp),
    lastPushed = stackPointer - 1

  await picture.hover({ position: at(MAIN_AT) })
  await expect(overview.locator(".readout .address")).toHaveText("&0040")
  await expect(overview.locator(".readout .name")).toHaveText("_main")

  await picture.click({ button: "right", position: at(lastPushed) })

  await expect(page.locator("colophon-actions button")).toHaveText([
    "Add breakpoint…",
    "Show in Memory",
    "Rewind to the write"
  ])
})
