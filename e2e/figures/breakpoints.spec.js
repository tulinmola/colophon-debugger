import { FIGURE, MUTED_ABDUCTION, openFigure, playAbduction, runToBreakpoint } from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

function setBreakpoints(element) {
  return element.evaluate(function (host) {
    const { machine, symbols } = host,
      gameStep = symbols.addressOf("_game_step"),
      playerBehavior = symbols.addressOf("_player_behavior"),
      entities = symbols.addressOf("_entities")

    machine.breakpoints.add(gameStep, "execute")
    machine.breakpoints.add(playerBehavior, "execute")
    machine.breakpoints.add(entities, "write", { until: entities + 0x1f, label: "Entities" })
    machine.breakpoints.add(0xbfe2, "read", { until: 0xbfe9 })
    machine.breakpoints.enable(0xbfe2, "read", false)
  })
}

test("the breakpoints, one of them fired", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-breakpoints></colophon-breakpoints>`
  )

  await playAbduction(element)
  await setBreakpoints(element)
  await runToBreakpoint(element)

  await expect(page.locator("colophon-breakpoints")).toHaveScreenshot([
    "breakpoints",
    "breakpoints@2x.png"
  ])
})

test("the form that sets a breakpoint", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-breakpoints></colophon-breakpoints>`
  )

  await playAbduction(element)

  const panel = page.locator("colophon-breakpoints")
  await panel.locator('[data-action="add"]').click()

  await expect(page.locator("colophon-breakpoint-form dialog")).toHaveScreenshot([
    "breakpoints",
    "form@2x.png"
  ])
})
