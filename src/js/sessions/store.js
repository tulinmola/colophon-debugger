const DATABASE = "colophon-sessions",
  VERSION = 1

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
  if (!opened) {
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

function uniqueName(base, kept) {
  const taken = new Set(kept.map(session => session.name))

  let name = base
  for (let count = 2; taken.has(name); count++) {
    name = `${base} (${count})`
  }

  return name
}

async function all() {
  const transaction = await begin("sessions", "readonly"),
    request = transaction.objectStore("sessions").getAll(),
    kept = await settled(request)

  return kept.sort((one, other) => other.openedAt - one.openedAt)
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

async function put(session, files) {
  const transaction = await begin(["sessions", "files"], "readwrite"),
    request = transaction.objectStore("sessions").put(session),
    id = await settled(request)

  transaction.objectStore("files").put(files, id)
  await finished(transaction)

  return id
}

async function add(session, files) {
  const kept = await all(),
    name = uniqueName(session.name, kept)

  return put({ ...session, name }, files)
}

async function duplicate(id) {
  const session = await find(id),
    files = await filesOf(id)

  delete session.id
  session.name = `${session.name} copy`

  return add(session, files)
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

export const sessions = { all, find, filesOf, add, duplicate, put, save, saveFiles, remove }
