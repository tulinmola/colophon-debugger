import { FAMILIES } from "./families"
import { slotsTaking } from "./slots_taking"
import { unzip } from "./unzip"

function unpack(file) {
  if (file.name.toLowerCase().endsWith(".zip")) {
    return unzip(file)
  }

  return [{ name: file.name, file }]
}

async function ownerOfSnapshot(file, taking) {
  const signing = taking.find(family => family.snapshotSignature),
    { snapshotSignature } = signing,
    opening = await file.slice(0, snapshotSignature.length).text()

  return opening == snapshotSignature ? signing : taking.find(family => family != signing)
}

async function ownersOf(entry) {
  if (entry.refusal) {
    return { ...entry, families: [] }
  }

  const taking = FAMILIES.filter(family => slotsTaking(family, entry.name).length > 0),
    asSnapshot = taking.every(function (family) {
      const [first] = slotsTaking(family, entry.name)

      return first.slot == "snapshot"
    })

  if (taking.length > 1 && asSnapshot) {
    const owner = await ownerOfSnapshot(entry.file, taking)

    return { ...entry, families: [owner], toldBy: "opening" }
  }

  return { ...entry, families: taking, toldBy: taking.length == 1 ? "name" : null }
}

// A file that cannot be read at all, such as a folder, is refused by name.
async function readOne(file) {
  try {
    const entries = await unpack(file),
      owned = entries.map(ownersOf)

    return await Promise.all(owned)
  } catch {
    return [{ name: file.name, refusal: "It cannot be read.", families: [] }]
  }
}

export async function readDropped(files) {
  const reading = files.map(readOne),
    read = await Promise.all(reading)

  return read.flat()
}
