import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const validator = fileURLToPath(new URL("validate-skills.mjs", import.meta.url))
const skill = fields => `---\n${fields}\n---\n\nList the files.\n`

function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), "mstack-skills-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const dir = join(cwd, "skills", "development")
  return {
    add(name, source) {
      const path = join(dir, name)
      mkdirSync(path, { recursive: true })
      if (source !== undefined) writeFileSync(join(path, "SKILL.md"), source)
      return path
    },
    run(...paths) {
      return spawnSync(process.execPath, [validator, ...paths], { cwd, encoding: "utf8" })
    },
  }
}

test("check the collection and individual skills, including quoted strings and CRLF", t => {
  const { add, run } = fixture(t)
  const path = add("list-files", skill("name: list-files\ndescription: List files."))
  add("draft-notes", skill("name: draft-notes  \ndescription: 'Draft notes.' \t"))
  add("unicode", skill('name: unicode\ndescription: "Draft 🚀 notes with \\u00e9 and literal \\\\ud83d."'))
  const quoted = skill(`name: 'list-changes' # label\ndescription: "List changes: include #123." # summary`)
  add("list-changes", quoted.replaceAll("\n", "\r\n"))
  const all = run()
  assert.equal(all.status, 0, all.stderr)
  assert.match(all.stdout, /list-files/)
  assert.match(all.stdout, /list-changes/)
  add("missing")
  const selected = run(path)
  assert.equal(selected.status, 0, selected.stderr)
})

test("report each invalid directory and return a failing exit status", t => {
  const { add, run } = fixture(t)
  const cases = [
    ["missing-file", undefined, /missing SKILL\.md/],
    ["no-header", "name: example\ndescription: List files.", /frontmatter/],
    ["unclosed", "---\nname: example\ndescription: List files.\n---oops", /frontmatter/],
    ["bad-key", skill("name: example\ndescription: List files.\nbroken"), /line 4/],
    ["duplicate", skill("name: example\nname: other\ndescription: List files."), /duplicate.*name/i],
    ["missing-name", skill("description: List files."), /name/],
    ["missing-description", skill("name: example"), /description/],
    ["blank-name", skill("name: '  '\ndescription: List files."), /name/],
    ["blank-description", skill('name: example\ndescription: "  "'), /description/],
    ["empty", skill("name: example\ndescription:"), /description/],
    ["comment", skill("name: example\ndescription: # text"), /description/],
    ["number", skill("name: 42\ndescription: List files."), /name/],
    ["bad-name", skill("name: bad--name\ndescription: List files."), /name/],
    ["nbsp-after-name", skill("name: 'example'\u00a0\ndescription: List files."), /quoted name/],
    ["nbsp-in-name", skill("name: example\u00a0 # label\ndescription: List files."), /name/],
    ["nbsp-after-description", skill('name: example\ndescription: "List files."\u00a0'), /quoted description/],
    ["high-surrogate", skill('name: example\ndescription: "Draft \\uD800 notes."'), /description.*surrogate/],
    ["low-surrogate", skill('name: example\ndescription: "Draft \\udfff notes."'), /description.*surrogate/],
    ["surrogate-pair", skill('name: example\ndescription: "Draft \\ud83d\\ude80 notes."'), /description.*surrogate/],
    ["control", skill("name: example\ndescription: List\x01 files."), /line 3/],
    ...["null", "true", "3.14", "[list]", "{key: value}", "'unfinished", '"broken', '"bad\\q"', "List: files", '"..."', "TODO"]
      .map((value, i) => [`bad-value-${i}`, skill(`name: example\ndescription: ${value}`), /description/]),
  ]
  for (const [name, source] of cases) add(name, source)
  const { status, stderr } = run()
  assert.equal(status, 1)
  for (const [name, , reason] of cases) {
    const line = stderr.split("\n").find(message => message.includes(join("development", name, "SKILL.md")))
    assert.ok(line, `Missing diagnostic for ${name}\n${stderr}`)
    assert.match(line.split("SKILL.md: ").at(-1), reason)
  }
})
