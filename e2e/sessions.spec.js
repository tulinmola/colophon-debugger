import { countReboots, drawersOf, machineReady, panelBoxes } from "./machine"
import { expect, test } from "@playwright/test"
import { blankDisc } from "./disc"
import { z80Of48K } from "./snapshot"

const ABDUCTION = "src/public/abduction.sna",
  ABDUCTION_NAMES = "src/public/abduction.noi"

const MET_ONLY_AT_RESET = 0x0591

const JR_HERE = [0x18, 0xfe],
  PARKED_AT = 0x8000,
  RAM_BASE = 0x4000

async function whenStanding(page) {
  const element = page.locator("colophon-session colophon-debugger")

  await machineReady(element)

  return element
}

async function create(page, { name, model = "cpc6128", files = {} }) {
  await page.goto("/sessions.html")
  await page.getByRole("button", { name: "New session" }).click()

  const dialog = page.getByRole("dialog")

  await dialog.getByLabel("Name").fill(name)
  await dialog.getByLabel("Machine").selectOption(model)

  for (const [slot, file] of Object.entries(files)) {
    await dialog.locator(`fieldset:not([hidden]) input[name="${slot}"]`).setInputFiles(file)
  }

  await dialog.getByRole("button", { name: "Create" }).click()
  await page.waitForURL(/\?session=\d+$/u)
}

function covers(box, other) {
  return (
    other.left < box.right &&
    box.left < other.right &&
    other.top < box.bottom &&
    box.top < other.bottom
  )
}

async function layoutOf(element) {
  const boxes = await panelBoxes(element),
    covering = boxes.some(box => boxes.some(other => other != box && covers(box, other)))

  return covering ? "covering" : boxes
}

function namesHeld(page) {
  return page.locator("colophon-debugger").evaluate(host => host.symbols?.size)
}

function disc(name) {
  return { name, mimeType: "application/octet-stream", buffer: Buffer.from(blankDisc()) }
}

async function drop(page, files, on = "colophon-session") {
  const transfer = await page.evaluateHandle(function (dropped) {
    const carried = new DataTransfer()

    for (const { name, bytes } of dropped) {
      const file = new File([new Uint8Array(bytes)], name)

      carried.items.add(file)
    }

    return carried
  }, files)

  await page.locator(on).dispatchEvent("drop", { dataTransfer: transfer })
}

function stored(page) {
  return page.evaluate(function () {
    const asked = new URLSearchParams(location.search).get("session"),
      id = Number(asked)

    return new Promise(function (resolve) {
      const opening = indexedDB.open("colophon-sessions")

      opening.addEventListener("success", function () {
        const reading = opening.result.transaction("sessions").objectStore("sessions").get(id)

        reading.addEventListener("success", () => resolve(reading.result))
      })
    })
  })
}

async function addPanel(page, name) {
  await page.getByRole("button", { name: "Add panel" }).click()
  await page.locator("colophon-actions").getByRole("button", { name, exact: true }).click()
}

function headingOf(panel) {
  return panel.locator(":scope > header > h2")
}

