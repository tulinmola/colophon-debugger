import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the volume of a CPC", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-volume></colophon-volume>`)

  await playAbduction(element)
  await element.evaluate(host => host.removeAttribute("muted"))

  await expect(page.locator("colophon-volume")).toHaveScreenshot(["volume", "volume@2x.png"])
})
