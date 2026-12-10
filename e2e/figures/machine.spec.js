import { CPC_6128, machineReady, openBench, pressedByInputOnly } from "../machine"
import { expect, test } from "@playwright/test"
import { FIGURE } from "./figure"

test.use(FIGURE)

test("the notice that asks for a press", async function ({ page }) {
  await page.addInitScript(pressedByInputOnly)

  const element = await openBench(page, CPC_6128)

  await machineReady(element)

  await expect(page.locator("colophon-sound-notice")).toHaveScreenshot(["machine", "notice@2x.png"])
})
