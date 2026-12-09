import { attributesNamed } from "../lang"

export function readPanel(panel) {
  const { localName } = panel,
    { observedAttributes = [] } = customElements.get(localName),
    attributes = attributesNamed(panel, observedAttributes),
    { left, top } = panel.style,
    spot = left || top ? { left, top } : {}

  return { localName, attributes, ...spot }
}
