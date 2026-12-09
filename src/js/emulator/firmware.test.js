import { describe, expect, it } from "vitest"
import { FIRMWARE } from "./firmware"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"

function sha256Of(name) {
  const bytes = readFileSync(new URL(`../../../roms/${name}`, import.meta.url))

  return createHash("sha256").update(bytes).digest("hex")
}

describe("the firmware a page fetches", function () {
  it("is pinned to the images the tests run", function () {
    for (const [name, { sha256 }] of Object.entries(FIRMWARE)) {
      expect(sha256Of(name), name).toBe(sha256)
    }
  })
})
