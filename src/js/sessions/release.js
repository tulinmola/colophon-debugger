import { version } from "../../../package.json"

const JSDELIVR_DIST = `https://cdn.jsdelivr.net/npm/colophon-player@${version}/dist`

export const RELEASE = {
  version,
  module: `${JSDELIVR_DIST}/colophon-player.js`,
  stylesheet: `${JSDELIVR_DIST}/colophon-player.css`,
  notes: `https://github.com/tulinmola/colophon-player/releases/tag/v${version}`
}
