import { FIGURE, MUTED_6128_WITH_DISC, openFigure } from "./figure"
import { expect, test } from "@playwright/test"
import { catalogue } from "./catalogue"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

test("the drawers with a disc in drive A", async function ({ page }) {
  await serveGameFiles(page)

  const element = await openFigure(page, MUTED_6128_WITH_DISC, `<colophon-disc></colophon-disc>`)

  await catalogue(element, 100)

  await expect(page.locator("colophon-disc")).toHaveScreenshot(["disc", "disc@2x.png"])
})
