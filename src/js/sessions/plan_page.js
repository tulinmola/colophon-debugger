import { familyOf } from "./family_of"
import { modelOf } from "./model_of"

export function planPage({ session, files, absent }, choices) {
  const { attributes, discInterface } = session.machine,
    model = attributes.machine,
    family = familyOf(model),
    held = Object.entries(files),
    heldEntries = held.map(function ([slot, file], index) {
      const slots = family.slots.filter(each => each.slot == slot)

      return { name: file.name, file, slots, slot: choices.get(index) ?? slot }
    }),
    localNames = session.panels.map(panel => panel.localName),
    joining = new Set(localNames)

  return {
    family,
    model,
    entries: [...heldEntries, ...absent],
    fitting: discInterface && !modelOf(model).builtInDiscInterface,
    panels: Array.from(joining)
  }
}
