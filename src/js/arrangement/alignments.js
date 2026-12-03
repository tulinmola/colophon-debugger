export function alignments(layout, { width, height }, { left, top, gap }) {
  const across = [{ at: left, line: left }],
    down = [{ at: top, line: top }]

  for (const other of layout) {
    const right = other.x + other.width,
      bottom = other.y + other.height

    across.push(
      { at: other.x, line: other.x },
      { at: right - width, line: right },
      { at: right + gap, line: right + gap },
      { at: other.x - gap - width, line: other.x - gap }
    )
    down.push(
      { at: other.y, line: other.y },
      { at: bottom - height, line: bottom },
      { at: bottom + gap, line: bottom + gap },
      { at: other.y - gap - height, line: other.y - gap }
    )
  }

  return { across, down }
}
