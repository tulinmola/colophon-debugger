// Spots are kept to a hundredth of a rem, so a panel set against another may
// stand a fraction of a pixel nearer than the gap without covering it.
const SLACK = 0.5

function covers(one, other, gap) {
  const room = gap - SLACK

  return (
    one.x < other.x + other.width + room &&
    other.x < one.x + one.width + room &&
    one.y < other.y + other.height + room &&
    other.y < one.y + one.height + room
  )
}

function coveredBy(placed, box, gap) {
  return placed.find(other => covers(box, other, gap))
}

function bySpot(one, other) {
  return one.spot.y - other.spot.y || one.spot.x - other.spot.x
}

function setInRow(items, { left, top, right, gap }) {
  const set = items.filter(item => item.spot),
    bottoms = set.map(item => item.spot.y + item.height + gap)

  let x = left,
    y = Math.max(top, ...bottoms),
    rowHeight = 0

  for (const item of items) {
    if (item.spot) {
      continue
    }

    if (x > left && x + item.width > right) {
      x = left
      y += rowHeight + gap
      rowHeight = 0
    }

    item.spot = { x, y }
    x += item.width + gap
    rowHeight = Math.max(rowHeight, item.height)
  }
}

function makeWay(items, gap, first) {
  const order = [
      ...items.filter(item => item.panel == first),
      ...items.filter(item => item.panel != first).sort(bySpot)
    ],
    placed = []

  for (const item of order) {
    let { x, y } = item.spot,
      hit = coveredBy(placed, { ...item, x, y }, gap)

    while (hit) {
      const below = hit.y + hit.height + gap,
        beside = hit.x + hit.width + gap

      if (below - y <= beside - x) {
        y = below
      } else {
        x = beside
      }

      hit = coveredBy(placed, { ...item, x, y }, gap)
    }

    placed.push({ ...item, x, y })
  }

  return placed
}

export function layOut(items, edges, first) {
  setInRow(items, edges)

  return makeWay(items, edges.gap, first)
}
