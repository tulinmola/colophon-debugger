import { CPC_464, CPC_6128, SPECTRUM_48, collectFailures, machineReady, openBench } from "./machine"
import { expect, test } from "@playwright/test"
import { FIRMWARE } from "../src/js/emulator/firmware"
import { createHash } from "node:crypto"

function sha256Of(bytes) {
  return createHash("sha256").update(bytes).digest("hex")
}

test("every copy the debugger names holds the image pinned for it", async function ({ request }) {
  for (const [name, { sha256, url }] of Object.entries(FIRMWARE)) {
    const response = await request.get(url),
      bytes = await response.body()

    expect(sha256Of(bytes), name).toBe(sha256)
  }
})

test("a firmware that cannot be fetched, or is not the image pinned for it, stops the machine being built, is named, and is not kept", async function ({
  page
}) {
  const cpc464 = FIRMWARE["cpc464.rom"],
    spectrum48 = FIRMWARE["spectrum48.rom"],
    zeros = Buffer.alloc(0x4000)

  await page.route(cpc464.url, route => route.abort())
  await page.route(spectrum48.url, function (route) {
    return route.fulfill({ body: zeros })
  })
  await collectFailures(page, "machine:failed")

  const unfetched = await openBench(page, CPC_464)

  await expect
    .poll(() => page.evaluate(() => window.failures))
    .toEqual([`cpc464.rom could not be fetched from ${cpc464.url}`])
  expect(await unfetched.evaluate(host => !host.machine)).toBe(true)

  const refused = await openBench(page, SPECTRUM_48)

  await expect
    .poll(() => page.evaluate(() => window.failures))
    .toEqual([
      `spectrum48.rom fetched as ${sha256Of(zeros)}, which is not the ${spectrum48.sha256} it is pinned to`
    ])
  expect(await refused.evaluate(host => !host.machine)).toBe(true)
  expect(await page.evaluate(() => localStorage.length)).toBe(0)
})

test("a firmware fetched once is kept, and builds the machine again with its source out of reach", async function ({
  page
}) {
  const fetching = await openBench(page, CPC_6128)

  await machineReady(fetching)
  await page.route("https://raw.githubusercontent.com/**", route => route.abort())

  const kept = await openBench(page, CPC_6128)

  await machineReady(kept)
})
