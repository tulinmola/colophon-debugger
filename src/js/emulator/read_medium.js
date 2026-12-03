import { fileNameFrom } from "../lang"

export async function readMedium(url) {
  const response = await fetch(url),
    name = fileNameFrom(url)

  if (!response.ok) {
    throw new Error(`${name} could not be read: ${response.status} ${response.statusText}`)
  }

  const bytes = new Uint8Array(await response.arrayBuffer())

  return { bytes, name }
}
