// Offline simulation. The packaged tables supply lookup, precedence and option rules.
// Fixtures stand in for the agent, user home, T3 catalog and durable records.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8")
const contract = skill => read("skills/development/" + skill + "/references/models.md")
const executor = contract("execute-task")
const reconciliation = contract("reconcile-branch")
const readme = read("README.md")
const jsonExample = heading => readme.split("### " + heading)[1].split("```json")[1].split("```")[0]
const example = jsonExample("Choose role models")

function table(heading) {
  const block = executor.split(/\r?\n\r?\n/).find(part => part.startsWith("| " + heading + " |"))
  assert.ok(block, "Missing table for " + heading)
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

function select(role, start, personal, task, round) {
  const inputs = { "Starting selection": start, Personal: personal?.models?.[role],
    Task: task?.[role], Round: role === "reviewer" ? round : undefined }
  return layers.map(name => inputs[name]).filter(Boolean).reduce(overlay)
}

// As with model choices, the fixture supplies the interpreted user request.
function reviewLimit(personal, current, instruction, n) {
  if (instruction) assert.ok(Number.isSafeInteger(n) && n > 0, "Invalid review instruction")
  const total = first("Review input", instruction, current !== undefined && "Existing task",
    personal.maxReviewRounds !== undefined && "Personal override", "Default")
  const values = { N: n, "Current + N": current + n, Current: current,
    "`maxReviewRounds`": personal.maxReviewRounds }
  const value = values[total] ?? Number(total)
  assert.ok(Number.isSafeInteger(value) && value > 0, "Invalid review total")
  return value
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
      const settings = JSON.parse(this.file)
      const { models = {}, maxReviewRounds } = settings
      assert.ok(Object.keys(settings).every(key => ["models", "maxReviewRounds"].includes(key)), "Unknown setting")
      if (maxReviewRounds !== undefined) {
        assert.ok(Number.isSafeInteger(maxReviewRounds) && maxReviewRounds > 0, "Invalid maxReviewRounds")
      }
      assert.ok(Object.keys(models).every(role => roles.includes(role)), "Unknown role")
      return settings
    },
  }
}

test("Standalone installation carries the same complete selection rules", () => {
  assert.equal(reconciliation, executor)
  assert.deepEqual(layers, ["Starting selection", "Personal", "Task", "Round"])
})