test("a session is made from a name, a model and files, and opens on its controls and monitor", async function ({
  page
}) {
  await create(page, {
    name: "Abduction",
    files: { snapshot: ABDUCTION, symbols: ABDUCTION_NAMES }
  })

  const element = await whenStanding(page),
    header = page.locator("colophon-session > header")

  await expect(header.locator("h1")).toHaveText("Abduction")
  await expect(header).toContainText("CPC6128")
  await expect(header.locator(".files")).toHaveText("abduction.sna · abduction.noi")
  await expect(page).toHaveTitle("Abduction")
  await expect(element).toHaveAttribute("snapshot", /^blob:.*#abduction\.sna$/u)
  await expect
    .poll(() => layoutOf(element))
    .toEqual([
      {
        name: "colophon-controls",
        left: 16,
        top: 16,
        right: expect.any(Number),
        bottom: expect.any(Number)
      },
      {
        name: "colophon-monitor",
        left: expect.any(Number),
        top: 16,
        right: expect.any(Number),
        bottom: expect.any(Number)
      }
    ])
  await expect(page.locator("colophon-debugger")).toHaveAttribute(
    "symbols",
    /^blob:.*#abduction\.noi$/u
  )
  expect(await namesHeld(page)).toBeGreaterThan(0)

  await header.getByRole("link", { name: "Sessions" }).click()

  const item = page.locator("colophon-sessions li")

  await expect(item).toHaveCount(1)
  await expect(item).toContainText("Abduction")
  await expect(item).toContainText("CPC6128")
  await expect(item).toContainText("abduction.sna · abduction.noi")
})

test("panels added, moved by their headings and closed stand where they were left when the session is opened again", async function ({
  page
}) {
  await page.setViewportSize({ width: 1400, height: 1000 })
  await create(page, { name: "Arranged" })

  const element = await whenStanding(page)

  await addPanel(page, "Z80")
  await addPanel(page, "Memory")

  const [controls, monitor, z80] = await layoutOf(element),
    memory = page.locator("colophon-memory"),
    heading = await headingOf(memory).boundingBox(),
    standing = await memory.boundingBox(),
    origin = await element.boundingBox(),
    across = page.locator("colophon-arrangement .across"),
    down = page.locator("colophon-arrangement .down")

  expect([controls.left, controls.top, monitor.top]).toEqual([16, 16, 16])
  expect(z80.left).toBe(16)

  await page.mouse.move(heading.x + 4, heading.y + heading.height / 2)
  await page.mouse.down()
  await page.mouse.move(
    heading.x + 4 - standing.x + origin.x + 16 - 3,
    heading.y + heading.height / 2 - standing.y + origin.y + 16 + 3,
    { steps: 8 }
  )
  await expect(across).toBeVisible()
  await expect(across).not.toHaveClass(/lost/u)
  await expect(down).toBeVisible()
  await expect(down).not.toHaveClass(/lost/u)
  await page.mouse.up()
  await expect(page.locator("colophon-arrangement")).toHaveCount(0)

  const [lowered, beside, untouched, placed] = await layoutOf(element)

  expect(placed).toEqual({ ...placed, name: "colophon-memory", left: 16, top: 16 })
  expect(lowered).toEqual({ ...controls, top: placed.bottom + 16, bottom: lowered.bottom })
  expect(beside.top).toBe(monitor.top)
  expect(untouched).toEqual(z80)

  await headingOf(page.locator("colophon-z80")).click()
  await expect(page.locator("colophon-arrangement")).toHaveCount(0)

  await page.locator("colophon-z80 colophon-options > button").click()
  await page.locator("colophon-z80").getByRole("button", { name: "Close" }).click()
  await expect(page.locator("colophon-z80")).toHaveCount(0)

  await memory.locator("colophon-options > button").click()
  await memory.locator('input[name="label"]').fill("Entities")
  await memory.locator('input[name="label"]').press("Enter")
  await expect(memory.locator("h2")).toHaveText("Entities")

  await expect
    .poll(async () => (await stored(page)).panels)
    .toEqual([
      { localName: "colophon-controls", attributes: {}, left: "1rem", top: expect.any(String) },
      {
        localName: "colophon-monitor",
        attributes: { zoom: "1.5" },
        left: expect.any(String),
        top: "1rem"
      },
      {
        localName: "colophon-memory",
        attributes: expect.objectContaining({ label: "Entities" }),
        left: "1rem",
        top: "1rem"
      }
    ])

  const arranged = await layoutOf(element)

  await page.reload()

  await whenStanding(page)

  await expect.poll(() => layoutOf(element)).toEqual(arranged)
  await expect(page.locator("colophon-memory h2")).toHaveText("Entities")
})

test("breakpoints are kept with the session and stand before its machine first runs", async function ({
  page
}) {
  await create(page, { name: "Marked" })

  const element = await whenStanding(page)

  await element.evaluate(function (host, address) {
    const { breakpoints } = host.machine

    breakpoints.add(address, "execute", { label: "boot" })
    breakpoints.add(0xc000, "write", { until: 0xc0ff, label: "screen" })
    breakpoints.enable(0xc000, "write", false)
    breakpoints.addOnce(0x4000, "after &3FFF")
  }, MET_ONLY_AT_RESET)

  await expect.poll(async () => (await stored(page)).breakpoints).toHaveLength(2)

  await page.reload()

  await whenStanding(page)

  const kept = await element.evaluate(function (host) {
    const standing = host.machine.breakpoints.all()

    return standing.map(function ({ address, until, kind, label, enabled, once }) {
      return { address, until, kind, label, enabled, once }
    })
  })

  expect(kept).toEqual([
    {
      address: MET_ONLY_AT_RESET,
      until: MET_ONLY_AT_RESET,
      kind: "execute",
      label: "boot",
      enabled: true,
      once: false
    },
    { address: 0xc000, until: 0xc0ff, kind: "write", label: "screen", enabled: false, once: false }
  ])

  await expect.poll(() => element.evaluate(host => host.machine.running)).toBe(false)
  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(MET_ONLY_AT_RESET)
})

test("editing a session renames it and changes the files its machine starts from", async function ({
  page
}) {
  await create(page, {
    name: "Abduction",
    files: { snapshot: ABDUCTION, symbols: ABDUCTION_NAMES }
  })

  const element = await whenStanding(page)

  await element.evaluate(host => host.machine.breakpoints.add(0x022b, "execute", { label: "step" }))
  await countReboots(element)

  await page.getByRole("button", { name: "Edit session" }).click()

  const dialog = page.getByRole("dialog"),
    symbols = dialog.locator('input[name="symbols"]')

  await expect(dialog.getByLabel("Name")).toHaveValue("Abduction")
  await expect(dialog.getByLabel("Machine")).toBeDisabled()
  expect(await symbols.evaluate(input => input.files[0].name)).toBe("abduction.noi")

  await dialog.getByLabel("Name").fill("Abduction, unnamed")
  await dialog.getByLabel("CRTC").selectOption("1")
  await dialog.getByRole("button", { name: "Clear Symbols" }).click()
  await expect(dialog.getByRole("status")).toHaveText(
    "The machine is built again with a type 1 CRTC. Symbols: no names."
  )
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(page.locator("colophon-session h1")).toHaveText("Abduction, unnamed")
  await expect(page).toHaveTitle("Abduction, unnamed")
  await expect(page.locator("colophon-session .files")).toHaveText("abduction.sna")
  await expect(page.locator("colophon-debugger")).not.toHaveAttribute("symbols")
  await expect(element).toHaveAttribute("crtc-type", "1")
  await expect.poll(() => namesHeld(page)).toBe(0)
  await expect.poll(() => element.evaluate(host => host.machine != null)).toBe(true)
  expect(await element.evaluate(host => host.reboots)).toBe(1)
  expect(await element.evaluate(host => host.machine.crtc.type)).toBe(1)
  expect(
    await element.evaluate(host => host.machine.breakpoints.all().map(entry => entry.address))
  ).toEqual([0x022b])

  await expect.poll(async () => (await stored(page)).name).toBe("Abduction, unnamed")
  await page.reload()

  await whenStanding(page)

  await expect(page.locator("colophon-session h1")).toHaveText("Abduction, unnamed")
  await expect(element).toHaveAttribute("snapshot", /#abduction\.sna$/u)
  await expect(page.locator("colophon-debugger")).not.toHaveAttribute("symbols")
})

test("a disc swapped in the edit form goes into the running machine, and one cleared comes out", async function ({
  page
}) {
  await create(page, { name: "Swapped" })

  const element = await whenStanding(page),
    dialog = page.getByRole("dialog"),
    driveA = element.locator('colophon-disc-interface > colophon-disc-drive[unit="0"]')

  await countReboots(element)
  await page.getByRole("button", { name: "Edit session" }).click()
  await dialog.locator('input[name="drive-0"]').setInputFiles(disc("games.dsk"))
  await expect(dialog.getByRole("status")).toHaveText("Drive A: games.dsk goes in.")
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect.poll(() => drawersOf(element)).toEqual(["games.dsk", null])
  await expect(driveA).toHaveAttribute("src", /#games\.dsk$/u)

  await page.getByRole("button", { name: "Edit session" }).click()
  await dialog.getByRole("button", { name: "Clear Drive A" }).click()
  await expect(dialog.getByRole("status")).toHaveText("Drive A: emptied.")
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect.poll(() => drawersOf(element)).toEqual([null, null])
  await expect(driveA).not.toHaveAttribute("src")
  expect(await element.evaluate(host => host.reboots)).toBe(0)
})

test("a 464 is given drives by fitting it with a disc interface, and loses them with their discs when it is taken off", async function ({
  page
}) {
  await create(page, { name: "Expanded", model: "cpc464" })

  const element = await whenStanding(page),
    dialog = page.getByRole("dialog"),
    driveAField = dialog.locator('input[name="drive-0"]')

  await expect(element.locator("colophon-disc-interface")).toHaveCount(0)
  await page.getByRole("button", { name: "Edit session" }).click()
  await expect(driveAField).toBeHidden()
  await dialog.locator("label.toggle", { hasText: "Disc interface" }).click()
  await expect(dialog.getByLabel("Disc interface")).toBeChecked()
  await driveAField.setInputFiles(disc("games.dsk"))
  await expect(dialog.getByRole("status")).toHaveText(
    "The machine is built again with a disc interface. Drive A: games.dsk goes in."
  )
  await countReboots(element)
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(element.locator("colophon-disc-interface > colophon-disc-drive")).toHaveCount(2)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)
  await expect.poll(() => drawersOf(element)).toEqual(["games.dsk", null])
  expect(await element.evaluate(host => host.reboots)).toBe(1)

  await expect.poll(async () => (await stored(page)).machine.discInterface).toBe(true)
  await page.reload()

  await whenStanding(page)

  expect(await drawersOf(element)).toEqual(["games.dsk", null])

  await page.getByRole("button", { name: "Edit session" }).click()
  await expect(dialog.getByLabel("Disc interface")).toBeChecked()
  await dialog.locator("label.toggle", { hasText: "Disc interface" }).click()
  await expect(driveAField).toBeHidden()
  await expect(dialog.getByRole("status")).toHaveText(
    "The machine is built again without its disc interface and drives."
  )
  await dialog.getByRole("button", { name: "Save" }).click()

  await expect(element.locator("colophon-disc-interface")).toHaveCount(0)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(false)
  await expect(page.locator("colophon-session .files")).toHaveText("")
  await expect
    .poll(async () => (await stored(page)).machine)
    .toEqual({ attributes: { machine: "cpc464", "crtc-type": "0" }, discInterface: false })
})

test("a new session starts with what its model has in its case", async function ({ page }) {
  await create(page, { name: "Boxed", model: "cpc6128" })

  const element = await whenStanding(page)

  await expect(element.locator(":scope > colophon-deck")).toHaveCount(1)
  await expect(element.locator("colophon-disc-interface > colophon-disc-drive")).toHaveCount(2)
  expect(await element.evaluate(host => host.machine.discInterface)).toBe(true)
})

test("a disc dropped on a 464 waits in the edit form, which says what saving it would do", async function ({
  page
}) {
  await create(page, { name: "Dropped", model: "cpc464" })

  const element = await whenStanding(page),
    dialog = page.getByRole("dialog"),
    bytes = Array.from(blankDisc())

  await countReboots(element)
  await drop(page, [{ name: "games.dsk", bytes }])

  await expect(dialog).toBeVisible()
  await expect(dialog.getByLabel("Disc interface")).toBeChecked()
  expect(await dialog.locator('input[name="drive-0"]').evaluate(input => input.files[0].name)).toBe(
    "games.dsk"
  )
  await expect(dialog.getByRole("status")).toHaveText(
    "The machine is built again with a disc interface. Drive A: games.dsk goes in."
  )
  expect(await element.evaluate(host => host.machine.discInterface)).toBe(false)

  await dialog.getByRole("button", { name: "Save" }).click()

  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)
  await expect.poll(() => drawersOf(element)).toEqual(["games.dsk", null])
  expect(await element.evaluate(host => host.reboots)).toBe(1)

  await drop(page, [{ name: "notes.txt", bytes: [] }])
  await expect(page.locator('colophon-session > header [role="status"]')).toHaveText(
    "Nothing in a CPC464 takes notes.txt"
  )
  await expect(dialog).toHaveCount(0)
})

test("a file dropped on the edit form is left to the form", async function ({ page }) {
  await create(page, { name: "Dropped" })
  await whenStanding(page)
  await page.getByRole("button", { name: "Edit session" }).click()
  await drop(page, [{ name: "notes.noi", bytes: [] }], "colophon-session-form dialog")

  await expect(page.locator("colophon-session-form")).toHaveCount(1)
})

test("a file that cannot be read is named in the session's heading", async function ({ page }) {
  await create(page, { name: "Misread", files: { symbols: ABDUCTION } })

  await expect(page.locator('colophon-session > header [role="status"]')).toHaveText(
    "abduction.sna is not a symbol file this debugger can read"
  )
})

test("a Spectrum's snapshot is known by the name it was given", async function ({ page }) {
  const ram = new Array(0xc000).fill(0)

  ram.splice(PARKED_AT - RAM_BASE, JR_HERE.length, ...JR_HERE)

  const buffer = Buffer.from(z80Of48K(PARKED_AT, ram))

  await create(page, {
    name: "Parked",
    model: "spectrum48",
    files: { snapshot: { name: "parked.z80", mimeType: "application/octet-stream", buffer } }
  })

  const element = await whenStanding(page)

  await element.evaluate(host => host.machine.stop())
  await expect(page.locator("colophon-session > header")).toContainText("ZX Spectrum 48K")
  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(PARKED_AT)
})

test("a session deleted in another tab is not brought back by the one still showing it", async function ({
  page,
  context
}) {
  await create(page, { name: "Doomed" })

  const element = await whenStanding(page),
    otherTab = await context.newPage()

  await otherTab.goto("/sessions.html")
  otherTab.once("dialog", dialog => dialog.accept())
  await otherTab.getByRole("button", { name: "Delete session" }).click()
  await expect(otherTab.locator("colophon-sessions li")).toHaveCount(0)

  await element.locator("colophon-monitor").evaluate(panel => panel.setAttribute("zoom", "2"))
  await expect.poll(() => stored(page)).toBeUndefined()

  await otherTab.reload()
  await expect(otherTab.getByRole("button", { name: "New session" })).toBeVisible()
  await expect(otherTab.locator("colophon-sessions li")).toHaveCount(0)
})

test("a session deleted from the list is gone, and its address shows the list", async function ({
  page
}) {
  await create(page, { name: "Doomed" })

  const address = page.url()

  await page.getByRole("link", { name: "Sessions" }).click()
  page.once("dialog", dialog => dialog.accept())
  await page.getByRole("button", { name: "Delete session" }).click()
  await expect(page.locator("colophon-sessions li")).toHaveCount(0)

  await page.goto(address)
  await expect(page.getByRole("heading", { name: "Sessions" })).toBeVisible()
  await expect(page.locator("colophon-session")).toHaveCount(0)
})
