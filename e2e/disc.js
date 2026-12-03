const HEADER = 256,
  TRACK_HEADER = 256,
  SECTOR_ENTRY = 8

const AT_CYLINDERS = 0x30,
  AT_SIDES = 0x31,
  AT_TRACK_LENGTH = 0x32,
  AT_TRACK_SIZE_CODE = 0x14,
  AT_TRACK_SECTORS = 0x15,
  AT_TRACK_GAP = 0x16,
  AT_TRACK_FILLER = 0x17,
  AT_SECTOR_LIST = 0x18

const FIRST_SECTOR = 0xc1

function ascii(text) {
  return Array.from(text, character => character.charCodeAt(0))
}

// In the original layout, as "Disk image file format" (Kevin Thacker's
// cpctech) sets it out: https://cpctech.cpcwiki.de/docs/dsk.html
export function blankDisc() {
  const sectors = 9,
    sizeCode = 2,
    trackLength = TRACK_HEADER + sectors * (128 << sizeCode),
    image = new Uint8Array(HEADER + trackLength),
    filler = 0xe5

  image.set(ascii("MV - CPCEMU Disk-File\r\nDisk-Info\r\n"), 0)
  image[AT_CYLINDERS] = 1
  image[AT_SIDES] = 1
  image[AT_TRACK_LENGTH] = trackLength & 0xff
  image[AT_TRACK_LENGTH + 1] = trackLength >> 8

  image.set(ascii("Track-Info\r\n"), HEADER)
  image[HEADER + AT_TRACK_SIZE_CODE] = sizeCode
  image[HEADER + AT_TRACK_SECTORS] = sectors
  image[HEADER + AT_TRACK_GAP] = 0x52
  image[HEADER + AT_TRACK_FILLER] = filler

  for (let index = 0; index < sectors; index++) {
    const entry = HEADER + AT_SECTOR_LIST + index * SECTOR_ENTRY

    image[entry + 2] = FIRST_SECTOR + index
    image[entry + 3] = sizeCode
  }

  image.fill(filler, HEADER + TRACK_HEADER)

  return image
}
