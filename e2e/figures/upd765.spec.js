import { FIGURE, MUTED_6128_WITH_DISC, openFigure } from "./figure"
import { expect, test } from "@playwright/test"
import { catalogue } from "./catalogue"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

const FRAMES_WAITED = 200

function runToAbnormalEnd(element) {
  return element.evaluate(function (host, frames) {
    const { machine } = host

    for (let frame = 0; frame < frames; frame++) {
      const { fdc } = machine

      if (fdc.interruptCode == "abnormal" && fdc.endOfCylinder && fdc.phase != "execution") {
        machine.present()
        return true
      }

      machine.runFrames(1)
    }

    return false
  }, FRAMES_WAITED)
}

test("the controller after a read that ended as every read on a CPC does", async function ({
  page
}) {
  await serveGameFiles(page)

  const element = await openFigure(
    page,
    MUTED_6128_WITH_DISC,
    `<colophon-upd765></colophon-upd765>`
  )

  await catalogue(element, 0)

  const ended = await runToAbnormalEnd(element)

  expect(ended).toBe(true)

  await expect(page.locator("colophon-upd765")).toHaveScreenshot(["upd765", "upd765@2x.png"])
})
