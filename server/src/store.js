import { promises as fs } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, "..", "data")

/**
 * Lightweight JSON "database". Each collection is a single .json file
 * on disk containing an array of records. Reads/writes are async and
 * writes are done atomically-ish (read -> mutate -> write).
 */
function filePath(name) {
  return path.join(DATA_DIR, `${name}.json`)
}

export async function readCollection(name) {
  try {
    const raw = await fs.readFile(filePath(name), "utf-8")
    const parsed = JSON.parse(raw || "[]")
    return Array.isArray(parsed) ? parsed : []
  } catch (err) {
    if (err.code === "ENOENT") return []
    throw err
  }
}

export async function writeCollection(name, records) {
  await fs.mkdir(DATA_DIR, { recursive: true })
  await fs.writeFile(filePath(name), JSON.stringify(records, null, 2) + "\n", "utf-8")
  return records
}

export async function appendToCollection(name, record) {
  const records = await readCollection(name)
  records.push(record)
  await writeCollection(name, records)
  return record
}
