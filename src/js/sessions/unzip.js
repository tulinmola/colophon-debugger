// The offsets are PKWARE's APPNOTE.TXT, sections 4.3.7, 4.3.12 and 4.3.16:
// https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT
const LOCAL_SIGNATURE = 0x04034b50,
  CENTRAL_SIGNATURE = 0x02014b50,
  END_SIGNATURE = 0x06054b50,
  END_LENGTH = 22,
  LONGEST_COMMENT = 0xffff

const STORED = 0,
  DEFLATED = 8

const ENCRYPTED = 0x1

const IN_ZIP64 = 0xffffffff,
  COUNT_IN_ZIP64 = 0xffff

const NAME_DECODER = new TextDecoder()

const DAMAGED = "It is damaged, and cannot be unpacked."

function endOfCentralDirectory(view) {
  const last = view.byteLength - END_LENGTH,
    first = Math.max(0, last - LONGEST_COMMENT)

  for (let at = last; at >= first; at--) {
    if (view.getUint32(at, true) == END_SIGNATURE) {
      return at
    }
  }

  return null
}

function baseName(path) {
  return path.slice(path.lastIndexOf("/") + 1)
}

function leftByAMacArchiver(path) {
  return path.startsWith("__MACOSX/") || baseName(path).startsWith("._")
}

function headerAt(view, at, signature, length) {
  return at + length <= view.byteLength && view.getUint32(at, true) == signature
}

async function inflate(packed) {
  const decompressing = new DecompressionStream("deflate-raw"),
    stream = new Blob([packed]).stream().pipeThrough(decompressing),
    inflated = await new Response(stream).arrayBuffer()

  return new Uint8Array(inflated)
}

async function readEntry(bytes, view, { method, flags, packedSize, localHeader }) {
  if (flags & ENCRYPTED) {
    return { refusal: "It is locked with a password." }
  }

  const unpackable = method == STORED || method == DEFLATED,
    inZip64 = packedSize == IN_ZIP64 || localHeader == IN_ZIP64

  if (!unpackable || inZip64) {
    return { refusal: "It is packed in a way this page cannot unpack." }
  }

  if (!headerAt(view, localHeader, LOCAL_SIGNATURE, 30)) {
    return { refusal: DAMAGED }
  }

  const nameLength = view.getUint16(localHeader + 26, true),
    extraLength = view.getUint16(localHeader + 28, true),
    start = localHeader + 30 + nameLength + extraLength,
    end = start + packedSize

  if (end > bytes.length) {
    return { refusal: DAMAGED }
  }

  const packed = bytes.subarray(start, end)

  if (method == STORED) {
    return { contents: packed }
  }

  try {
    const contents = await inflate(packed)

    return { contents }
  } catch {
    return { refusal: DAMAGED }
  }
}

export async function unzip(archive) {
  const buffer = await archive.arrayBuffer(),
    bytes = new Uint8Array(buffer),
    view = new DataView(buffer),
    end = endOfCentralDirectory(view),
    from = archive.name

  if (end == null) {
    return [{ name: from, refusal: "It does not end as a zip does." }]
  }

  const count = view.getUint16(end + 10, true),
    directory = view.getUint32(end + 16, true)

  if (count == COUNT_IN_ZIP64 || directory == IN_ZIP64) {
    return [{ name: from, refusal: "It is a ZIP64 archive, which this page cannot open." }]
  }

  const entries = []

  let at = directory

  for (let index = 0; index < count; index++) {
    if (!headerAt(view, at, CENTRAL_SIGNATURE, 46)) {
      return [{ name: from, refusal: "The list of what it holds is damaged." }]
    }

    const flags = view.getUint16(at + 8, true),
      method = view.getUint16(at + 10, true),
      packedSize = view.getUint32(at + 20, true),
      nameLength = view.getUint16(at + 28, true),
      extraLength = view.getUint16(at + 30, true),
      commentLength = view.getUint16(at + 32, true),
      localHeader = view.getUint32(at + 42, true),
      encodedPath = bytes.subarray(at + 46, at + 46 + nameLength),
      path = NAME_DECODER.decode(encodedPath),
      name = baseName(path)

    at += 46 + nameLength + extraLength + commentLength

    if (path.endsWith("/") || leftByAMacArchiver(path)) {
      continue
    }

    const { contents, refusal } = await readEntry(bytes, view, {
      method,
      flags,
      packedSize,
      localHeader
    })

    if (refusal) {
      entries.push({ name, from, refusal })
    } else {
      const file = new File([contents], name)

      entries.push({ name, from, file })
    }
  }

  return entries
}
