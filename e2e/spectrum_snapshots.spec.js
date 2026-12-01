import { SPECTRUM_48, SPECTRUM_PLUS2, bootStopped } from "./machine"
import { expect, test } from "@playwright/test"
import { snaOfPlus2, szxOf48K, z80Of48K } from "./snapshot"

const RAM_BASE = 0x4000,
  BANK_SIZE = 0x4000

// A jump to itself, where every snapshot here leaves the program counter.
const PARK = [0x18, 0xfe],
  PARKED_AT = 0x8000

function parked48K() {
  const ram = new Array(0xc000).fill(0)

  ram.splice(PARKED_AT - RAM_BASE, PARK.length, ...PARK)
  return ram
}

test("a .z80 named in a Spectrum's attributes is read as one", async function ({ page }) {
  const ram = parked48K(),
    image = Buffer.from(z80Of48K(PARKED_AT, ram))

  await page.route("**/e2e-snapshot.z80", function (route) {
    return route.fulfill({ contentType: "application/octet-stream", body: image })
  })

  const machine = { ...SPECTRUM_48, attributes: 'model="spectrum48" snapshot="/e2e-snapshot.z80"' },
    element = await bootStopped(page, machine)

  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(PARKED_AT)
})

test("a .szx named in a Spectrum's attributes is read as one", async function ({ page }) {
  const ram = parked48K(),
    image = Buffer.from(szxOf48K(PARKED_AT, ram))

  await page.route("**/e2e-snapshot.szx", function (route) {
    return route.fulfill({ contentType: "application/octet-stream", body: image })
  })

  const machine = { ...SPECTRUM_48, attributes: 'model="spectrum48" snapshot="/e2e-snapshot.szx"' },
    element = await bootStopped(page, machine)

  expect(await element.evaluate(host => host.machine.z80.pc)).toBe(PARKED_AT)
})

// Bank 2 paged at &C000 as well as &8000, so the file holds it twice: the
// longest SNA either machine has.
test("a +2's .sna holding its paged bank twice fits the room a snapshot is given", async function ({
  page
}) {
  const ram = new Array(8 * BANK_SIZE).fill(0),
    bankRegister = 0x02

  ram.splice(2 * BANK_SIZE, PARK.length, ...PARK)
  ram[7 * BANK_SIZE] = 0xa5

  const sna = snaOfPlus2(PARKED_AT, bankRegister, ram),
    image = Buffer.from(sna)

  await page.route("**/e2e-snapshot.sna", function (route) {
    return route.fulfill({ contentType: "application/octet-stream", body: image })
  })

  const machine = {
      ...SPECTRUM_PLUS2,
      attributes: 'model="spectrumplus2" snapshot="/e2e-snapshot.sna"'
    },
    element = await bootStopped(page, machine),
    stood = await element.evaluate(host => ({
      pc: host.machine.z80.pc,
      atC000: host.machine.peek(0xc000),
      bank7: host.machine.ram[7 * 0x4000]
    }))

  expect(image.length).toBe(147487)
  expect(stood).toEqual({ pc: PARKED_AT, atC000: PARK[0], bank7: 0xa5 })
})
