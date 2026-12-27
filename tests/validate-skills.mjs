import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

// Accept the flat, single-line YAML used by mStack. Fail on unsupported
// syntax instead of guessing the meaning of arbitrary YAML.
function stringValue(key, value) {
  // Only spaces and tabs separate YAML values from comments or line endings.
  const quoted = /^("(?:[^"\\]|\\.)*"|'(?:[^']|'')*')(?:[ \t]+#.*)?[ \t]*$/u.exec(value)?.[1]
  if (quoted) {
    if (quoted.startsWith("'")) return quoted.slice(1, -1).replaceAll("''", "'")
    // Ignore escaped backslashes and check each escape before JSON combines pairs.
    if (/\\ud[89a-f][\da-f]{2}/i.test(quoted.replaceAll("\\\\", " "))) {
      throw new Error(`${key} contains a surrogate escape. Write the character directly in UTF-8`)
    }
    try {
      return JSON.parse(quoted)
    } catch {
      throw new Error(`use JSON escapes in the double-quoted ${key}`)
    }
  }

  if (/^["']/.test(value)) {
    throw new Error(`invalid quoted ${key}. Check the closing quote and any trailing characters`)
  }

  const plain = value.split(/[ \t]#/, 1)[0].replace(/[ \t]+$/, "")
  if (/:($|[ \t])/.test(plain)) throw new Error(`quote the full ${key} value containing a colon`)
  if (!/^\p{L}/u.test(plain) || /^(true|false|null|yes|no|on|off)$/i.test(plain)) {
    throw new Error(`${key} needs a nonempty string on one line. Start with a letter or use quotes`)
  }
  return plain
}

function validate(file) {
  const source = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(file))
  const lines = source.split(/\r?\n/)
  const end = lines.indexOf("---", 1)
  if (lines[0] !== "---" || end < 0) throw new Error("expected frontmatter between two --- lines at the start")

  const fields = new Map()
  for (let i = 1; i < end; i++) {
    const line = lines[i]
    if (/[\x00-\x08\x0b-\x1f\x7f-\x9f\ufffe\uffff]/u.test(line)) {
      throw new Error(`invalid YAML character on line ${i + 1}`)
    }
    if (/^ *(#.*)?$/u.test(line)) continue
    const match = /^([a-z][a-z0-9-]*):(?:[ \t]+(.*))?$/.exec(line)
    if (!match) throw new Error(`invalid frontmatter on line ${i + 1}, expected key: value`)
    const [, key, value = ""] = match
    if (fields.has(key)) throw new Error(`duplicate ${key} on line ${i + 1}`)
    fields.set(key, stringValue(key, value))
  }

  for (const key of ["name", "description"]) {
    if (!fields.has(key)) throw new Error(`missing ${key} in frontmatter`)
    const text = fields.get(key).trim()
    if (!/[\p{L}\p{N}]/u.test(text) || (key === "description" && /^(TODO|TBD|\[TODO:.*\])$/i.test(text))) {
      throw new Error(`${key} must contain text beyond whitespace, punctuation or a placeholder`)
    }
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(fields.get("name"))) {
    throw new Error("name must use lowercase letters and digits separated by single hyphens")
  }
}

function directories(root) {
  return readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => join(root, entry.name))
}

try {
  const paths = process.argv.slice(2)
  const skills = paths.length ? paths : directories("skills").flatMap(directories)
  if (!skills.length) throw new Error("no skill directories found under skills/<category>/")
  for (const path of skills) {
    const file = join(path, "SKILL.md")
    try {
      validate(file)
      console.log(`OK ${file}`)
    } catch (error) {
      const reason = error.code === "ENOENT" ? "missing SKILL.md" : error.message
      console.error(`${file}: ${reason}`)
      process.exitCode = 1
    }
  }
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
