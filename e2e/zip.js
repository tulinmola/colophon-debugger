import { deflateRawSync } from "node:zlib"

const LOCAL_SIGNATURE = 0x04034b50,
  CENTRAL_SIGNATURE = 0x02014b50,
  END_SIGNATURE = 0x06054b50,
  VERSION_NEEDED = 20,
  DEFLATED = 8

// In the layout of PKWARE's APPNOTE.TXT, sections 4.3.7, 4.3.12 and 4.3.16
// (https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT), with every
// checksum left at zero, which the debugger's reader does not check.
export function zipOf(entries) {
  const parts = [],
    records = []

  let offset = 0

  for (const [path, bytes] of entries) {
    const unpacked = Buffer.from(bytes),
      packed = deflateRawSync(unpacked),
      name = Buffer.from(path),
      local = Buffer.alloc(30),
      central = Buffer.alloc(46)

    local.writeUInt32LE(LOCAL_SIGNATURE, 0)
    local.writeUInt16LE(VERSION_NEEDED, 4)
    local.writeUInt16LE(DEFLATED, 8)
    local.writeUInt32LE(packed.length, 18)
    local.writeUInt32LE(bytes.length, 22)
    local.writeUInt16LE(name.length, 26)

    central.writeUInt32LE(CENTRAL_SIGNATURE, 0)
    central.writeUInt16LE(VERSION_NEEDED, 4)
    central.writeUInt16LE(VERSION_NEEDED, 6)
    central.writeUInt16LE(DEFLATED, 10)
    central.writeUInt32LE(packed.length, 20)
    central.writeUInt32LE(bytes.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt32LE(offset, 42)

    parts.push(local, name, packed)
    records.push(central, name)
    offset += local.length + name.length + packed.length
  }

  const directory = Buffer.concat(records),
    end = Buffer.alloc(22)

  end.writeUInt32LE(END_SIGNATURE, 0)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(directory.length, 12)
  end.writeUInt32LE(offset, 16)

  const archive = Buffer.concat([...parts, directory, end])

  return Array.from(archive)
}
