import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the Gate Array in play", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-gate-array></colophon-gate-array>`
  )

  await playAbduction(element)

  await expect(page.locator("colophon-gate-array")).toHaveScreenshot([
    "gate-array",
    "gate-array@2x.png"
  ])
})

test("the thirty-two colours, opened from an ink", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-gate-array></colophon-gate-array>`
  )

  await playAbduction(element)

  const panel = page.locator("colophon-gate-array")
  await panel.locator(".swatch").nth(1).click()

  await expect(page.locator("colophon-ink-form dialog")).toHaveScreenshot([
    "gate-array",
    "colours@2x.png"
  ])
})