for (const start of [codex, claude]) {
  test(start.providerInstanceId + " survives readiness, handoff and a changed file on resume", () => {
    const user = home()
    const personal = user.prepare(readiness)
    assert.equal(reviewLimit(personal), 1)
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
  assert.equal(reviewLimit(settings), 1)
  assert.deepEqual(roles.map(role => select(role, claude, settings)), [claude,
    { providerInstanceId: "dev-code", model: "gpt-6.2-sol", options: { reasoningEffort: "high" } }, claude])
  assert.equal(user.reads, 1)
})

test("A personal limit works alone and alongside models in the same lookup", () => {
  const limits = JSON.parse(jsonExample("Set review rounds"))
  for (const overrides of [{}, JSON.parse(example)]) {
    const user = home(JSON.stringify({ ...limits, ...overrides }))
    const settings = user.prepare(readiness)
    assert.equal(reviewLimit(settings), 20)
    assert.equal(select("reviewer", claude, settings).model, overrides.models ? "gpt-6.2-sol" : "chat")
    assert.equal(user.reads, 1)
  }
})

test("Higher and lower totals apply only to the requesting task", () => {
  const user = home('{"maxReviewRounds":5}')
  for (const n of [10, 2]) {
    assert.equal(reviewLimit(user.prepare(readiness), undefined, "Use N rounds", n), n)
    assert.equal(reviewLimit(user.prepare(readiness)), 5)
  }
  assert.equal(user.reads, 4)
})

test("Steering changes the saved total and preserves usage through handoff and recovery", () => {
  const user = home('{"maxReviewRounds":5}')
  const settings = user.prepare(readiness)
  const saved = { limit: reviewLimit(settings), used: 2 }
  user.file = '{"maxReviewRounds":20}'
  for (const [operation, n, expected] of [["Use N rounds", 10, 10], ["Allow N more", 2, 12]]) {
    saved.limit = reviewLimit(settings, saved.limit, operation, n)
    assert.deepEqual(saved, { limit: expected, used: 2 })
    assert.equal(user.prepare(resume, reuse), "Reuse")
    assert.equal(reviewLimit(settings, saved.limit), expected)
  }
  assert.equal(user.reads, 1)
  assert.equal(reviewLimit(user.prepare(readiness)), 20)
})

test("Standalone reconciliation applies the personal total and validates extensions", () => {
  const user = home('{"maxReviewRounds":20}')
  const personal = user.prepare("New standalone reconciliation")
  const current = reviewLimit(personal)
  assert.equal(current, 20)
  assert.equal(reviewLimit(personal, current, "Use N rounds", 2), 2)
  assert.throws(() => reviewLimit(personal, current, "Allow N more", -1), /Invalid review instruction/)
  assert.throws(() => reviewLimit(personal, current, "Allow N more", Number.MAX_SAFE_INTEGER), /Invalid review total/)
  assert.equal(user.reads, 1)
})

test("A personal implementer change and explicit steering leave both other roles alone", () => {
  const user = home('{"models":{"implementer":{"options":{"reasoningEffort":"high"}}}}')
  const personal = user.prepare(readiness)
  const expected = { ...codex, options: { ...codex.options, reasoningEffort: "high" } }
  assert.deepEqual(roles.map(role => select(role, codex, personal)), [expected, codex, codex])
  const steering = { implementer: { provider: "dev-chat", model: "chat" } }
  assert.deepEqual(roles.map(role => select(role, codex, personal, steering)),
    [{ ...claude, options: {} }, codex, codex])
  assert.equal(user.reads, 1)
})

test("A reviewer override expires after one attempt and nested reconciliation reuses the saved task", () => {
  const user = home(JSON.stringify({ ...JSON.parse(example), maxReviewRounds: 2 }))
  const personal = user.prepare(readiness)
  const task = { reviewer: { options: { reasoningEffort: "medium" } }, reconciler: { model: "compact" } }
  const chat = { provider: "claudeAgent", model: "chat", options: { effort: "high" } }
  const saved = {
    limit: reviewLimit(personal),
    implementer: select("implementer", codex, personal, task, chat),
    reviewer: select("reviewer", codex, personal, task),
    reconciler: select("reconciler", codex, personal, task, chat),
    rounds: { 1: select("reviewer", codex, personal, task, chat) },
  }
  user.file = new Error("Unexpected second lookup")
  assert.equal(user.prepare(readiness, reuse), "Reuse")
  const restored = JSON.parse(JSON.stringify(saved))
  const attempt = used => used < restored.limit ? restored.rounds[used + 1] ?? restored.reviewer : undefined
  assert.deepEqual(restored.implementer, codex)
  assert.deepEqual(attempt(0), { providerInstanceId: "dev-chat", model: "chat", options: { effort: "high" } })
  assert.equal(user.prepare(resume, reuse), "Reuse")
  assert.deepEqual(restored.reconciler,
    { providerInstanceId: "dev-code", model: "compact", options: { reasoningEffort: "medium" } })
  assert.deepEqual(attempt(1), { ...codex, model: "gpt-6.2-sol" })
  assert.equal(attempt(2), undefined)
  assert.equal(user.reads, 1)
})

test("Standalone reconciliation keeps the caller's reviewer when the worker differs", () => {
  const user = home(JSON.stringify({ models: { reconciler: { provider: "dev-chat", model: "chat" } } }))
  const personal = user.prepare("New standalone reconciliation")
  assert.equal(reviewLimit(personal), 1)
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
  const invalidLimits = [0, -1, 1.5, "20", true, null, [], {}, Number.MAX_SAFE_INTEGER + 1]
  for (const bad of [new Error("EACCES"), "{", '{"models":{"writer":{}}}', '{"maxRounds":2}',
    ...invalidLimits.map(maxReviewRounds => JSON.stringify({ maxReviewRounds }))]) {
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
