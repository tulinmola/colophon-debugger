import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

const PANELS = `
  <colophon-controls style="left: 1rem; top: 1rem"></colophon-controls>
  <colophon-monitor style="left: 1rem; top: 10rem"></colophon-monitor>
  <colophon-profile style="left: 1rem; top: 32rem" start="_game_step" frames="3" lines="9"></colophon-profile>
  <colophon-disassembly style="left: 40rem; top: 1rem" lines="14"></colophon-disassembly>
  <colophon-z80 style="left: 40rem; top: 23rem"></colophon-z80>
  <colophon-memory-overview style="left: 65rem; top: 1rem"></colophon-memory-overview>
  <colophon-symbols style="left: 65rem; top: 27rem" lines="14"></colophon-symbols>
`

test("a bench around Abduction", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, PANELS)

  await playAbduction(element)
  await page.locator("colophon-profile .strip button").nth(-4).click()

  await expect(element).toHaveScreenshot(["bench@2x.png"])
})
