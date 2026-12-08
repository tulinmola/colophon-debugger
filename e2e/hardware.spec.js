import {
  CPC_464,
  CPC_6128,
  DISC_INTERFACE,
  bootStopped,
  collectFailures,
  countReboots,
  drawersOf,
  openBench
} from "./machine"
import { expect, test } from "@playwright/test"
import { blankDisc } from "./disc"
import { html } from "../src/js/lang"

function withDrives(machine, drives) {
  const hardware = html`<colophon-deck></colophon-deck>
    <colophon-disc-interface>${drives}</colophon-disc-interface>`

  return { ...machine, hardware }
}

async function serveDiscs(page) {
  const image = Buffer.from(blankDisc())

  await page.route("**/*.dsk", function (route) {
    return route.fulfill({ contentType: "application/octet-stream", body: image })
  })
}

function discDrive(page, unit) {
  return page.locator(`colophon-disc-drive[unit="${unit}"]`)
}

test("a 464 reads a disc only once a disc interface is fitted to it", async function ({ page }) {
  await serveDiscs(page)

  const drives = html`<colophon-disc-drive unit="0" src="/e2e-blank.dsk"></colophon-disc-drive>`,
    fitted = await bootStopped(page, withDrives(CPC_464, drives))

  expect(await fitted.evaluate(host => host.machine.discInterface)).toBe(true)
  expect(await drawersOf(fitted)).toEqual(["e2e-blank.dsk", null])

  const bare = await bootStopped(page, CPC_464)

  expect(await bare.evaluate(host => host.machine.discInterface)).toBe(false)
})

test("a disc interface fitted to a running machine builds it again with one, and taken off builds it again without", async function ({
  page
}) {
  const element = await bootStopped(page, CPC_464)

  await countReboots(element)
  await element.evaluate(function (host, discInterface) {
    host.insertAdjacentHTML("afterbegin", discInterface)
  }, DISC_INTERFACE)
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(true)

  await page.locator("colophon-disc-interface").evaluate(discInterface => discInterface.remove())
  await expect.poll(() => element.evaluate(host => host.machine?.discInterface)).toBe(false)
  expect(await element.evaluate(host => host.reboots)).toBe(2)
})

test("a disc given to a running machine goes in without a reboot, and comes out when taken away", async function ({
  page
}) {
  await serveDiscs(page)

  const element = await bootStopped(page, CPC_6128)

  await countReboots(element)
  await discDrive(page, 1).evaluate(drive => drive.setAttribute("src", "/first.dsk"))
  await expect.poll(() => drawersOf(element)).toEqual([null, "first.dsk"])

  await discDrive(page, 1).evaluate(drive => drive.setAttribute("src", "/second.dsk"))
  await expect.poll(() => drawersOf(element)).toEqual([null, "second.dsk"])

  await discDrive(page, 1).evaluate(drive => drive.removeAttribute("src"))
  await expect.poll(() => drawersOf(element)).toEqual([null, null])

  await discDrive(page, 0).evaluate(drive => drive.setAttribute("src", "/third.dsk"))
  await expect.poll(() => drawersOf(element)).toEqual(["third.dsk", null])

  await discDrive(page, 0).evaluate(drive => drive.remove())
  await expect.poll(() => drawersOf(element)).toEqual([null, null])
  expect(await element.evaluate(host => host.reboots)).toBe(0)
})

test("a disc its drive refuses stops the machine being built, and one put right builds it", async function ({
  page
}) {
  await serveDiscs(page)
  await page.route("**/rubbish.dsk", function (route) {
    return route.fulfill({ contentType: "application/octet-stream", body: Buffer.alloc(512) })
  })
  await collectFailures(page, "machine:failed")

  const drives = html`<colophon-disc-drive unit="0" src="/rubbish.dsk"></colophon-disc-drive>`,
    element = await openBench(page, withDrives(CPC_6128, drives))

  await expect
    .poll(() => page.evaluate(() => window.failures))
    .toEqual([expect.stringMatching(/^Drive A refuses rubbish\.dsk: /u)])
  expect(await element.evaluate(host => !host.machine)).toBe(true)

  await discDrive(page, 0).evaluate(drive => drive.setAttribute("src", "/games.dsk"))
  await expect.poll(() => element.evaluate(host => host.machine != null)).toBe(true)
  expect(await drawersOf(element)).toEqual(["games.dsk", null])
})

