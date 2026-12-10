import { BOOT_FRAMES, FIGURE, openFigure, playAbduction, runFrames } from "./figure"
import { expect, test } from "@playwright/test"
import { catalogue } from "./catalogue"
import { readFileSync } from "node:fs"
import { serveGameFiles } from "./game_files"

test.use(FIGURE)

const EXAMPLES_PAGE = "docs/examples/index.en.md"

const PHONE = { width: 390, height: 844 }

const PICTURE = /!\[[^\]]*\]\((?<picture>[^)]+)\)/gu,
  PICTURE_AND_MARKUP = /!\[[^\]]*\]\((?<picture>[^)]+)\)\n\n```html\n(?<markup>[\s\S]*?)\n```/gu,
  DEBUGGER_ELEMENT =
    /^<colophon-debugger(?<attributes>[^>]*)>(?<inside>[\s\S]*)<\/colophon-debugger>$/u

function bootToThePrompt(element) {
  return runFrames(element, BOOT_FRAMES)
}

function listTheDisc(element) {
  return catalogue(element, 100)
}

const MOMENTS = {
  "basic@2x.png": { reach: bootToThePrompt },
  "game@2x.png": { reach: playAbduction },
  "split@2x.png": { reach: playAbduction },
  "tape@2x.png": { reach: bootToThePrompt },
  "disc@2x.png": { reach: listTheDisc },
  "phone@2x.png": { reach: playAbduction, viewport: PHONE }
}

const markdown = readFileSync(EXAMPLES_PAGE, "utf8"),
  pictures = [...markdown.matchAll(PICTURE)].map(({ groups }) => groups.picture),
  examples = [...markdown.matchAll(PICTURE_AND_MARKUP)].map(({ groups }) => groups)

test("every picture on the examples page stands above the markup it is drawn from", function () {
  const drawn = examples.map(({ picture }) => picture),
    moments = Object.keys(MOMENTS)

  expect(drawn).toEqual(pictures)
  expect(moments).toEqual(pictures)
})

for (const { picture, markup } of examples) {
  test(`the example drawn as ${picture}`, async function ({ page }) {
    const { attributes, inside } = markup.match(DEBUGGER_ELEMENT).groups,
      { reach, viewport } = MOMENTS[picture]

    if (viewport) {
      await page.setViewportSize(viewport)
    }

    await serveGameFiles(page)

    const element = await openFigure(page, { attributes, hardware: "" }, inside)

    await reach(element)

    await expect(element).toHaveScreenshot(["examples", picture])
  })
}
