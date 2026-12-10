import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the processor's 64K, and what one frame did in it", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-memory-overview></colophon-memory-overview>`
  )

  await playAbduction(element)
  await element.evaluate(host => host.machine.stepFrame())

  await expect(page.locator("colophon-memory-overview")).toHaveScreenshot([
    "memory-overview",
    "memory-overview@2x.png"
  ])
})
