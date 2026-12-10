import { escapeHtml } from "../../src/js/lang"

// The Colophon Project's palette (its src/css/tokens.css), light and then
// dark: an SVG shown as an image cannot read the page's tokens, and follows
// the reader's scheme only through a query of its own.
const STYLE = `<style>
text { font-family: ui-serif, Charter, "Bitstream Charter", "Iowan Old Style", Georgia, serif; font-size: 12px; fill: #221f1a }
.quiet { fill: #6d6555 }
.rule { stroke: #6d6555; stroke-width: 1; fill: none }
.blue { fill: #00697f; fill-opacity: 0.45 }
.amber { fill: #9a5b00; fill-opacity: 0.45 }
.empty { fill: none; stroke: #6d6555; stroke-opacity: 0.6 }
@media (prefers-color-scheme: dark) {
  text { fill: #e6e1d7 }
  .quiet { fill: #9a9384 }
  .rule { stroke: #9a9384 }
  .blue { fill: #55c8e0 }
  .amber { fill: #f0b055 }
  .empty { stroke: #9a9384 }
}
</style>
`

function rounded(number) {
  return Math.round(number * 10) / 10
}

export class Drawing {
  static width = 720

  #shapes = []

  rectangle(className, x, y, width, height) {
    this.#shapes.push(
      `<rect class="${className}" x="${rounded(x)}" y="${rounded(y)}" width="${rounded(width)}" height="${rounded(height)}"/>`
    )
  }

  line(className, [fromX, fromY], [toX, toY]) {
    this.#shapes.push(
      `<line class="${className}" x1="${rounded(fromX)}" y1="${rounded(fromY)}" x2="${rounded(toX)}" y2="${rounded(toY)}"/>`
    )
  }

  text(className, anchor, x, y, words) {
    const classAttribute = className ? ` class="${className}"` : ""

    this.#shapes.push(
      `<text${classAttribute} text-anchor="${anchor}" x="${rounded(x)}" y="${rounded(y)}">${escapeHtml(words)}</text>`
    )
  }

  svg(height) {
    const { width } = Drawing,
      opening = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n`

    return `${opening}${STYLE}${this.#shapes.join("\n")}\n</svg>\n`
  }
}
