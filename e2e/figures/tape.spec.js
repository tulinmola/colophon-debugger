import { BOOT_FRAMES, FIGURE, openFigure, runFrames } from "./figure"
import { expect, test } from "@playwright/test"
import { html } from "../../src/js/lang"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

const MUTED_48K_WITH_TAPE = {
  attributes: 'machine="spectrum48" muted',
  hardware: html`<colophon-deck src="/game.tzx"></colophon-deck>`
}

test("a tape turning in a 48K's deck", async function ({ page }) {
  await serveGameFiles(page)

  const element = await openFigure(page, MUTED_48K_WITH_TAPE, `<colophon-tape></colophon-tape>`)

  await runFrames(element, BOOT_FRAMES)
  await page.locator('colophon-tape [data-action="play"]').click()
  await runFrames(element, 400)

  await expect(page.locator("colophon-tape")).toHaveScreenshot(["tape", "tape@2x.png"])
})
