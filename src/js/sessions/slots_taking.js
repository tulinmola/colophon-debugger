export function slotsTaking(family, name) {
  const dot = name.lastIndexOf("."),
    extension = name.slice(dot).toLowerCase()

  return family.slots.filter(({ accept }) => accept.split(",").includes(extension))
}
