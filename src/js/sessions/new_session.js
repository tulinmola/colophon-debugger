import { familyOf } from "./family_of"

const STARTING_PANELS = ["colophon-controls", "colophon-monitor"]

export function newSession({ name, model, discInterface, panels }) {
  const family = familyOf(model),
    localNames = new Set([...STARTING_PANELS, ...panels]),
    starting = Array.from(localNames, function (localName) {
      const { attributes = {} } = family.panels.find(panel => panel.localName == localName)

      return { localName, attributes }
    })

  return {
    name,
    machine: { attributes: { machine: model }, discInterface },
    panels: starting,
    breakpoints: [],
    openedAt: Date.now()
  }
}
