import { html, renderAttributes } from "../lang"

export function renderPanel({ localName, attributes, left, top }) {
  const spot = left || top ? { style: `left: ${left}; top: ${top}` } : {},
    written = renderAttributes({ ...attributes, ...spot })

  return html`<${localName}${written}></${localName}>`
}
