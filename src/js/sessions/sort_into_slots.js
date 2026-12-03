function accepts({ accept }, name) {
  const dot = name.lastIndexOf("."),
    extension = name.slice(dot).toLowerCase()

  return accept.split(",").includes(extension)
}

export function sortIntoSlots(dropped, slots, kept, fitted) {
  const files = {},
    refused = []

  for (const file of dropped) {
    const taking = slots.filter(each => accepts(each, file.name)),
      free = taking.find(({ slot }) => kept[slot] == null && files[slot] == null),
      chosen = free ?? taking[0]

    if (chosen) {
      files[chosen.slot] = file
    } else {
      refused.push(file)
    }
  }

  const drives = slots.filter(({ slot, unit }) => unit != null && files[slot]),
    discInterface = fitted || drives.length > 0

  return { files, discInterface, refused }
}
