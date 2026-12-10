import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"
import { JOYSTICK_MATRIX } from "../../src/js/emulator/cpc_joysticks"

test.use(FIGURE)

test("the touch joystick holding up and right", async function ({ page }) {
  const [{ up, right }] = JOYSTICK_MATRIX

  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-cpc-joystick></colophon-cpc-joystick>`
  )

  await playAbduction(element)
  await element.evaluate(
    function (host, keys) {
      for (const key of keys) {
        host.machine.pressKey(key)
      }
      host.machine.present()
    },
    [up, right]
  )

  await expect(page.locator("colophon-cpc-joystick")).toHaveScreenshot([
    "joystick",
    "joystick@2x.png"
  ])
})
