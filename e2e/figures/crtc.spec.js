import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the 6845 partway down a frame", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-crtc></colophon-crtc>`)

  await playAbduction(element)
  await element.evaluate(function (host) {
    for (let row = 0; row < 12; row++) {
      host.machine.stepRow()
    }
  })

  await expect(page.locator("colophon-crtc")).toHaveScreenshot(["crtc", "crtc@2x.png"])
})