test("a machine moved with its disc interface and its disc stays as it was", async function ({
  page
}) {
  await serveDiscs(page)

  const drives = html`<colophon-disc-drive unit="0" src="/games.dsk"></colophon-disc-drive>`,
    element = await bootStopped(page, withDrives(CPC_6128, drives))

  await countReboots(element)

  const kept = await element.evaluate(async function (host) {
    const { machine } = host

    machine.drives[0].floppy.writeProtected = true
    document.body.append(host)
    await new Promise(function (resolve) {
      setTimeout(resolve, 200)
    })

    return host.machine == machine && machine.drives[0].floppy.writeProtected
  })

  expect(kept).toBe(true)
  expect(await element.evaluate(host => host.reboots)).toBe(0)
})

test("a disc that arrives while the others are being fetched builds the machine again with it", async function ({
  page
}) {
  let release = null

  const held = new Promise(function (resolve) {
      release = resolve
    }),
    image = Buffer.from(blankDisc())

  await serveDiscs(page)
  await page.route("**/slow.dsk", async function (route) {
    await held

    return route.fulfill({ contentType: "application/octet-stream", body: image })
  })
  await page.addInitScript(function () {
    customElements.whenDefined("colophon-disc-drive").then(function () {
      const DiscDriveElement = customElements.get("colophon-disc-drive"),
        devicePrototype = Object.getPrototypeOf(DiscDriveElement.prototype),
        { get: getMedium } = Object.getOwnPropertyDescriptor(devicePrototype, "medium")

      Object.defineProperty(devicePrototype, "medium", {
        get() {
          window.mediaAsked = true
          return getMedium.call(this)
        }
      })
    })
  })

  const drives = html`<colophon-disc-drive unit="0" src="/slow.dsk"></colophon-disc-drive>
      <colophon-disc-drive unit="1"></colophon-disc-drive>`,
    element = await openBench(page, withDrives(CPC_6128, drives))

  await page.waitForFunction(() => window.mediaAsked)
  await discDrive(page, 1).evaluate(drive => drive.setAttribute("src", "/late.dsk"))
  release()

  await expect.poll(() => element.evaluate(host => host.machine != null)).toBe(true)
  expect(await drawersOf(element)).toEqual(["slow.dsk", "late.dsk"])
})

test("a disc given and taken away in one breath leaves the drive empty and refuses nothing", async function ({
  page
}) {
  await serveDiscs(page)
  await collectFailures(page, "medium:failed")

  const element = await bootStopped(page, CPC_6128)

  const failures = await discDrive(page, 1).evaluate(async function (drive) {
    drive.setAttribute("src", "/fleeting.dsk")
    drive.removeAttribute("src")
    await new Promise(function (resolve) {
      setTimeout(resolve, 200)
    })

    return window.failures
  })

  expect(failures).toEqual([])
  expect(await drawersOf(element)).toEqual([null, null])
})

test("a drive moved to another machine takes its disc with it", async function ({ page }) {
  await serveDiscs(page)

  const drives = html`<colophon-disc-drive unit="0" src="/games.dsk"></colophon-disc-drive>`

  await bootStopped(page, withDrives(CPC_6128, drives))
  await page.evaluate(function () {
    document.body.insertAdjacentHTML(
      "beforeend",
      '<colophon-debugger machine="cpc6128"><colophon-disc-interface></colophon-disc-interface></colophon-debugger>'
    )
  })

  const first = page.locator("colophon-debugger").first(),
    second = page.locator("colophon-debugger").last()

  await expect.poll(() => second.evaluate(host => host.machine != null)).toBe(true)
  await page.evaluate(function () {
    const [from, to] = document.querySelectorAll("colophon-disc-interface")

    to.append(from.querySelector("colophon-disc-drive"))
  })

  await expect.poll(() => drawersOf(first)).toEqual([null, null])
  await expect.poll(() => drawersOf(second)).toEqual(["games.dsk", null])
})
