// What may be distributed, and on whose permission, is recorded in the
// emulator's tools/fetch-roms.sh. The Spectrums' are zenzx's copies of the Fuse
// images it fetches: SourceForge, which serves Fuse's, does not let a page read
// them.
const CAPRICE32 =
    "https://raw.githubusercontent.com/ColinPitrat/caprice32/5fb4644f79ab53b04b36d3492f5c766684d8ecef/rom",
  ZENZX =
    "https://raw.githubusercontent.com/ha1tch/zenzx/778e8b3b3999de401d65fbd112814a98ea3b4e02/rom"

export const FIRMWARE = {
  "cpc464.rom": {
    sha256: "00960d9bf75b2b90856c970f1aa078e1e2aa028b2c104f1dded0262f5d37b15e",
    url: `${CAPRICE32}/cpc464.rom`
  },
  "cpc664.rom": {
    sha256: "1fcb20cf169f170774bf94954db9372c95edd038a5cb8e5199774552b93f8747",
    url: `${CAPRICE32}/cpc664.rom`
  },
  "cpc6128.rom": {
    sha256: "31c3668c67bea027dab698ece233c9434d9324f9ba7dac84db58f400b6689562",
    url: `${CAPRICE32}/cpc6128.rom`
  },
  "amsdos.rom": {
    sha256: "ea65e0fb44ee93ede4b6c507509b7e5ddf497fb7155023bea91ef229469fa04d",
    url: `${CAPRICE32}/amsdos.rom`
  },
  "spectrum48.rom": {
    sha256: "d55daa439b673b0e3f5897f99ac37ecb45f974d1862b4dadb85dec34af99cb42",
    url: `${ZENZX}/48.rom`
  },
  "spectrumplus2-0.rom": {
    sha256: "51dc881d1d3e8242972390224e7cfd8650987d9a620e086aca9dfdf6988fcbf1",
    url: `${ZENZX}/plus2-0.rom`
  },
  "spectrumplus2-1.rom": {
    sha256: "ae6d95f1e6d16c3d1c947b77e6087952f3204b7930c6cadae3769289a1f5a1b9",
    url: `${ZENZX}/plus2-1.rom`
  }
}
