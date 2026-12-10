import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the names narrowed to the renderer's", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-symbols lines="12"></colophon-symbols>`
  )

  await playAbduction(element)
  await page.locator('colophon-symbols input[name="filter"]').fill("draw")

  await expect(page.locator("colophon-symbols")).toHaveScreenshot(["symbols", "symbols@2x.png"])
})
