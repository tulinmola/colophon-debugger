import { FIGURE, MUTED_6128_WITH_DISC, openFigure } from "./figure"
import { expect, test } from "@playwright/test"
import { catalogue } from "./catalogue"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

test("drive A turning while CAT reads it", async function ({ page }) {
  await serveGameFiles(page)

  const element = await openFigure(
    page,
    MUTED_6128_WITH_DISC,
    `<colophon-drive unit="0"></colophon-drive>`
  )

  await catalogue(element, 60)

  await expect(page.locator("colophon-drive")).toHaveScreenshot(["drive", "drive@2x.png"])
})
