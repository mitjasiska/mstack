// Offline simulation. The packaged tables supply lookup, precedence and option rules.
// Fixtures stand in for the agent, user home, T3 catalog and durable records.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8")
const contract = skill => read("skills/development/" + skill + "/references/models.md")
const executor = contract("execute-task")
const reconciliation = contract("reconcile-branch")
const example = read("README.md").split("### Choose role models")[1].split("```json")[1].split("```")[0]

function table(heading) {
  const block = executor.split(/\r?\n\r?\n/).find(part => part.startsWith("| " + heading + " |"))
  return block.split(/\r?\n/).slice(2).map(row => row.split("|").slice(1, -1).map(cell => cell.trim()))
}

const layers = table("Layer").map(([name]) => name)
function first(heading, ...facts) {
  const match = table(heading).find(([condition]) => facts.includes(condition))
  assert.ok(match, "Unknown " + heading + " for " + facts)
  return match[1]
}

const codex = { providerInstanceId: "dev-code", model: "code",
  options: { reasoningEffort: "medium", serviceTier: "default" } }
const claude = { providerInstanceId: "dev-chat", model: "chat",
  options: { effort: "high", ultracode: false } }
const codeOptions = { reasoningEffort: ["medium", "high"], serviceTier: ["default"] }
const providers = [
  { id: "dev-code", driver: "codex", models: { code: codeOptions, "gpt-6.2-sol": codeOptions,
    compact: { reasoningEffort: ["medium"] } } },
  { id: "dev-chat", driver: "claudeAgent", models: { chat: { effort: ["medium", "high"], ultracode: [true, false] } } },
]
const roles = ["implementer", "reviewer", "reconciler"]

function overlay(previous, choice) {
  const name = choice.provider ?? previous.providerInstanceId
  const matches = providers.filter(p => p.id === name || p.driver === name)
  assert.equal(matches.length, 1, "Unknown or ambiguous provider")
  const [{ id, models }] = matches
  const switched = id !== previous.providerInstanceId
  const model = choice.model ?? (switched ? undefined : previous.model)
  assert.ok(Object.hasOwn(models, model), "Unsupported or missing model")
  const supports = ([key, value]) => models[model][key]?.includes(value)
  const keep = first("Change", switched && "Different provider instance",
    choice.options && !Object.keys(choice.options).length && "Explicit empty options object",
    previous.model !== model && "Different model", "Otherwise")
  const base = { None: {}, All: previous.options,
    "Compatible only": Object.fromEntries(Object.entries(previous.options).filter(supports)) }[keep]
  assert.ok(base)
  const options = { ...base, ...choice.options }
  assert.ok(Object.entries(options).every(supports), "Unsupported option")
  return { providerInstanceId: id, model, options }
}

function select(role, start, personal, stack, task, round) {
  const inputs = { "Starting selection": start, Personal: personal?.[role],
    Stack: stack?.[role], Task: task?.[role], Round: role === "reviewer" ? round : undefined }
  return layers.map(name => inputs[name]).filter(Boolean).reduce(overlay)
}

const readiness = "New task at first readiness, including PR work"
const reuse = "Saved or caller-supplied resolution"
const resume = "Worker, retry, review, nested operation or resume"
function home(file) {
  return {
    file, reads: 0,
    prepare(...facts) {
      const action = first("Situation", ...facts)
      if (action !== "Read once") return action
      this.reads++
      if (this.file === undefined) return {}
      if (this.file instanceof Error) throw this.file
      const { models = {} } = JSON.parse(this.file)
      assert.ok(Object.keys(models).every(role => roles.includes(role)), "Unknown role")
      return models
    },
  }
}

test("Standalone installation carries the same complete selection rules", () => {
  assert.equal(reconciliation, executor)
})

for (const start of [codex, claude]) {
  test(start.providerInstanceId + " survives readiness, handoff and a changed file on resume", () => {
    const user = home()
    const personal = user.prepare(readiness)
    const saved = roles.map(role => select(role, start, personal))
    user.file = example
    assert.equal(user.prepare(readiness, reuse), "Reuse")
    assert.equal(user.prepare(resume, reuse), "Reuse")
    assert.deepEqual(JSON.parse(JSON.stringify(saved)), [start, start, start])
    assert.equal(user.reads, 1)
    assert.equal(select("reviewer", start, user.prepare(readiness)).model, "gpt-6.2-sol")
    assert.equal(user.reads, 2)
  })
}

