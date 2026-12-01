import { SPECTRUM_48, SPECTRUM_PLUS2, bootStopped } from "./machine"
import { expect, test } from "@playwright/test"

const PARTS = [
  [SPECTRUM_48, "ULA Ferranti 6C001"],
  [SPECTRUM_PLUS2, "ULA Ferranti 7K010"]
]

for (const [machine, heading] of PARTS) {
  test(`the panel names the part ${machine.attributes} carries`, async function ({ page }) {
    await bootStopped(page, machine, "<colophon-ula></colophon-ula>")

    await expect(page.locator("colophon-ula h2")).toHaveText(heading)
  })
}
