import { familyOf } from "./family_of"
import { modelOf } from "./model_of"
import { slotsTaking } from "./slots_taking"

function slotFor(slots, taken, held) {
  const empty = slots.find(({ slot }) => !taken.has(slot) && !held[slot]),
    replaced = slots.find(({ slot }) => !taken.has(slot))

  return (empty ?? replaced)?.slot
}

function winningChoices(choices) {
  const winners = new Map()

  for (const [entry, slot] of choices) {
    if (slot) {
      winners.set(slot, entry)
    }
  }

  const standing = Array.from(choices).filter(
    ([entry, slot]) => !slot || winners.get(slot) == entry
  )

  return new Map(standing)
}

export function planDrop(dropped, { model, holding, choices }) {
  const family = familyOf(model),
    held = holding?.held ?? {},
    chosen = winningChoices(choices),
    taken = new Set(chosen.values()),
    fewestMachinesFirst = Array.from(dropped.keys()).sort(
      (one, other) => dropped[one].families.length - dropped[other].families.length
    ),
    entries = []

  for (const index of fewestMachinesFirst) {
    const entry = dropped[index],
      slots = entry.families.includes(family) ? slotsTaking(family, entry.name) : [],
      slot = chosen.has(index) ? chosen.get(index) : slotFor(slots, taken, held)

    taken.add(slot)
    entries[index] = { ...entry, slots, slot }
  }

  const hadOne = holding ? holding.discInterface : modelOf(model).builtInDiscInterface,
    driving = entries.some(({ slot }) => slot?.startsWith("drive-")),
    present = new Set(holding?.panels),
    wanted = entries.map(({ slots, slot }) => slots.find(each => each.slot == slot)?.shownBy),
    joining = new Set(wanted.filter(localName => localName && !present.has(localName)))

  return {
    family,
    model,
    entries,
    discInterface: hadOne || driving,
    fitting: driving && !hadOne,
    panels: Array.from(joining)
  }
}
