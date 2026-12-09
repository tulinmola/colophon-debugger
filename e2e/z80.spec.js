import { CPC_6128, ORIGIN, bootStopped, placeProgram, step } from "./machine"
import { expect, test } from "@playwright/test"

const OR_A = [0xb7],
  SCF = [0x37],
  NOP = [0x00]

const SETTING_CARRY_AND_CLEARING_IT = [[ORIGIN, [...OR_A, ...SCF, ...OR_A, ...NOP]]]

function setA(element, value) {
  return element.evaluate(function (host, a) {
    host.machine.z80.a = a
    host.machine.changed()
  }, value)
}

test("a focused register is left alone by the redraw, even after Escape", async function ({
  page
}) {
  const element = await bootStopped(page, CPC_6128, "<colophon-z80></colophon-z80>"),
    a = page.locator('colophon-z80 input[name="a"]')

  await setA(element, 0x22)
  await a.focus()
  await a.press("Escape")
  await setA(element, 0x33)
  expect(await a.inputValue()).toBe("22")

  await page.locator("colophon-z80 h2").click()
  await element.evaluate(host => host.machine.changed())
  await expect(a).toHaveValue("33")
})

test("a flag an instruction has changed is lit, set and clear each in a tone of its own, and goes out when the next leaves it alone", async function ({
  page
}) {
  const element = await bootStopped(page, CPC_6128, "<colophon-z80></colophon-z80>"),
    carry = page.locator('colophon-z80 input[name="flagC"]'),
    letter = page.locator('colophon-z80 label:has(input[name="flagC"])')

  await placeProgram(element, SETTING_CARRY_AND_CLEARING_IT)
  await step(element, 2)
  await expect(carry).toBeChecked()
  await expect(carry).toHaveClass(/changed/u)

  const litAndSet = await letter.evaluate(label => getComputedStyle(label).color)

  await step(element)
  await expect(carry).not.toBeChecked()
  await expect(carry).toHaveClass(/changed/u)
  await expect(letter).not.toHaveCSS("color", litAndSet)

  await step(element)
  await expect(carry).not.toHaveClass(/changed/u)
})
