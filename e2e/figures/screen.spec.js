import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

const GAME_SCREEN = `<colophon-cpc-screen
  label="Game screen"
  view="beam heat"
  base="&C000"
  width="102"
  height="160"
  mode="0"
  palette="&1F &14 &04 &0E &18 &0C &0D &16 &00 &15 &07 &0F &13 &1A &0A &0B"
></colophon-cpc-screen>`

test("the game's screen stopped halfway down the beam", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, GAME_SCREEN)

  await playAbduction(element)
  await element.evaluate(function (host) {
    for (let line = 0; line < 170; line++) {
      host.machine.stepScanline()
    }
  })

  await expect(page.locator("colophon-cpc-screen")).toHaveScreenshot(["screen", "screen@2x.png"])
})
