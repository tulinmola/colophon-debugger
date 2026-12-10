import { FIRMWARE } from "./firmware"

// Kept images are not checked again, so they are keyed by their pin: one pinned
// anew finds nothing kept.
const KEPT_UNDER = "colophon-debugger:firmware:"

async function digestOf(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes),
    octets = new Uint8Array(digest),
    pairs = Array.from(octets, octet => octet.toString(16).padStart(2, "0"))

  return pairs.join("")
}

// Reading localStorage throws where the browser keeps nothing for the page:
// https://html.spec.whatwg.org/multipage/webstorage.html#dom-localstorage
function readKept(sha256) {
  try {
    const text = localStorage.getItem(KEPT_UNDER + sha256)

    if (!text) {
      return null
    }

    const letters = atob(text)

    return Uint8Array.from(letters, letter => letter.charCodeAt(0))
  } catch {
    return null
  }
}

function keep(sha256, image) {
  const letters = Array.from(image, byte => String.fromCharCode(byte)).join(""),
    text = btoa(letters)

  try {
    localStorage.setItem(KEPT_UNDER + sha256, text)
  } catch {
    // Refused for want of room or of leave, it is fetched again next time.
  }
}

export async function fetchFirmware(name, signal) {
  const { sha256, url } = FIRMWARE[name],
    kept = readKept(sha256)

  if (kept) {
    return kept
  }

  const response = await fetch(url, { signal }).catch(function (cause) {
    throw new Error(`${name} could not be fetched from ${url}`, { cause })
  })

  if (!response.ok) {
    throw new Error(`${name} could not be fetched from ${url}, which answered ${response.status}`)
  }

  const fetched = await response.arrayBuffer(),
    image = new Uint8Array(fetched),
    digest = await digestOf(image)

  if (digest != sha256) {
    throw new Error(`${name} fetched as ${digest}, which is not the ${sha256} it is pinned to`)
  }

  keep(sha256, image)

  return image
}
