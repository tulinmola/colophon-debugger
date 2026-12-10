import { basename, dirname, relative, resolve } from "node:path"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"

const ROOT = resolve(fileURLToPath(import.meta.url), "../.."),
  DOCS_DIR = resolve(ROOT, "docs"),
  EMULATOR_DIR = resolve(ROOT, process.env.EMULATOR_DIR ?? "../colophon-emulator"),
  EMULATOR_DOCS_DIR = resolve(EMULATOR_DIR, "docs")

// A link into the emulator's documentation reaches it through the directory
// the site gathers both into, so docs/../emulator/ is the emulator's docs/.
const GATHERED_EMULATOR_DOCS = resolve(DOCS_DIR, "../emulator")

const LONGEST_SENTENCE = 35,
  LONGEST_PARAGRAPH = 120,
  LONGEST_PAGE = 5000

const PAGE_NAME = /^[a-z0-9-]+\.[a-z]+\.md$/u,
  PLAIN_HEADING = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u,
  FRONT_MATTER_LINE = /^(?:title|description|order): [^ ](?:.*[^ ])?$/u,
  LINK = /(?<bang>!?)\[(?<text>[^\]]*)\]\((?<target>[^)\s]*)(?: +"[^"]*")?\)/gu,
  FENCE = /^ *```/u,
  HEADING = /^##+ /u,
  LIST_ITEM = /^ *(?:[-*+]|[0-9]+\.) /u,
  READ_OTHERWISE_BY_YAML = /: | #/u

const refusals = [],
  claimed = new Map()

function refuse(where, what) {
  refusals.push(`${where}: ${what}`)
}

function filesUnder(directory, wanted) {
  const files = []

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name)

    if (entry.isDirectory()) {
      const nested = filesUnder(path, wanted)
      files.push(...nested)
    } else if (wanted.test(entry.name)) {
      files.push(path)
    }
  }

  return files.sort()
}

function fromRoot(path) {
  return relative(ROOT, path)
}

function wordsIn(line) {
  return line.split(/\s+/u).filter(Boolean).length
}

// GitHub and the site that publishes these pages spell a heading's anchor
// alike only for words of letters and digits, one space or hyphen apart.
function anchorOf(heading) {
  const text = heading.replace(/^#+ +/u, "").replace(/`/gu, "").trim()

  return text.toLowerCase().replace(/\s/gu, "-")
}

function headingsOf(lines) {
  const headings = new Map()
  let inFence = false

  for (const line of lines) {
    if (FENCE.test(line)) {
      inFence = !inFence
    } else if (!inFence && HEADING.test(line)) {
      const anchor = anchorOf(line),
        kind = headings.has(anchor) ? "twice" : PLAIN_HEADING.test(anchor) ? "plain" : "marked"

      headings.set(anchor, kind)
    }
  }

  return headings
}

