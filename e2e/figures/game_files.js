import { blankDisc } from "../disc"
import { multiloadTzx } from "../tape"
import { readFileSync } from "node:fs"

const COUNTING_BLOCK = Array.from({ length: 2048 }, (_, index) => index & 0xff)

const GAME_FILES = {
  "game.sna": () => readFileSync("src/public/abduction.sna"),
  "game.noi": () => readFileSync("src/public/abduction.noi"),
  "game.dsk": function () {
    const image = blankDisc()

    return Buffer.from(image)
  },
  "game.tzx": function () {
    const image = multiloadTzx([COUNTING_BLOCK, COUNTING_BLOCK])

    return Buffer.from(image)
  }
}

export async function serveGameFiles(page) {
  for (const [name, contents] of Object.entries(GAME_FILES)) {
    await page.route(`**/${name}`, function (route) {
      const body = contents()

      return route.fulfill({ contentType: "application/octet-stream", body })
    })
  }
}
