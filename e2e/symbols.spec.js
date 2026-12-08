import { CPC_6128, CPC_6128_NAMED, bootStopped } from "./machine"
import { expect, test } from "@playwright/test"

test("the symbols list each name at its address, cutting one too long, under a Lines field that starts from the attribute", async function ({
  page
}) {
  await bootStopped(page, CPC_6128_NAMED, '<colophon-symbols lines="5"></colophon-symbols>')

  const cut = page.locator('.name[title="_PLY_AKG_STOPSOUNDEFFECTFROMCHANNEL"]'),
    row = page.locator("colophon-symbols .symbol").filter({ has: cut })

  await expect(page.locator('colophon-symbols input[name="lines"]')).toHaveAttribute("value", "5")
  await expect(row.locator(".name")).toHaveText("_PLY_AKG_STOPS…CTFROMCHANNEL")
  await expect(row.locator(".at")).toHaveText("088D")
})

test("names read from a file the reader picks are listed, and forgetting them empties the list", async function ({
  page
}) {
  const element = await bootStopped(page, CPC_6128, "<colophon-symbols></colophon-symbols>"),
    panel = page.locator("colophon-symbols"),
    count = panel.locator("h2 span")

  await expect(count).toHaveText("(0)")

  await panel.locator("colophon-options > button").click()

  const choosing = page.waitForEvent("filechooser")

  await panel.getByRole("button", { name: "Read names from a file…" }).click()

  const chooser = await choosing

  await chooser.setFiles("src/public/abduction.noi")

  await expect(element).toHaveAttribute("symbols", /#abduction\.noi$/u)
  await expect(count).toHaveText("(506)")

  await panel.locator("colophon-options > button").click()
  await panel.getByRole("button", { name: "Forget them" }).click()

  await expect(element).not.toHaveAttribute("symbols")
  await expect(count).toHaveText("(0)")
})
