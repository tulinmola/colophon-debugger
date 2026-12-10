import {
  FIGURE,
  MUTED_ABDUCTION,
  clipAround,
  openFigure,
  playAbduction,
  runToBreakpoint
} from "./figure"
import { expect, test } from "@playwright/test"

test.use(FIGURE)

const FIRED_OFFSET = 3,
  WAITING_OFFSET = 7

test("a panel's options, open", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-memory style="left: 1rem; top: 1rem" base="_entities" lines="8"></colophon-memory>`
  )

  await playAbduction(element)

  const panel = page.locator("colophon-memory")
  await panel.locator("colophon-options > button").click()

  const menu = panel.locator("colophon-options form"),
    clip = await clipAround([panel, menu])

  await expect(page).toHaveScreenshot(["panels", "heading@2x.png"], { clip })
})

test("what one step changed", async function ({ page }) {
  const element = await openFigure(page, MUTED_ABDUCTION, `<colophon-crtc></colophon-crtc>`)

  await playAbduction(element)
  await element.evaluate(host => host.machine.stepRow())

  await expect(page.locator("colophon-crtc")).toHaveScreenshot(["panels", "changed@2x.png"])
})

test("the colours", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-disassembly lines="10"></colophon-disassembly>`
  )

  await playAbduction(element)
  await element.evaluate(
    function (host, [firedOffset, waitingOffset]) {
      const { machine } = host

      machine.step()
      machine.breakpoints.add(machine.z80.pc + firedOffset, "execute")
      machine.breakpoints.add(machine.z80.pc + waitingOffset, "execute")
    },
    [FIRED_OFFSET, WAITING_OFFSET]
  )
  await runToBreakpoint(element)

  await expect(page.locator("colophon-disassembly")).toHaveScreenshot(["panels", "colours@2x.png"])
})

test("the right button on an instruction", async function ({ page }) {
  const element = await openFigure(
    page,
    MUTED_ABDUCTION,
    `<colophon-disassembly lines="8"></colophon-disassembly><colophon-memory></colophon-memory>`
  )

  await playAbduction(element)

  const disassembly = page.locator("colophon-disassembly"),
    row = disassembly.locator(".instruction").nth(2)

  await row.click({ button: "right" })

  const menu = page.locator("menu[role=menu]:popover-open"),
    clip = await clipAround([disassembly, menu])

  await expect(page).toHaveScreenshot(["panels", "actions@2x.png"], { clip })
})
