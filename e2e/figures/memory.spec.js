import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction, runFrames } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the game's entities after a frame", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-memory label="Entities" base="_entities" lines="8"></colophon-memory>`
  )

  await playAbduction(element)
  await runFrames(element, 1)
  await element.evaluate(host => host.machine.stepFrame())

  await expect(page.locator("colophon-memory")).toHaveScreenshot(["memory", "memory@2x.png"])
})
