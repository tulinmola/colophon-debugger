import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the controls standing in the past", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-controls></colophon-controls>`)

  await playAbduction(element)
  await element.evaluate(function (host) {
    for (let frame = 0; frame < 30; frame++) {
      host.machine.stepBackFrame()
    }
  })

  await expect(page.locator("colophon-controls")).toHaveScreenshot(["controls", "controls@2x.png"])
})
