import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"
import { JOYSTICK_MATRIX } from "../../src/js/emulator/cpc_joysticks"

test.use(FIGURE)

test("the matrix with joystick 0's Fire 2 held", async function ({ page }) {
  const [{ fire2 }] = JOYSTICK_MATRIX

  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-keyboard></colophon-keyboard>`)

  await playAbduction(element)
  await page.locator(`colophon-keyboard label:has(input[name="key${fire2}"])`).click()

  await expect(page.locator("colophon-keyboard")).toHaveScreenshot(["keyboard", "keyboard@2x.png"])
})
