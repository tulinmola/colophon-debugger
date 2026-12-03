import { fileNameFrom } from "../lang"
import { readSymbols } from "./read"

export async function readSymbolFile(url, signal) {
  const response = await fetch(url, { signal }),
    name = fileNameFrom(url)

  if (!response.ok) {
    throw new Error(`${name} could not be read: ${response.status} ${response.statusText}`)
  }

  const text = await response.text(),
    defined = readSymbols(text)

  if (!defined) {
    throw new Error(`${name} is not a symbol file this debugger can read`)
  }

  return defined
}
