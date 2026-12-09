import { ORIGIN, SPECTRUM_48, SPECTRUM_PLUS2, bootStopped, placeProgram, step } from "./machine"
import { expect, test } from "@playwright/test"

const NOP = [0x00],
  IDLING = [[ORIGIN, NOP]]

const PARTS = [
  [SPECTRUM_48, "ULA Ferranti 6C001"],
  [SPECTRUM_PLUS2, "ULA Ferranti 7K010"]
]

for (const [machine, heading] of PARTS) {
  test(`the panel names the part ${machine.attributes} carries`, async function ({ page }) {
    await bootStopped(page, machine, "<colophon-ula></colophon-ula>")

    await expect(page.locator("colophon-ula h2")).toHaveText(heading)
  })
}

test("the panel lights a border typed into it and the column a step moved, and the border goes out when the machine moves", async function ({
  page
}) {
  const element = await bootStopped(page, SPECTRUM_48, "<colophon-ula></colophon-ula>"),
    border = page.locator('colophon-ula input[name="border"]'),
    column = page.locator('colophon-ula output[name="Column"]')

  await placeProgram(element, IDLING)
  await border.fill("2")
  await border.press("Enter")
  await expect(border).toHaveClass(/changed/u)

  await element.evaluate(host => host.machine.changed())
  await expect(border).toHaveClass(/changed/u)

  await step(element)
  await expect(border).not.toHaveClass(/changed/u)
  await expect(column).toHaveClass(/changed/u)
})
