import { version } from "../../../package.json"

const JSDELIVR_DIST = `https://cdn.jsdelivr.net/npm/colophon-debugger@${version}/dist`

export const RELEASE = {
  version,
  module: `${JSDELIVR_DIST}/colophon-debugger.js`,
  stylesheet: `${JSDELIVR_DIST}/colophon-debugger.css`,
  notes: `https://github.com/tulinmola/colophon-debugger/releases/tag/v${version}`
}