test("The README reviewer example switches a launched Claude task to Codex for review only", () => {
  const user = home(example)
  assert.equal(user.prepare("New-thread planner"), "Forward starting selection")
  assert.equal(user.reads, 0)
  const settings = user.prepare(readiness)
  assert.deepEqual(roles.map(role => select(role, claude, settings)), [claude,
    { providerInstanceId: "dev-code", model: "gpt-6.2-sol", options: { reasoningEffort: "high" } }, claude])
  assert.equal(user.reads, 1)
})

test("A personal implementer change and explicit steering leave both other roles alone", () => {
  const user = home('{"models":{"implementer":{"options":{"reasoningEffort":"high"}}}}')
  const personal = user.prepare(readiness)
  const expected = { ...codex, options: { ...codex.options, reasoningEffort: "high" } }
  assert.deepEqual(roles.map(role => select(role, codex, personal)), [expected, codex, codex])
  const steering = { implementer: { provider: "dev-chat", model: "chat" } }
  assert.deepEqual(roles.map(role => select(role, codex, personal, undefined, steering)),
    [{ ...claude, options: {} }, codex, codex])
  assert.equal(user.reads, 1)
})

test("Stack items and nested reconciliation share one read and independent round choices", () => {
  const user = home(example)
  const personal = user.prepare("New stack at intake")
  const chat = { provider: "claudeAgent", model: "chat", options: { effort: "high" } }
  const stack = { reviewer: { model: "code" }, reconciler: chat }
  const item = { reviewer: { options: { reasoningEffort: "medium" } } }
  const firstItem = select("reviewer", codex, personal, stack)
  assert.deepEqual(firstItem, { ...codex, options: { ...codex.options, reasoningEffort: "high" } })
  user.file = new Error("No item reads allowed")
  const reviewer = select("reviewer", codex, personal, stack, item)
  const roundOne = select("reviewer", codex, personal, stack, item, chat)
  const worker = select("reconciler", codex, personal, stack, item)
  assert.deepEqual(roundOne, { providerInstanceId: "dev-chat", model: "chat", options: { effort: "high" } })
  assert.deepEqual(worker, roundOne)
  assert.deepEqual(select("implementer", codex, personal, stack, item), codex)
  const restored = JSON.parse(JSON.stringify({ reviewer, rounds: { 1: roundOne }, worker }))
  const attempt = used => restored.rounds[used + 1] ?? restored.reviewer
  assert.deepEqual(attempt(0), roundOne)
  assert.equal(user.prepare(resume, reuse), "Reuse")
  assert.deepEqual(attempt(1), codex)
  assert.equal(user.reads, 1)
})

test("Standalone reconciliation keeps the caller's reviewer when the worker differs", () => {
  const user = home(JSON.stringify({ models: { reconciler: { provider: "dev-chat", model: "chat" } } }))
  const personal = user.prepare("New standalone reconciliation")
  assert.deepEqual(select("reconciler", codex, personal), { ...claude, options: {} })
  assert.deepEqual(select("reviewer", codex, personal), codex)
  assert.equal(user.prepare(resume, reuse), "Reuse")
  assert.equal(user.reads, 1)
})

test("A model change keeps compatible values unless explicitly cleared", () => {
  assert.deepEqual(overlay(codex, { model: "compact" }).options, { reasoningEffort: "medium" })
  assert.deepEqual(overlay(codex, { model: "compact", options: {} }).options, {})
  assert.deepEqual(overlay(claude, { options: {} }).options, {})
})

test("Invalid inputs fail without retrying the file or replacing the selection", () => {
  for (const bad of [new Error("EACCES"), "{", '{"models":{"writer":{}}}']) {
    const user = home(bad)
    assert.throws(() => user.prepare(readiness))
    assert.equal(user.prepare("Prior lookup with missing or failed result", readiness), "Stop")
    assert.equal(user.reads, 1)
  }
  for (const bad of [{ provider: "unknown" }, { provider: "claudeAgent" }, { model: "absent" },
    { options: { effort: "high" } }, { options: { reasoningEffort: "unknown" } }]) {
    assert.throws(() => overlay(codex, bad), /Unknown|Unsupported/)
  }
  assert.equal(first("Situation", resume), "Recover")
  assert.equal(first("Situation", "Prior successful lookup, resolution unfinished", readiness),
    "Finish from saved inputs")
})
