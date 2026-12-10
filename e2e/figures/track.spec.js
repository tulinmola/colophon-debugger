import { FIGURE, MUTED_6128_WITH_DISC, openFigure } from "./figure"
import { expect, test } from "@playwright/test"
import { catalogue } from "./catalogue"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

test("the track under drive A's head", async function ({ page }) {
  await serveGameFiles(page)

  const element = await openFigure(
    page,
    MUTED_6128_WITH_DISC,
    `<colophon-track unit="0"></colophon-track>`
  )

  await catalogue(element, 30)

  await expect(page.locator("colophon-track")).toHaveScreenshot(["track", "track@2x.png"])
})
