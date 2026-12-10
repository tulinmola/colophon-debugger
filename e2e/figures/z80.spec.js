import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the processor after one instruction", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-z80></colophon-z80>`)

  await playAbduction(element)
  await element.evaluate(host => host.machine.step())

  await expect(page.locator("colophon-z80")).toHaveScreenshot(["z80", "z80@2x.png"])
})