function withoutCode(line) {
  return line.replace(/``(?:[^`]|`[^`])*``/gu, "``").replace(/`[^`]*`/gu, "``")
}

function readFrontMatter(path, lines) {
  const fields = {},
    where = fromRoot(path)

  if (lines[0] != "---") {
    refuse(where, "does not open with front matter")
    return { fields, body: 0 }
  }

  for (let index = 1; index < lines.length; index++) {
    const line = lines[index]

    if (line == "---") {
      return { fields, body: index + 1 }
    }

    if (!FRONT_MATTER_LINE.test(line)) {
      refuse(
        `${where}:${index + 1}`,
        "front matter holds a title, a description and an order, each a key, a colon, a space and a value with no blank after it"
      )
      continue
    }

    const [key] = line.split(":"),
      value = line.slice(key.length + 2)

    if (!value.startsWith('"') && READ_OTHERWISE_BY_YAML.test(value)) {
      refuse(
        `${where}:${index + 1}`,
        'a value holding ": " or " #", which the site\'s YAML reads otherwise; put it in double quotes'
      )
    }

    fields[key] = value.replace(/^"(?<quoted>.*)"$/u, "$<quoted>")
  }

  refuse(where, "its front matter never closes")
  return { fields, body: lines.length }
}

function weighSentences(where, text) {
  const prose = withoutCode(text)
    .replace(/``/gu, "X")
    .replace(LIST_ITEM, "")
    .replace(/\]\([^)]*\)/gu, "")
    .replace(/[[\]*]/gu, "")

  for (const sentence of prose.split(/(?<=[.!?]["')]*) +(?=[^a-z ])/u)) {
    const words = sentence.split(" ").filter(Boolean)

    if (words.length > LONGEST_SENTENCE) {
      const opening = words.slice(0, 4).join(" ")
      refuse(
        where,
        `a sentence of ${words.length} words, "${opening} ..."; a reader follows at most ${LONGEST_SENTENCE}, so split it or make it a list`
      )
    }
  }
}

function weighParagraph(where, line) {
  const paragraphWords = wordsIn(line)

  if (!line.startsWith("|") && paragraphWords > LONGEST_PARAGRAPH) {
    refuse(
      where,
      `a paragraph of ${paragraphWords} words; a reader follows at most ${LONGEST_PARAGRAPH}`
    )
  }
}

function refuseMarkup(where, line) {
  if (/^# /u.test(line)) {
    refuse(where, "a first-level heading; the title is the front matter's and a page starts at ##")
  }

  if (HEADING.test(line)) {
    const anchor = anchorOf(line)

    if (!PLAIN_HEADING.test(anchor)) {
      refuse(
        where,
        "a heading of more than words of letters and digits one space apart, whose published anchor is spelled otherwise than GitHub's; reword it"
      )
    }
  }

  if (/^ {0,3}\[[^\]]+\]: /u.test(line)) {
    refuse(where, "a link defined apart from its use; write it where it is used, as [text](target)")
  }
}

function linksIn(where, line) {
  const matches = withoutCode(line).matchAll(LINK)

  return Array.from(matches, function ({ groups }) {
    const { bang, text, target } = groups

    return { where, picture: bang == "!", text, target }
  })
}

function readPage(path) {
  const lines = readFileSync(path, "utf8").split("\n"),
    { fields, body } = readFrontMatter(path, lines),
    headings = headingsOf(lines),
    links = []

  let inFence = false,
    previousIsText = false

  let pageWords = 0

  for (let index = body; index < lines.length; index++) {
    const line = lines[index],
      where = `${fromRoot(path)}:${index + 1}`

    if (FENCE.test(line)) {
      if (!inFence && !/^```[a-z]*$/u.test(line)) {
        refuse(where, "a fence opens at the margin with a language's name or nothing after it")
      }

      inFence = !inFence
      previousIsText = false
      continue
    }

    if (inFence) {
      continue
    }

    pageWords += wordsIn(line)

    refuseMarkup(where, line)
    weighParagraph(where, line)

    const isItem = LIST_ITEM.test(line),
      isProse = line != "" && !isItem && !/^(?:#|\||>|<|!\[)/u.test(line)

    if (isProse && previousIsText) {
      refuse(
        where,
        "continues the line above; a paragraph is one line, and two paragraphs are a blank line apart"
      )
    }

    previousIsText = isProse || isItem

    if (isProse || isItem) {
      weighSentences(where, line)
    }

    links.push(...linksIn(where, line))
  }

  if (inFence) {
    refuse(fromRoot(path), "a fence opens and never closes")
  }

  if (pageWords > LONGEST_PAGE) {
    refuse(
      fromRoot(path),
      `${pageWords} words; a page carries at most ${LONGEST_PAGE}, and a longer one is two pages`
    )
  }

  return { fields, headings, links }
}

function placePage(path, fields) {
  const name = basename(path),
    language = name.split(".").at(-2),
    folder = dirname(path),
    isIndex = name.startsWith("index."),
    group = isIndex ? (folder == DOCS_DIR ? null : dirname(folder)) : folder,
    where = fromRoot(path)

  if (!fields.title) {
    refuse(where, "no title in its front matter")
  }

  if (!fields.description) {
    refuse(where, "no description in its front matter")
  }

  if (!PAGE_NAME.test(name)) {
    refuse(where, "is not named <name>.<language>.md")
    return
  }

  const folderIndex = resolve(folder, `index.${language}.md`),
    sameNamedPage = `${folder}.${language}.md`

  if (!isIndex && folder != DOCS_DIR && !existsSync(folderIndex)) {
    refuse(where, `stands in a folder with no index.${language}.md to open it`)
  }

  if (isIndex && folder != DOCS_DIR && existsSync(sameNamedPage)) {
    refuse(where, `and ${fromRoot(sameNamedPage)} are one page under two names`)
  }

  if (group == null) {
    if (fields.order != null) {
      refuse(where, "carries an order, and where the whole documentation stands is not ours to say")
    }
    return
  }

  if (fields.order == null) {
    refuse(where, "no order in its front matter to place it among its siblings")
    return
  }

  if (!/^(?:0|[1-9][0-9]*)$/u.test(fields.order)) {
    refuse(where, `order ${fields.order} is not a whole number written plainly`)
    return
  }

  const key = `${group}/${language}/${fields.order}`

  if (claimed.has(key)) {
    const holder = claimed.get(key)
    refuse(where, `claims order ${fields.order}, which ${fromRoot(holder)} has`)
  }

  claimed.set(key, path)
}

function targetOf(citing, target) {
  const [file, anchor = ""] = target.split("#"),
    path = file == "" ? citing : resolve(dirname(citing), file)

  if (path.startsWith(`${GATHERED_EMULATOR_DOCS}/`)) {
    const inEmulatorDocs = relative(GATHERED_EMULATOR_DOCS, path)

    return { path: resolve(EMULATOR_DOCS_DIR, inEmulatorDocs), anchor, inEmulator: true }
  }

  return { path, anchor, inEmulator: false }
}

const pages = filesUnder(DOCS_DIR, /\.md$/u),
  pictures = filesUnder(DOCS_DIR, /\.(?:png|svg|webp|jpe?g|gif)$/u),
  pagesRead = new Map(),
  cited = new Set(),
  emulatorHeadings = new Map()

function emulatorHeadingsOf(path) {
  if (!emulatorHeadings.has(path)) {
    const lines = readFileSync(path, "utf8").split("\n"),
      headings = headingsOf(lines)

    emulatorHeadings.set(path, headings)
  }

  return emulatorHeadings.get(path)
}

for (const path of pages) {
  const page = readPage(path)
  pagesRead.set(path, page)
  placePage(path, page.fields)
}

for (const [citing, { links }] of pagesRead) {
  for (const { where, picture, text, target } of links) {
    if (/^[a-z]+:/u.test(target)) {
      continue
    }

    const { path, anchor, inEmulator } = targetOf(citing, target)

    if (!inEmulator && !path.startsWith(`${DOCS_DIR}/`)) {
      refuse(where, `(${target}) leaves docs/, where no reader of the published page can follow`)
      continue
    }

    if (!/\.[a-z0-9]+$/u.test(path)) {
      refuse(where, `(${target}) names no file; a link names the markdown file it points at`)
      continue
    }

    if (picture) {
      if (text == "") {
        refuse(where, `the picture ${target} has no text to stand for it`)
      }

      if (!/\.(?:png|svg)$/u.test(path)) {
        refuse(where, `the picture ${target} is neither a PNG nor an SVG`)
      }

      cited.add(path)
    }

    if (!existsSync(path)) {
      const lookedIn = inEmulator ? `the emulator's docs at ${EMULATOR_DOCS_DIR}` : "docs/"
      refuse(
        where,
        `(${target}) names ${fromRoot(path)}, which is no page or picture in ${lookedIn}`
      )
      continue
    }

    if (anchor == "") {
      continue
    }

    const headings = inEmulator ? emulatorHeadingsOf(path) : pagesRead.get(path)?.headings,
      found = headings?.get(anchor)

    if (found == null) {
      refuse(where, `(${target}) names a heading ${fromRoot(path)} does not have`)
    } else if (found == "twice") {
      refuse(
        where,
        `(${target}) names a heading ${fromRoot(path)} has twice, and a link finds only the first`
      )
    } else if (found != "plain") {
      refuse(
        where,
        `(${target}) names a heading that is more than words of letters and digits one space or hyphen apart, whose published anchor is spelled otherwise; reword the heading`
      )
    }
  }
}

for (const path of pictures) {
  if (!cited.has(path)) {
    refuse(fromRoot(path), "is shown by no page")
  }
}

for (const refusal of refusals) {
  console.error(refusal)
}

if (refusals.length > 0) {
  process.exit(1)
}

console.log(`${pages.length} pages and ${pictures.length} pictures under docs/`)
