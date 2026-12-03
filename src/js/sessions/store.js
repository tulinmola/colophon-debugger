import { familyOf } from "./family_of"

const DATABASE = "colophon-sessions",
  VERSION = 1

const STARTING_PANELS = ["colophon-controls", "colophon-monitor"]

let opened = null

function settled(request) {
  return new Promise(function (resolve, reject) {
    request.addEventListener("success", () => resolve(request.result))
    request.addEventListener("error", () => reject(request.error))
  })
}

function finished(transaction) {
  return new Promise(function (resolve, reject) {
    transaction.addEventListener("complete", () => resolve())
    transaction.addEventListener("error", () => reject(transaction.error))
    transaction.addEventListener("abort", () => reject(transaction.error))
  })
}

function createStores(event) {
  const database = event.target.result

  database.createObjectStore("sessions", { keyPath: "id", autoIncrement: true })
  database.createObjectStore("files")
}

function open() {
  if (opened == null) {
    const request = indexedDB.open(DATABASE, VERSION)

    request.addEventListener("upgradeneeded", createStores)
    opened = settled(request)
  }

  return opened
}

async function begin(stores, mode) {
  const database = await open()

  return database.transaction(stores, mode)
}

function newSession({ name, model, attributes, discInterface }) {
  const family = familyOf(model),
    given = Object.entries(attributes).filter(([, value]) => value != ""),
    panels = STARTING_PANELS.map(function (localName) {
      const { attributes: starting = {} } = family.panels.find(
        panel => panel.localName == localName
      )

      return { localName, attributes: starting }
    })

  return {
    name,
    machine: { attributes: { machine: model, ...Object.fromEntries(given) }, discInterface },
    panels,
    breakpoints: []
  }
}

async function all() {
  const transaction = await begin("sessions", "readonly"),
    request = transaction.objectStore("sessions").getAll()

  return settled(request)
}

async function find(id) {
  const transaction = await begin("sessions", "readonly"),
    request = transaction.objectStore("sessions").get(id)

  return settled(request)
}

async function filesOf(id) {
  const transaction = await begin("files", "readonly"),
    request = transaction.objectStore("files").get(id)

  return settled(request)
}

async function add(settings, files) {
  const transaction = await begin(["sessions", "files"], "readwrite"),
    session = newSession(settings),
    request = transaction.objectStore("sessions").add(session),
    id = await settled(request)

  transaction.objectStore("files").put(files, id)
  await finished(transaction)

  return id
}

// A session another tab has removed meanwhile stays removed.
async function save(session) {
  const transaction = await begin("sessions", "readwrite"),
    store = transaction.objectStore("sessions"),
    request = store.get(session.id),
    standing = await settled(request)

  if (standing) {
    store.put(session)
  }

  return finished(transaction)
}

async function saveFiles(id, files) {
  const transaction = await begin(["sessions", "files"], "readwrite"),
    request = transaction.objectStore("sessions").get(id),
    standing = await settled(request)

  if (standing) {
    transaction.objectStore("files").put(files, id)
  }

  return finished(transaction)
}

async function remove(id) {
  const transaction = await begin(["sessions", "files"], "readwrite")

  transaction.objectStore("sessions").delete(id)
  transaction.objectStore("files").delete(id)

  return finished(transaction)
}

export const sessions = { all, find, filesOf, add, save, saveFiles, remove }
