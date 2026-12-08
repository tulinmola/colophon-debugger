export function modelFor(dropped) {
  const deciding = dropped.filter(entry => entry.families.length == 1),
    families = new Set(deciding.map(entry => entry.families[0]))

  if (families.size != 1) {
    return {}
  }

  const [family] = families,
    [first] = deciding

  return { model: family.defaultModel, decidedBy: first }
}
