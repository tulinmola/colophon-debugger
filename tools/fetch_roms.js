// Fetched through the emulator's script, never through FIRMWARE: firmware.test.js
// checks FIRMWARE's pins against these bytes, and bytes fetched by those pins
// would match them whatever they were.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { resolve } from "node:path"

const ROOT = resolve(fileURLToPath(import.meta.url), "../.."),
  EMULATOR_DIR = resolve(ROOT, process.env.EMULATOR_DIR ?? "../colophon-emulator"),
  ROMS_DIR = resolve(ROOT, "roms")

if (!existsSync(resolve(EMULATOR_DIR, "src"))) {
  console.error(`no emulator at ${EMULATOR_DIR} — set EMULATOR_DIR to your checkout`)
  process.exit(1)
}

execFileSync("sh", [resolve(EMULATOR_DIR, "tools/fetch-roms.sh")], { stdio: "inherit" })

const fetched = resolve(EMULATOR_DIR, "roms")

mkdirSync(ROMS_DIR, { recursive: true })
for (const name of readdirSync(fetched)) {
  if (name.endsWith(".rom")) {
    copyFileSync(resolve(fetched, name), resolve(ROMS_DIR, name))
  }
}

console.log(`roms are in ${ROMS_DIR}`)
