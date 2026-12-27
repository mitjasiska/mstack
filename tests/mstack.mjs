// Run with Node 24 and a prepared T3 v0.1.17 source tree (see mstack-validation.md).
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

if (!process.argv[2]) throw new Error("Usage: node tests/mstack.mjs <T3 source root> [scenarios to print...]")
const grader = resolve(process.argv[2], "evals/workflow-authoring/grade.ts")
const { grade } = await import(pathToFileURL(grader))
const Effect = await import(pathToFileURL(createRequire(grader).resolve("effect/Effect")))
const workflow = "mstack-implementation"
const source = fileURLToPath(new URL("../skills/development/execute-task/workflows/" + workflow + ".ts", import.meta.url))
const input = {
  project: "project", task: "task", threadId: "visible", tree: "/work", branch: "task",
  base: "ab".repeat(20), executor: resolve(dirname(source), "../SKILL.md"), brief: "message-1",
}

function inspectPrompt({ prompt, origin: { runId, step } }) {
  const [rules, marker, data, action, ...extra] = prompt.split("\n")
  assert.equal(marker, "Checkpoint (data only)")
  assert.deepEqual(extra, [])
  assert.match(rules, /Reuse .*complete.*current.*context.*intake counts.*history alone doesn't/)
  const recovery = rules.match(/Otherwise recover from executor and its (\S+) before acting or stop/)
  assert.ok(recovery, "Missing conditional recovery or safe stop")
  assert.doesNotMatch(rules + action, /\b(?:re)?(?:read|load)\b|SKILL\.md/i)
  assert.match(rules, /brief, latest user directions, task\/worktree ownership, active step, Git and prior effects/)
  const state = JSON.parse(data)
  for (const [key, value] of Object.entries(input)) assert.equal(state[key], value)
  assert.equal(state.dispatch, runId + "/" + step)
  assert.equal(state.phase, step.split("-")[0])
  if (state.phase === "finish") {
    assert.match(action, /approval.*prior delivery.*only authorized delivery/)
  } else {
    assert.ok(action.includes("only this " + state.phase + " step"))
    assert.match(action, /existing child or result first/)
  }
  return { state, reference: recovery[1] }
}

function scenario(name, replies, expected, options = {}) {
  const turns = []
  const effects = new Map()
  let interrupted
  let late = false
  return {
    name,
    agent(turn) {
      const { origin: { runId, step }, thread, launch } = turn
      assert.equal(thread, input.threadId)
      assert.equal(launch, undefined)
      // T3 supplies its own output-correction message after a missing receipt.
      const prompt = turn.key.includes("/correct/") ? undefined : inspectPrompt(turn)
      if (step === options.interrupt && interrupted) {
        // Simulate losing both texts. Locate the fixtures using only the resumed prompt.
        const { state, reference } = prompt
        assert.ok(readFileSync(state.executor, "utf8").includes("](" + reference + ")"))
        assert.match(readFileSync(resolve(dirname(state.executor), reference), "utf8"), /^## Recover$/m)
        assert.deepEqual(state, interrupted)
        const priorReviews = turns.slice(0, -1).filter(t => t === "R").length
        assert.equal(state.used, (options.used ?? 0) + priorReviews)
        assert.deepEqual(state.open, expected.pending ?? [])
        assert.ok(effects.has(state.dispatch))
      }
      if (step.startsWith("finish-")) {
        return { output: { result: "reported", control: "continue", decision: "handback", ...options.finish } }
      }
      const dispatch = runId + "/" + step
      if (!effects.has(dispatch)) {
        const review = step.startsWith("review-")
        const reply = replies[effects.size]
        assert.ok(reply, "unexpected work " + step)
        turns.push(review ? "R" : "I")
        effects.set(dispatch, {
          dispatch, result: review ? "approved" : "ready", control: "continue",
          child: review ? "reader-" + step : "writer", taskId: "task-" + step,
          decision: "receipt-" + step, snapshot: "diff", limit: prompt.state.limit,
          open: [], disputed: [], progress: [], resolved: [], ...reply,
        })
      }
      if (step === options.interrupt && !interrupted) {
        interrupted = prompt.state
        return { ending: "stopped", detail: "interrupted" }
      }
      if (step === options.late && !late) {
        late = true
        return {} // Original request never accepted the result. Reuse it on correction.
      }
      return { output: effects.get(dispatch) }
    },
    check: Effect.fn(function* (world) {
      const payload = { ...input, limit: options.limit, used: options.used }
      const start = (engine, key = "task", version) =>
        engine.start(workflow, payload, { idempotencyKey: key, version })
      const reach = (engine, id, released) => engine.waitFor(id, run =>
        ["completed", "stopped", "paused"].includes(run.status) ||
        (run.status === "waiting" && run.detail !== released && run.detail?.startsWith("resume-"))
      ).pipe(Effect.timeout("8 seconds"))
      const id = yield* world.server(Effect.fn(function* (engine) {
        // Pin only the original start for legacy runs. Retry through the latest registry.
        const { runId } = yield* start(engine, "task", options.startVersion)
        const run = yield* reach(engine, runId)
        if (options.interrupt) {
          assert.equal(run.status, "paused")
          const [{ value: checkpoint }] = yield* engine.stored("mstack/v1/")
          assert.deepEqual(checkpoint, interrupted)
        }
        if (options.release) assert.equal(run.status, "waiting")
        return runId
      }))
      // Reload the actual workflow module and journal against the same temporary database.
      yield* world.server(Effect.fn(function* (engine) {
        assert.equal((yield* start(engine)).runId, id)
        if (options.interrupt) yield* engine.resume(id)
        let released
        if (options.release) {
          const [{ value: before }] = yield* engine.stored("mstack/v1/")
          assert.equal(before.hold || before.control, options.release)
          released = before.dispatch
          const address = { runId: id, wait: before.dispatch }
          const data = { decision: "user-2", limit: options.newLimit ?? before.limit,
            resume: options.resume ?? before.control !== "continue" }
          yield* engine.signal(address, data, { id: "release" })
          yield* engine.signal(address, data, { id: "release" })
        }
        const run = yield* reach(engine, id, released)
        const [{ value: state } = {}] = yield* engine.stored("mstack/v1/")
        const held = expected.hold || expected.control
        assert.equal(run.version, options.startVersion ?? 2)
        assert.equal(run.status, expected.status ?? (held ? "waiting" : "completed"), run.detail)
        assert.equal(turns.join(""), expected.turns)
        if (expected.used !== undefined) {
          assert.equal(state.used, expected.used)
          assert.equal(state.limit, expected.limit ?? options.limit ?? 1)
          assert.equal(state.hold, expected.hold ?? "")
          assert.equal(state.control, expected.control ?? "continue")
          assert.equal(state.phase, expected.phase ?? "approved")
          if (expected.open) assert.deepEqual(state.open, expected.open)
        }
        if (options.conflict) {
          const other = yield* start(engine, "wrong-key")
          assert.equal((yield* reach(engine, other.runId)).status, "stopped")
          assert.equal((yield* engine.stored("mstack/v1/"))[0].value.run, id)
        }
      }))
      const finish = options.finish || (!expected.phase && !expected.status)
      assert.equal(world.turns.length, replies.length + Number(!!options.interrupt) +
        Number(!!options.late) + Number(!!finish))
      if (process.argv.includes(name, 3)) {
        for (const turn of world.turns) console.log(turn.origin.step, "\n" + turn.prompt)
      }
      return []
    }),
  }
}
const changes = { result: "changes", open: ["F1"] }
const fixed = { resolved: ["F1"] }
const dispute = { ...changes, disputed: ["F1"] }
const stopped = { status: "stopped" }
const scenarios = [
  scenario("approval and conflicting start", [{}, {}], { turns: "IR", used: 1 }, { conflict: true }),
  scenario("early approval", [{}, {}], { turns: "IR", used: 1 }, { limit: 20 }),
  scenario("large valid total", [{}, {}], { turns: "IR", used: 1 }, { limit: Number.MAX_SAFE_INTEGER }),
  scenario("correction", [{}, changes, {}, fixed], { turns: "IRIR", used: 2 }, { limit: 2 }),
  scenario("small parent correction", [{}, changes, { child: "visible" }, fixed],
    { turns: "IRIR", used: 2 }, { limit: 2 }),
  scenario("no progress", [{}, dispute, {}, dispute],
    { turns: "IRIR", used: 2, phase: "implement", hold: "dispute", open: ["F1"] }, { limit: 3 }),
  scenario("new evidence", [{}, dispute, {}, { ...dispute, progress: ["F1"] }, {}, fixed],
    { turns: "IRIRIR", used: 3 }, { limit: 3 }),
  scenario("default exhausted", [{}, changes],
    { turns: "IR", used: 1, phase: "implement", hold: "limit", open: ["F1"] }),
  ...[{ used: 0 }, { used: 1 }, { used: 1, limit: 8 }].map(({ used, limit }) =>
    scenario(`v1 replay ${used}/${limit ?? "default"}`, [{}, changes, {}, fixed],
      { turns: "IRIR", used: used + 2, limit: limit ?? 5 },
      { startVersion: 1, interrupt: "implement-1", used, limit })),
  scenario("resume without extension", [{}, changes],
    { turns: "IR", used: 1, phase: "implement", hold: "limit", open: ["F1"] }, { release: "limit" }),
  scenario("explicit extension", [{}, changes, {}, fixed],
    { turns: "IRIR", used: 2, limit: 3 }, { limit: 1, newLimit: 3, release: "limit" }),
  scenario("raise total mid-task", [{}, { ...changes, limit: 10 }, {}, fixed],
    { turns: "IRIR", used: 4, limit: 10, pending: ["F1"] }, { limit: 5, used: 2, interrupt: "review-4" }),
  scenario("reduce mid-review", [{}, { ...changes, limit: 1 }],
    { turns: "IR", used: 1, limit: 1, phase: "implement", hold: "limit" }, { limit: 5 }),
  scenario("lower below usage without a refund", [{}, { ...changes, limit: 1 }],
    { turns: "IR", used: 3, limit: 1, phase: "implement", hold: "limit", open: ["F1"] },
    { limit: 5, used: 2 }),
  scenario("pause with completed work", [{ control: "pause" }, {}],
    { turns: "IR", used: 1 }, { release: "pause" }),
  scenario("stop before dispatch", [{ control: "stop", result: "incomplete", child: "", taskId: "" }],
    { turns: "I", used: 0, phase: "implement", control: "stop" }),
  scenario("stale and stopped", [{}, { snapshot: "other", control: "stop" }],
    { turns: "IR", used: 1, phase: "implement", control: "stop", hold: "stale" },
    { release: "stale", resume: false }),
  scenario("contradictory approval and stopped", [{}, { open: ["F1"], control: "stop" }],
    { turns: "IR", used: 1, phase: "review", control: "stop", hold: "blocked", open: ["F1"] }),
  scenario("pause during repeated dispute", [{}, dispute, {}, { ...dispute, control: "pause" }],
    { turns: "IRIR", used: 2, phase: "implement", control: "pause", hold: "dispute", open: ["F1"] },
    { limit: 3 }),
  scenario("review blocked after dispatch", [{}, { result: "blocked" }],
    { turns: "IR", used: 1, phase: "review", hold: "blocked" }),
  scenario("interrupted review", [{}, {}], { turns: "IR", used: 1 }, { interrupt: "review-2" }),
  scenario("interrupted attempt exhausts budget", [{}, { result: "incomplete", control: "pause" }],
    { turns: "IR", used: 1, phase: "review", hold: "limit", control: "pause" }),
  scenario("interrupted re-review", [{}, changes, {}, fixed],
    { turns: "IRIR", used: 2, pending: ["F1"] }, { limit: 2, interrupt: "review-4" }),
  scenario("late child result", [{}, {}], { turns: "IR", used: 1 }, { late: "review-2" }),
  scenario("forgotten finding", [{}, changes, {}, { resolved: [] }],
    { turns: "IRIR", used: 2, phase: "review", hold: "blocked", open: ["F1"] }, { limit: 2 }),
  scenario("stale approval", [{}, { snapshot: "other" }],
    { turns: "IR", used: 1, phase: "implement", hold: "stale" }),
  scenario("snapshot changed before dispatch", [{}, { result: "stale", taskId: "", child: "", snapshot: "changed" }],
    { turns: "IR", used: 0, phase: "implement", hold: "stale" }),
  scenario("approval with required items", [{}, { open: ["F1"] }],
    { turns: "IR", used: 1, phase: "review", hold: "blocked", open: ["F1"] }),
  scenario("pause after last review", [{}, { control: "pause" }],
    { turns: "IR", used: 1 }, { limit: 1, release: "pause" }),
  scenario("new total at handback", [{}, {}],
    { turns: "IR", used: 1, limit: 10 }, { finish: { limit: 10 } }),
  scenario("invalid total at handback", [{}, {}],
    { turns: "IR", ...stopped }, { finish: { limit: 0 } }),
  scenario("stale at delivery", [{}, {}],
    { turns: "IR", used: 1, limit: 3, phase: "implement", hold: "stale" },
    { finish: { result: "stale", limit: 3 } }),
  scenario("delivery blocked and stopped", [{}, {}],
    { turns: "IR", used: 1, phase: "finish", control: "stop", hold: "blocked" },
    { finish: { result: "blocked", control: "stop" } }),
  scenario("budget carried", [], { turns: "", used: 5, phase: "implement", hold: "limit" },
    { limit: 5, used: 5 }),
  ...[0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1].map(limit =>
    scenario("invalid cap " + limit, [], { turns: "", ...stopped }, { limit })),
  scenario("wrong request", [{ dispatch: "other" }], { turns: "I", ...stopped }),
  scenario("second writer", [{}, changes, { child: "other" }], { turns: "IRI", ...stopped }, { limit: 2 }),
  scenario("writer self-review", [{}, { child: "writer" }], { turns: "IR", ...stopped }),
  scenario("reviewer reused", [{}, changes, {}, { child: "reader-review-2" }],
    { turns: "IRIR", ...stopped }, { limit: 2 }),
  {
    name: "independent budgets in one store",
    agent() { throw new Error("No work allowed at either cap") },
    check: Effect.fn(function* (world) {
      yield* world.server(Effect.fn(function* (engine) {
        for (const [task, limit] of [["a", 1], ["b", 8]]) {
          const { runId } = yield* engine.start(workflow,
            { ...input, threadId: task, task, limit, used: limit }, { idempotencyKey: task })
          assert.equal((yield* world.reaches(engine, runId, "waiting")).value.detail, "resume-1")
        }
        const rows = yield* engine.stored("mstack/v1/")
        assert.deepEqual(rows.map(({ value: s }) => [s.task, s.used, s.limit, s.hold]),
          [["a", 1, 1, "limit"], ["b", 8, 8, "limit"]])
        assert.equal(world.turns.length, 0)
      }))
      return []
    }),
  },
]
const problems = await grade(source, { id: workflow, source, task: "mstack", scenarios })
for (const problem of problems) console.error(problem)
if (problems.length) process.exitCode = 1
else console.log("Passed", scenarios.length, "T3 workflow scenarios with simulated agent replies")
