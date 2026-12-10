import { countReboots, drawersOf, machineReady, panelBoxes } from "./machine"
import { expect, test } from "@playwright/test"
import { blankDisc } from "./disc"
import { html } from "../src/js/lang"
import { multiloadTzx } from "./tape"
import { readFileSync } from "node:fs"
import { z80Of48K } from "./snapshot"
import { zipOf } from "./zip"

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

async function newSession(page, modelName) {
  const machines = page.locator("colophon-sessions .machines")

  await page.goto("/")
  await machines.getByRole("button", { name: modelName }).click()
  await page.waitForURL(/\?session=\d+$/u)

  return whenStanding(page)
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
  const image = blankDisc()

  return { name, mimeType: "application/octet-stream", buffer: Buffer.from(image) }
}

function bytesOf(path) {
  return Array.from(readFileSync(path))
}

function parkedSnapshot() {
  const ram = new Array(0xc000).fill(0)

  ram.splice(PARKED_AT - RAM_BASE, JR_HERE.length, ...JR_HERE)

  return z80Of48K(PARKED_AT, ram)
}

async function drop(page, files, on = "colophon-sessions") {
  const transfer = await page.evaluateHandle(function (dropped) {
    const carried = new DataTransfer()

    for (const { name, bytes } of dropped) {
      const contents = new Uint8Array(bytes),
        file = new File([contents], name)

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
  await page.locator("colophon-actions").getByRole("menuitem", { name, exact: true }).click()
}

async function openMachineMenu(page) {
  await page.locator("colophon-session > header .machine").click()

  return page.locator("colophon-actions")
}

function headingOf(panel) {
  return panel.locator(":scope > header > h2")
}

function sessionRows(page) {
  return page.locator("colophon-sessions tbody tr")
}

async function chooseFromRow(page, name, action) {
  await page.getByRole("button", { name: `More for ${name}` }).click()
  await page.locator("colophon-actions").getByRole("menuitem", { name: action }).click()
}

test("a session is made by choosing a machine, and opens with what its model has in its case", async function ({
  page
}) {
  const element = await newSession(page, "CPC6128"),
    header = page.locator("colophon-session > header")

  await expect(header.getByLabel("Session name")).toHaveValue("CPC6128")
  await expect(header.locator(".machine")).toContainText("CPC6128from its firmware")
  await expect(page).toHaveTitle("CPC6128")
  await expect(element.locator(":scope > colophon-deck")).toHaveCount(1)
  await expect(element.locator("colophon-disc-interface > colophon-disc-drive")).toHaveCount(2)
  expect(await element.evaluate(host => host.machine.discInterface)).toBe(true)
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

  await header.getByRole("link", { name: "Sessions" }).click()

  await expect(sessionRows(page)).toHaveCount(1)
  await expect(sessionRows(page)).toContainText("CPC6128")
  await expect(sessionRows(page)).toContainText("its firmware")
})

test("a snapshot and its names dropped on the list in a zip make a session that starts from them", async function ({
  page
}) {
  const readme = Buffer.from("Press 1 to play.")

  await page.goto("/")
  await drop(page, [
    {
      name: "abduction.zip",
      bytes: zipOf([
        ["Abduction/abduction.sna", bytesOf(ABDUCTION)],
        ["Abduction/abduction.noi", bytesOf(ABDUCTION_NAMES)],
        ["Abduction/README.txt", Array.from(readme)]
      ])
    }
  ])

  const dialog = page.getByRole("dialog")

  await expect(dialog.getByRole("radio", { name: "CPC6128" })).toBeChecked()
  await expect(dialog.locator(".reason")).toHaveText(
    "abduction.sna begins “MV - SNA”, as the Amstrad CPC’s snapshots do."
  )
  await expect(dialog.getByLabel("Name")).toHaveAttribute("placeholder", "Abduction")
  await expect(dialog.getByLabel("Where abduction.sna goes")).toHaveValue("snapshot")
  await expect(dialog.getByLabel("Where abduction.noi goes")).toHaveValue("symbols")
  await expect(dialog.locator("li", { hasText: "README.txt" })).toContainText(
    "Nothing in these machines reads it."
  )
  await expect(dialog.getByRole("status")).toHaveText(
    "Creates a CPC6128 session named “Abduction”, which starts from abduction.sna. The names are read from abduction.noi. The Symbols panel joins the bench."
  )

  await dialog.getByRole("button", { name: "Create session" }).click()
  await page.waitForURL(/\?session=\d+$/u)

  const element = await whenStanding(page)

  await expect(element).toHaveAttribute("snapshot", /^blob:.*#abduction\.sna$/u)
  await expect(element).toHaveAttribute("symbols", /^blob:.*#abduction\.noi$/u)
  await expect(page.locator("colophon-session > header .machine")).toContainText(
    "from abduction.sna"
  )
  await expect(page.locator("colophon-symbols")).toHaveCount(1)
  await expect.poll(() => namesHeld(page)).toBeGreaterThan(0)

  await page.getByRole("link", { name: "Sessions" }).click()

  await expect(sessionRows(page)).toContainText("Abduction")
  await expect(sessionRows(page)).toContainText("abduction.sna · abduction.noi")
})

test("a file both machines read waits for the machine to be chosen", async function ({ page }) {
  await page.goto("/")
  await drop(page, [{ name: "loader.tzx", bytes: multiloadTzx([[1, 2, 3]]) }])

  const dialog = page.getByRole("dialog"),
    create = dialog.getByRole("button", { name: "Create session" })

  await expect(dialog.locator(".reason")).toHaveText("Choose the machine these are for.")
  await expect(dialog.locator("li")).toContainText("It waits for the machine to be chosen.")
  await expect(create).toBeDisabled()

  await drop(page, [{ name: "second.tzx", bytes: multiloadTzx([[4, 5, 6]]) }])
  await dialog.locator("label", { hasText: "ZX Spectrum 48K" }).click()

  await expect(dialog.locator(".reason")).toHaveText("")
  await expect(dialog.getByLabel("Where loader.tzx goes")).toHaveValue("deck")
  await expect(dialog.getByRole("status")).toHaveText(
    "Creates a ZX Spectrum 48K session named “Loader”, which starts from its firmware. loader.tzx goes into the deck. The Tape panel joins the bench."
  )

  await expect(page.locator("colophon-drop-form")).toHaveCount(1)
  await expect(dialog.locator("li")).toHaveCount(1)

  await create.click()
  await page.waitForURL(/\?session=\d+$/u)

  const element = await whenStanding(page)

  await expect(element.locator(":scope > colophon-deck")).toHaveAttribute("src", /#loader\.tzx$/u)
  await expect.poll(() => element.evaluate(host => host.machine.tape.name)).toBe("loader.tzx")
  await expect(page.locator("colophon-tape")).toHaveCount(1)
})

test("panels added, moved by their headings and closed stand where they were left when the session is opened again", async function ({
  page
}) {
  await page.setViewportSize({ width: 1400, height: 1000 })

  const element = await newSession(page, "CPC6128")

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

  const [lowered, beside, below, placed] = await layoutOf(element)

  expect(placed).toEqual({ ...placed, name: "colophon-memory", left: 16, top: 16 })
  expect(lowered).toEqual({ ...controls, top: placed.bottom + 16, bottom: lowered.bottom })
  expect(beside.top).toBe(monitor.top)
  expect(below).toEqual({ ...z80, top: below.top, bottom: below.bottom })
  expect(below.top).toBeGreaterThanOrEqual(lowered.bottom + 16)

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
  const element = await newSession(page, "CPC6128")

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

test("a session is renamed where its name stands, and a name made of spaces is refused", async function ({
  page
}) {
  await newSession(page, "CPC464")

  const name = page.getByLabel("Session name")

  await name.fill("Firmware smoke test")
  await name.press("Enter")

  await expect(page).toHaveTitle("Firmware smoke test")
  await expect.poll(async () => (await stored(page)).name).toBe("Firmware smoke test")

  await name.fill("   ")
  await name.press("Enter")

  await expect(page).toHaveTitle("Firmware smoke test")
  expect((await stored(page)).name).toBe("Firmware smoke test")

  await name.press("Escape")

  await expect(name).toHaveValue("Firmware smoke test")
})

test("a disc dropped on a 464 is put in once the dialog has said a disc interface comes with it", async function ({
  page
}) {
  const element = await newSession(page, "CPC464"),
    dialog = page.getByRole("dialog")

  await countReboots(element)
  await drop(page, [{ name: "games.dsk", bytes: Array.from(blankDisc()) }], "colophon-session")

  await expect(dialog.getByRole("heading")).toHaveText("Into CPC464")
  await expect(dialog.getByLabel("Where games.dsk goes")).toHaveValue("drive-0")
  await expect(dialog.getByRole("status")).toHaveText(
    "The machine is built again with a disc interface fitted: what it did since it started is lost, its record with it. games.dsk goes into drive A. The Discs panel joins the bench."
  )
  expect(await element.evaluate(host => host.machine.discInterface)).toBe(false)

  await dialog.getByRole("button", { name: "Build it again" }).click()

  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)
  await expect.poll(() => drawersOf(element)).toEqual(["games.dsk", null])
  await expect(page.locator("colophon-disc")).toHaveCount(1)
  expect(await element.evaluate(host => host.reboots)).toBe(1)
  await expect.poll(async () => (await stored(page)).machine.discInterface).toBe(true)
})

test("what a drive holds stays in it when the session is opened again", async function ({ page }) {
  const element = await newSession(page, "CPC6128")

  await addPanel(page, "Discs")

  const games = disc("games.dsk")
  const choosing = page.waitForEvent("filechooser")

  await page.locator('colophon-disc li[data-drive="0"] [data-action="insert"]').click()

  const chooser = await choosing

  await chooser.setFiles(games)

  await expect.poll(() => drawersOf(element)).toEqual(["games.dsk", null])

  await page.reload()
  await whenStanding(page)

  expect(await drawersOf(element)).toEqual(["games.dsk", null])

  await page.locator('colophon-disc li[data-drive="0"] [data-action="eject"]').click()
  await expect.poll(() => drawersOf(element)).toEqual([null, null])

  await page.reload()
  await whenStanding(page)

  expect(await drawersOf(element)).toEqual([null, null])
})

test("a Discs panel on a machine with no disc interface offers to fit one", async function ({
  page
}) {
  const element = await newSession(page, "CPC464")

  await addPanel(page, "Discs")

  const panel = page.locator("colophon-disc")

  await expect(panel).toContainText("No disc interface is fitted to this machine.")
  await panel.getByRole("button", { name: "Fit one" }).click()

  await expect(element.locator("colophon-disc-interface > colophon-disc-drive")).toHaveCount(2)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)
  await expect(panel.locator("li")).toHaveCount(2)
})

test("the machine's menu starts it from a snapshot or its firmware, changes its CRTC and takes its disc interface off", async function ({
  page
}) {
  const element = await newSession(page, "CPC6128"),
    starts = page.locator("colophon-session > header .starts")

  await page.locator("colophon-session > header .machine").focus()
  await page.keyboard.press("Enter")

  let menu = page.locator("colophon-actions")

  await expect(menu.getByRole("menuitem", { name: /^Reset/u })).toBeFocused()
  await page.keyboard.press("ArrowDown")
  await expect(menu.getByRole("menuitemcheckbox", { name: "Its firmware" })).toBeFocused()
  await page.keyboard.press("ArrowUp")
  await page.keyboard.press("ArrowUp")
  await expect(menu.getByRole("menuitemcheckbox", { name: /^Disc interface/u })).toBeFocused()
  await expect(
    menu.getByRole("group", { name: "CRTC" }).getByRole("menuitemcheckbox", { name: /^Type 0/u })
  ).toHaveAttribute("aria-checked", "true")
  await page.keyboard.press("Escape")
  await expect(menu).toHaveCount(0)

  await countReboots(element)
  menu = await openMachineMenu(page)
  await menu.getByRole("menuitemcheckbox", { name: /^Type 0/u }).click()

  menu = await openMachineMenu(page)

  await expect(menu.getByRole("menuitemcheckbox", { name: "Its firmware" })).toHaveAttribute(
    "aria-checked",
    "true"
  )
  await expect(menu.getByRole("menuitemcheckbox", { name: /^Disc interface/u })).toHaveAttribute(
    "aria-checked",
    "true"
  )

  const choosing = page.waitForEvent("filechooser")

  await menu.getByRole("menuitem", { name: "A snapshot…" }).click()

  const chooser = await choosing

  await chooser.setFiles(ABDUCTION)

  await expect(element).toHaveAttribute("snapshot", /#abduction\.sna$/u)
  await expect(starts).toHaveText("from abduction.sna")

  menu = await openMachineMenu(page)
  await menu.getByRole("menuitemcheckbox", { name: "Its firmware" }).click()

  await expect(element).not.toHaveAttribute("snapshot")
  await expect(starts).toHaveText("from its firmware")

  menu = await openMachineMenu(page)
  await menu.getByRole("menuitemcheckbox", { name: /^Type 1/u }).click()

  await expect(element).toHaveAttribute("crtc-type", "1")
  await expect.poll(() => element.evaluate(host => host.machine?.crtc.type)).toBe(1)
  expect(await element.evaluate(host => host.reboots)).toBe(3)

  menu = await openMachineMenu(page)
  await menu.getByRole("menuitemcheckbox", { name: /^Disc interface/u }).click()

  await expect(element.locator("colophon-disc-interface")).toHaveCount(0)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(false)
  await expect
    .poll(async () => (await stored(page)).machine)
    .toEqual({ attributes: { machine: "cpc6128", "crtc-type": "1" }, discInterface: false })
})

test("files the machine does not take are left out, and a snapshot for the other machine can start a session of its own", async function ({
  page
}) {
  await newSession(page, "CPC6128")
  await drop(
    page,
    [
      { name: "notes.txt", bytes: [] },
      { name: "parked.z80", bytes: parkedSnapshot() }
    ],
    "colophon-session"
  )

  const dialog = page.getByRole("dialog")

  await expect(dialog.locator("li", { hasText: "notes.txt" })).toContainText(
    "Nothing in these machines reads it."
  )
  await expect(dialog.locator("li", { hasText: "parked.z80" })).toContainText(
    "It is not for a CPC6128."
  )
  await expect(dialog.getByRole("status")).toHaveText("Nothing here goes into this machine.")
  await expect(dialog.getByRole("button", { name: "Put it in" })).toBeDisabled()

  await dialog.getByRole("button", { name: "A new ZX Spectrum 48K session instead" }).click()

  await expect(dialog.getByRole("heading")).toHaveText("A new session from what you dropped")
  await expect(dialog.locator(".reason")).toHaveText(
    "Of these machines, only the ZX Spectrum takes parked.z80."
  )
  await expect(dialog.locator("li")).toHaveCount(1)

  const before = page.url()

  await dialog.getByRole("button", { name: "Create session" }).click()
  await page.waitForURL(url => url.href != before)

  const element = await whenStanding(page)

  await element.evaluate(host => host.machine.stop())
  await expect(page.locator("colophon-session > header .machine")).toContainText("ZX Spectrum 48K")
  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(PARKED_AT)
})

test("a file that cannot be read is named in the session's heading", async function ({ page }) {
  await newSession(page, "CPC6128")
  await drop(page, [{ name: "broken.noi", bytes: [0x21] }], "colophon-session")
  await page.getByRole("dialog").getByRole("button", { name: "Put it in" }).click()

  const problem = page.locator('colophon-session > header [role="status"]')

  await expect(problem).toHaveText("broken.noi is not a symbol file this debugger can read")

  const menu = await openMachineMenu(page)

  await menu.getByRole("menuitem", { name: /^Reset/u }).click()

  await expect(problem).toHaveText("")
})

test("a disc the machine refuses as it is built is let go, and the machine is built without it", async function ({
  page
}) {
  const element = await newSession(page, "CPC464"),
    problem = page.locator('colophon-session > header [role="status"]')

  await drop(page, [{ name: "bad.dsk", bytes: [1, 2, 3] }], "colophon-session")
  await page.getByRole("dialog").getByRole("button", { name: "Build it again" }).click()

  await expect(problem).toHaveText(/^Drive A refuses bad\.dsk/u)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)
  await expect(element.locator("colophon-disc-drive[src]")).toHaveCount(0)

  await page.reload()

  await whenStanding(page)
  await expect(problem).toHaveText("")
  expect(await drawersOf(element)).toEqual([null, null])
})

test("a snapshot for the other machine is not put into this one, whatever it is called", async function ({
  page
}) {
  await newSession(page, "ZX Spectrum 48K")
  await drop(page, [{ name: "abduction.sna", bytes: bytesOf(ABDUCTION) }], "colophon-session")

  const dialog = page.getByRole("dialog")

  await expect(dialog.locator("li")).toContainText("It is not for a ZX Spectrum 48K.")
  await expect(dialog.getByRole("status")).toHaveText("Nothing here goes into this machine.")
  await expect(dialog.getByRole("button", { name: "A new CPC6128 session instead" })).toBeVisible()
})

test("files left out stay out, and no new session is offered for this machine's own", async function ({
  page
}) {
  await newSession(page, "CPC6128")
  await drop(
    page,
    [
      { name: "one.dsk", bytes: Array.from(blankDisc()) },
      { name: "two.dsk", bytes: Array.from(blankDisc()) }
    ],
    "colophon-session"
  )

  const dialog = page.getByRole("dialog"),
    one = dialog.getByLabel("Where one.dsk goes"),
    two = dialog.getByLabel("Where two.dsk goes")

  await expect(one).toHaveValue("drive-0")
  await expect(two).toHaveValue("drive-1")

  await two.selectOption("drive-0")

  await expect(one).toHaveValue("drive-1")

  await one.selectOption("")
  await two.selectOption("")

  await expect(one).toHaveValue("")
  await expect(dialog.getByRole("status")).toHaveText("Nothing here goes into this machine.")
  await expect(dialog.locator('[data-action="new-session"]')).toBeHidden()
})

test("a damaged file in a zip is named and left out, and the rest of it goes in", async function ({
  page
}) {
  const archive = zipOf([
      ["broken.tzx", multiloadTzx([[1, 2, 3]])],
      ["games.dsk", Array.from(blankDisc())]
    ]),
    packedFrom = 30 + "broken.tzx".length

  archive[packedFrom] = 0xff

  await page.goto("/")
  await drop(page, [{ name: "games.zip", bytes: archive }])

  const dialog = page.getByRole("dialog")

  await expect(dialog.locator("li", { hasText: "broken.tzx" })).toContainText(
    "It is damaged, and cannot be unpacked."
  )
  await expect(dialog.getByRole("radio", { name: "CPC6128" })).toBeChecked()
  await expect(dialog.getByLabel("Where games.dsk goes")).toHaveValue("drive-0")
})

test("a session is renamed and duplicated from the list", async function ({ page }) {
  await newSession(page, "CPC6128")
  await page.getByRole("link", { name: "Sessions" }).click()

  await chooseFromRow(page, "CPC6128", "Rename")

  const renaming = page.locator("colophon-sessions input.rename")

  await expect(renaming).toBeFocused()
  await renaming.fill("Abduction")
  await renaming.press("Enter")

  await expect(sessionRows(page).getByRole("link")).toHaveText(["Abduction"])

  await chooseFromRow(page, "Abduction", "Duplicate")

  await expect(sessionRows(page).getByRole("link")).toHaveText(["Abduction", "Abduction copy"])
})

test("a session deleted from the list can be brought back while it says so, and its address then shows the list", async function ({
  page
}) {
  await newSession(page, "CPC6128")

  const address = page.url()

  await page.getByRole("link", { name: "Sessions" }).click()
  await chooseFromRow(page, "CPC6128", "Delete")

  const notice = page.locator("colophon-sessions .toast")

  await expect(sessionRows(page)).toHaveCount(0)
  await expect(notice).toContainText("Deleted “CPC6128”.")

  await notice.getByRole("button", { name: "Undo" }).click()

  await expect(sessionRows(page)).toHaveCount(1)

  await chooseFromRow(page, "CPC6128", "Delete")
  await expect(sessionRows(page)).toHaveCount(0)

  await page.goto(address)
  await expect(page.getByRole("heading", { name: "Sessions" })).toBeVisible()
  await expect(page.locator("colophon-session")).toHaveCount(0)
})

test("a session deleted in another tab is not brought back by the one still showing it", async function ({
  page,
  context
}) {
  const element = await newSession(page, "CPC6128"),
    otherTab = await context.newPage()

  await otherTab.goto("/")
  await chooseFromRow(otherTab, "CPC6128", "Delete")
  await expect(sessionRows(otherTab)).toHaveCount(0)

  await element.locator("colophon-monitor").evaluate(panel => panel.setAttribute("zoom", "2"))
  await expect.poll(() => stored(page)).toBeUndefined()

  await otherTab.reload()
  await expect(otherTab.locator("colophon-sessions .empty")).toBeVisible()
})

test("a session exported as a page pins the debugger the list names, and comes back with its machine, files and panels when dropped", async function ({
  page
}) {
  const manifest = readFileSync("package.json", "utf8"),
    { version } = JSON.parse(manifest)

  await page.goto("/")
  await drop(page, [{ name: "parked.z80", bytes: parkedSnapshot() }])
  await page.getByRole("dialog").getByRole("button", { name: "Create session" }).click()
  await whenStanding(page)

  const exported = await stored(page)

  await page.locator("colophon-session > header").getByRole("link", { name: "Sessions" }).click()
  await expect(page.locator("colophon-sessions footer")).toHaveText(`Colophon Debugger ${version}`)

  const downloading = page.waitForEvent("download")

  await chooseFromRow(page, "Parked", "Export as a page")

  const download = await downloading,
    path = await download.path(),
    written = readFileSync(path, "utf8")

  expect(download.suggestedFilename()).toBe("Parked.html")
  expect(written).toContain(
    `<script type="module" src="https://cdn.jsdelivr.net/npm/colophon-debugger@${version}/dist/colophon-debugger.js"></script>`
  )
  expect(written).toMatch(
    /<colophon-debugger machine="spectrum48" snapshot="data:[^"#]*#parked\.z80">/u
  )

  await drop(page, [{ name: "Parked.html", bytes: bytesOf(path) }])

  const dialog = page.getByRole("dialog")

  await expect(dialog.getByRole("heading")).toHaveText("A new session from Parked.html")
  await expect(dialog.getByLabel("Name")).toHaveAttribute("placeholder", "Parked")
  await expect(dialog.getByLabel("Where parked.z80 goes")).toHaveValue("snapshot")
  await expect(dialog.getByRole("status")).toHaveText(
    "Creates a ZX Spectrum 48K session named “Parked”, which starts from parked.z80. The Controls and Monitor panels join the bench."
  )

  await dialog.getByRole("button", { name: "Create session" }).click()
  await page.waitForURL(/\?session=\d+$/u)

  const element = await whenStanding(page),
    brought = await stored(page)

  await element.evaluate(host => host.machine.stop())
  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(PARKED_AT)
  expect(brought.name).toBe("Parked (2)")
  expect(brought.machine).toEqual(exported.machine)
  expect(brought.panels).toEqual(exported.panels)
})

test("a session exported from its heading is written as it stands", async function ({ page }) {
  await page.goto("/")
  await drop(page, [{ name: "parked.z80", bytes: parkedSnapshot() }])
  await page.getByRole("dialog").getByRole("button", { name: "Create session" }).click()
  const element = await whenStanding(page),
    name = page.getByLabel("Session name")

  await name.fill("Parked by the door")
  await name.press("Enter")
  await element.locator("colophon-monitor").evaluate(panel => panel.setAttribute("zoom", "2"))

  const downloading = page.waitForEvent("download")

  await page.getByRole("button", { name: "Export as a page" }).click()

  const download = await downloading,
    path = await download.path(),
    written = readFileSync(path, "utf8")

  expect(download.suggestedFilename()).toBe("Parked by the door.html")
  expect(written).toContain("<title>Parked by the door</title>")
  expect(written).toMatch(/<colophon-monitor[^>]* zoom="2"/u)
  expect(written).toMatch(
    /<colophon-debugger machine="spectrum48" snapshot="data:[^"#]*#parked\.z80">/u
  )
})

test("a page written by hand, dropped on a session, makes a new one from what it holds and names what it does not", async function ({
  page
}) {
  const base64 = readFileSync(ABDUCTION).toString("base64"),
    written = html`<!doctype html>
      <html>
        <head>
          <title>Abduction by hand</title>
          <script
            type="module"
            src="https://cdn.jsdelivr.net/npm/colophon-player@0.8.0/dist/colophon-player.js"
          ></script>
        </head>
        <body>
          <colophon-debugger
            machine="cpc464"
            crtc-type="1"
            snapshot="data:application/octet-stream;base64,${base64}#abduction.sna"
          >
            <colophon-deck></colophon-deck>
            <colophon-disc-interface>
              <colophon-disc-drive unit="0" src="games.dsk"></colophon-disc-drive>
              <colophon-disc-drive unit="1"></colophon-disc-drive>
            </colophon-disc-interface>
            <colophon-monitor zoom="3" style="left: 2rem; top: 3rem"></colophon-monitor>
            <p>Press 1 to play.</p>
          </colophon-debugger>
        </body>
      </html>`,
    encoded = Buffer.from(written),
    bytes = Array.from(encoded)

  await newSession(page, "CPC6128")
  await drop(page, [{ name: "abduction.html", bytes }], "colophon-session")

  const dialog = page.getByRole("dialog")

  await expect(dialog.getByRole("heading")).toHaveText("A new session from abduction.html")
  await expect(dialog.locator("li", { hasText: "games.dsk" })).toContainText(
    "The page names it but does not hold it."
  )
  await expect(dialog.getByRole("status")).toHaveText(
    "Creates a CPC464 session named “Abduction by hand”, which starts from abduction.sna, with a disc interface fitted. The Monitor panel joins the bench."
  )

  const before = page.url()

  await dialog.getByRole("button", { name: "Create session" }).click()
  await page.waitForURL(url => url.href != before)
  await whenStanding(page)

  await expect(page.locator("colophon-session > header .machine")).toContainText(
    "from abduction.sna"
  )
  expect(await stored(page)).toMatchObject({
    name: "Abduction by hand",
    machine: { attributes: { machine: "cpc464", "crtc-type": "1" }, discInterface: true },
    panels: [
      { localName: "colophon-monitor", attributes: { zoom: "3" }, left: "2rem", top: "3rem" }
    ]
  })
})

test("a page made by a newer debugger is refused, naming the version that made it", async function ({
  page
}) {
  const written = html`<!doctype html>
      <script
        type="module"
        src="https://cdn.jsdelivr.net/npm/colophon-debugger@99.0.0/dist/colophon-debugger.js"
      ></script>
      <colophon-debugger machine="cpc6128"></colophon-debugger>`,
    encoded = Buffer.from(written),
    bytes = Array.from(encoded)

  await page.goto("/")
  await drop(page, [{ name: "later.html", bytes }])

  await expect(page.getByRole("dialog").locator("li", { hasText: "later.html" })).toContainText(
    "It was made by Colophon Debugger 99.0.0, newer than this one."
  )
})

test("a page that names no machine or unit is read as the debugger builds it", async function ({
  page
}) {
  const blank = blankDisc(),
    base64 = Buffer.from(blank).toString("base64"),
    written = html`<!doctype html>
      <title>Games</title>
      <colophon-debugger>
        <colophon-disc-interface>
          <colophon-disc-drive
            src="data:application/octet-stream;base64,${base64}#games.dsk"
          ></colophon-disc-drive>
        </colophon-disc-interface>
      </colophon-debugger>`,
    encoded = Buffer.from(written),
    bytes = Array.from(encoded)

  await page.goto("/")
  await drop(page, [{ name: "games.html", bytes }])

  await expect(page.getByRole("dialog").getByRole("status")).toHaveText(
    "Creates a CPC6128 session named “Games”, which starts from its firmware. games.dsk goes into drive A."
  )
})
