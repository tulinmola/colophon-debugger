import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the monitor in play", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-monitor></colophon-monitor>`)

  await playAbduction(element)

  await expect(page.locator("colophon-monitor")).toHaveScreenshot(["monitor", "monitor@2x.png"])
})
