import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction, runToBreakpoint } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

test("the listing stopped at the game's step", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-disassembly lines="16"></colophon-disassembly>`
  )

  await playAbduction(element)
  await element.evaluate(function (host) {
    const { machine, symbols } = host,
      gameStep = symbols.addressOf("_game_step")

    machine.breakpoints.add(gameStep, "execute")
    machine.breakpoints.add(gameStep + 9, "execute")
  })
  await runToBreakpoint(element)

  await expect(page.locator("colophon-disassembly")).toHaveScreenshot([
    "disassembly",
    "disassembly@2x.png"
  ])
})
