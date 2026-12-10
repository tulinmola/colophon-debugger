import { MUTED_ABDUCTION, openFigure, playAbduction } from "./figure"
import { expect, test } from "@playwright/test"
import { Drawing } from "./drawing"

const FRAMES_DRAWN = 8

const MODES = [
  { label: "pass from _game_step", mode: "pass", start: "_game_step" },
  { label: "call of _renderer_draw", mode: "call", start: "_renderer_draw" },
  { label: "until, &297E to &2977", mode: "until", start: "&297E", end: "&2977" }
]

const LABELS_WIDTH = 170,
  TRACK_LEFT = LABELS_WIDTH + 10,
  TRACK_WIDTH = Drawing.width - TRACK_LEFT - 10,
  ROW_HEIGHT = 34,
  BAR_HEIGHT = 16,
  TOP = 24

// Each mode is profiled on a page of its own, from the snapshot's first tick:
// after the frames of play the record no longer reaches back to it.
async function frameEndsAndCutsOf(page, given) {
  const element = await openFigure(page, MUTED_ABDUCTION)

  await element.evaluate(function (host, { mode, start, end }) {
    const { machine, symbols } = host

    machine.profiling = {
      mode,
      start: symbols.addressOf(start),
      end: end && symbols.addressOf(end)
    }
  }, given)
  await playAbduction(element)

  return element.evaluate(function (host, frames) {
    const { machine } = host,
      frameEnds = [machine.ticks]

    for (let frame = 0; frame < frames; frame++) {
      machine.runFrames(1)
      frameEnds.push(machine.ticks)
    }

    return { frameEnds, cuts: machine.profilingCuts() }
  }, FRAMES_DRAWN)
}

function spansOf(mode, cuts) {
  const spans = []

  for (let index = 0; index + 1 < cuts.length; index++) {
    const cut = cuts[index],
      next = cuts[index + 1]

    if (cut.opens && (mode == "pass" || !next.opens)) {
      spans.push({ from: cut.tick, until: next.tick })
    }
  }

  return spans
}

function draw(rows) {
  const drawing = new Drawing(),
    [{ frameEnds }] = rows,
    first = frameEnds[0],
    last = frameEnds.at(-1),
    bottom = TOP + rows.length * ROW_HEIGHT

  function xOf(tick) {
    return TRACK_LEFT + ((tick - first) / (last - first)) * TRACK_WIDTH
  }

  for (const [index, tick] of frameEnds.entries()) {
    const x = xOf(tick)

    drawing.line("rule", [x, TOP - 6], [x, bottom])

    if (index < frameEnds.length - 1) {
      const nextX = xOf(frameEnds[index + 1])

      drawing.text("quiet", "middle", (x + nextX) / 2, TOP - 10, `frame ${index + 1}`)
    }
  }

  for (const [index, { label, mode, cuts }] of rows.entries()) {
    const y = TOP + index * ROW_HEIGHT + (ROW_HEIGHT - BAR_HEIGHT) / 2

    drawing.text("", "end", LABELS_WIDTH, y + 12, label)

    for (const { from, until } of spansOf(mode, cuts)) {
      const drawnFrom = Math.max(from, first),
        drawnUntil = Math.min(until, last),
        left = xOf(drawnFrom),
        right = xOf(drawnUntil)

      if (left < right) {
        drawing.rectangle("amber", left + 1, y, right - left - 2, BAR_HEIGHT)
      }
    }
  }

  return drawing.svg(bottom + 6)
}

test("three ways of ending a profiling frame, over the same frames", async function ({ page }) {
  const rows = []

  for (const given of MODES) {
    const profiled = await frameEndsAndCutsOf(page, given)

    rows.push({ ...given, ...profiled })
  }

  const [{ frameEnds }] = rows

  for (const row of rows) {
    expect(row.frameEnds).toEqual(frameEnds)
  }

  const svg = draw(rows)

  expect(svg).toMatchSnapshot(["profile", "modes.svg"])
})
