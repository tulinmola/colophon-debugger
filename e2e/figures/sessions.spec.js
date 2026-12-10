import { expect, test } from "@playwright/test"
import { FIGURE } from "./figure"
import { drop } from "../drop"
import { machineReady } from "../machine"
import { readFileSync } from "node:fs"
import { zipOf } from "../zip"

test.use(FIGURE)

const OPENED = new Date("2026-12-10T10:30:00"),
  OPENED_LATER = new Date("2026-12-10T10:45:00")

// The release number would change the figure with every release.
const WITHOUT_RELEASE = "colophon-sessions footer { visibility: hidden }"

function abductionZip() {
  const files = [
      ["Abduction/abduction.sna", "src/public/abduction.sna"],
      ["Abduction/abduction.noi", "src/public/abduction.noi"]
    ],
    entries = files.map(function ([name, path]) {
      const contents = readFileSync(path)

      return [name, Array.from(contents)]
    }),
    bytes = zipOf(entries)

  return { name: "abduction.zip", bytes }
}

async function backToTheList(page) {
  const element = page.locator("colophon-session colophon-debugger")

  await machineReady(element)
  await page.locator("colophon-session .back").click()
}

test("a zip dropped on the list, and the dialog that asks", async function ({ page }) {
  const zip = abductionZip()

  await page.goto("/")
  await drop(page, [zip])

  await expect(page.getByRole("dialog")).toHaveScreenshot(["sessions", "drop@2x.png"])
})

test("the list with two sessions kept, the most recent first", async function ({ page }) {
  const zip = abductionZip(),
    machines = page.locator("colophon-sessions .machines")

  await page.clock.setFixedTime(OPENED)
  await page.goto("/")
  await machines.getByRole("button", { name: "ZX Spectrum 48K" }).click()
  await backToTheList(page)
  await page.clock.setFixedTime(OPENED_LATER)
  await drop(page, [zip])
  await page.getByRole("dialog").locator("button.primary").click()
  await backToTheList(page)
  await page.addStyleTag({ content: WITHOUT_RELEASE })

  await expect(page.locator("colophon-sessions main")).toHaveScreenshot(["sessions", "list@2x.png"])
})
