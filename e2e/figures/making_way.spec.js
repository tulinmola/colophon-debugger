import { expect, test } from "@playwright/test"
import { Drawing } from "./drawing"
import { layOut } from "../../src/js/arrangement/lay_out"

const PAGE_WIDTH = 1200,
  EDGES = { left: 16, top: 16, right: PAGE_WIDTH - 16, gap: 16 }

const STANDING = [
    { panel: "monitor", spot: { x: 16, y: 16 }, width: 420, height: 330 },
    { panel: "z80", spot: { x: 452, y: 16 }, width: 220, height: 240 },
    { panel: "memory", spot: { x: 16, y: 362 }, width: 520, height: 200 }
  ],
  DROPPED = { panel: "disassembly", spot: { x: 480, y: 60 }, width: 300, height: 380 }

const SCALE = 0.29,
  HALF_WIDTH = Drawing.width / 2,
  TOP = 24

function classOf(box) {
  const before = STANDING.find(item => item.panel == box.panel)

  if (!before) {
    return "amber"
  }

  return before.spot.x == box.x && before.spot.y == box.y ? "empty" : "blue"
}

function drawPage(drawing, left, title, boxes, pageHeight) {
  drawing.text("quiet", "start", left, TOP - 8, title)
  drawing.rectangle("empty", left, TOP, PAGE_WIDTH * SCALE, pageHeight * SCALE)

  for (const box of boxes) {
    const { panel, x, y, width, height } = box,
      className = classOf(box)

    drawing.rectangle(className, left + x * SCALE, TOP + y * SCALE, width * SCALE, height * SCALE)
    drawing.text("", "start", left + x * SCALE + 5, TOP + y * SCALE + 15, panel)
  }
}

function draw() {
  const held = [...STANDING, DROPPED].map(item => ({ ...item, ...item.spot })),
    placed = layOut(held, EDGES, DROPPED.panel),
    bottoms = [...held, ...placed].map(box => box.y + box.height),
    pageHeight = Math.max(...bottoms) + EDGES.top,
    height = Math.ceil(TOP + pageHeight * SCALE + 10),
    drawing = new Drawing()

  drawPage(drawing, 10, "held where it is let go", held, pageHeight)
  drawPage(drawing, HALF_WIDTH + 10, "once let go", placed, pageHeight)

  return drawing.svg(height)
}

test("the panels a dropped one stands on make way for it", function () {
  const svg = draw()

  expect(svg).toMatchSnapshot(["page", "making-way.svg"])
})
