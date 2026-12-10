import { BOOT_FRAMES, FIGURE, muted, openFigure, runFrames } from "./figure"
import { expect, test } from "@playwright/test"
import { SPECTRUM_48 } from "../machine"

test.use(FIGURE)

const MUTED_48K = muted(SPECTRUM_48)

test("the ULA of a 48K at its prompt", async function ({ page }) {
  const element = await openFigure(page, MUTED_48K, `<colophon-ula></colophon-ula>`)

  await runFrames(element, BOOT_FRAMES)
  await element.evaluate(function (host) {
    for (let line = 0; line < 120; line++) {
      host.machine.stepScanline()
    }
  })

  await expect(page.locator("colophon-ula")).toHaveScreenshot(["ula", "ula@2x.png"])
})
