import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the passes of Abduction's loop, one of them opened", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-profile start="_game_step" frames="3" lines="14"></colophon-profile>`
  )

  await playAbduction(element)
  await page.locator("colophon-profile .strip button").nth(-4).click()

  await expect(page.locator("colophon-profile")).toHaveScreenshot(["profile", "profile@2x.png"])
})
