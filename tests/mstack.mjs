// Run with Node 24 and a prepared T3 v0.1.18 source tree (see mstack-validation.md).
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

if (!process.argv[2]) throw new Error("Usage: node tests/mstack.mjs <T3 source root> [scenarios to print...]")
const grader = resolve(process.argv[2], "evals/workflow-authoring/grade.ts")
const { grade } = await import(pathToFileURL(grader))
const Effect = await import(pathToFileURL(createRequire(grader).resolve("effect/Effect")))
const TestClock = await import(pathToFileURL(createRequire(grader).resolve("effect/testing/TestClock")))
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
    if (state.gate && state.phase === "implement") {
      assert.match(action, /Use dispatch as clientRequestId.*full task on first assignment.*entry checks before edits/)
      assert.match(action, /Confirm that run started before any Linear transition.*Honor delegate next/)
      assert.doesNotMatch(action, /readiness/)
    }
  }
  return { state, reference: recovery[1] }
}

// T3 keeps the first buffered payload per ID. An unrelated assignment must
// have its own ID even when someone mistakenly addresses the current gate.
const signalId = (runId, wait, { dispatch, taskId, child, childRunId }) =>
  JSON.stringify([runId, wait, dispatch, taskId, child, childRunId])
const signal = (engine, runId, wait, value, id = signalId(runId, wait, value)) =>
  engine.signal({ runId, wait }, value, { id })
const checkpoint = Effect.fn(function* (engine) {
  return (yield* engine.stored("mstack/v1/"))[0].value
})
const assignment = ({ dispatch, taskId, child, childRunId }) => ({ dispatch, taskId, child, childRunId })
const boundary = (engine, id, previous) => engine.waitFor(id, run =>
  ["completed", "stopped", "paused"].includes(run.status) ||
  (run.status === "waiting" && run.detail !== previous && /^(assign|settle|resume)-/.test(run.detail))
).pipe(Effect.timeout("8 seconds"))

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
      if (options.startVersion) return { output: effects.get(dispatch) }
      assert.equal(turn.outputSchema, undefined)
      return {} // The dispatcher may end its turn immediately, without output.
    },
    check: Effect.fn(function* (world) {
      const payload = { ...input, limit: options.limit, used: options.used }
      const start = (engine, key = "task", version) =>
        engine.start(workflow, payload, { idempotencyKey: key, version })
      const reach = Effect.fn(function* (engine, id, previous) {
        for (;;) {
          const run = yield* boundary(engine, id, previous)
          if (run.status !== "waiting" || run.detail.startsWith("resume-")) return run
          const state = yield* checkpoint(engine)
          assert.equal(run.detail, state.gate)
          const reply = effects.get(state.dispatch)
          const receipt = { childRunId: reply.child ? "run-" + reply.taskId : "", ...reply }
          const assigning = run.detail.startsWith("assign-")
          if (!assigning) assert.deepEqual(state.pending, assignment(receipt))
          yield* signal(engine, id, run.detail, assigning ? assignment(receipt) : receipt)
          previous = run.detail
        }
      })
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
        assert.equal(run.version, options.startVersion ?? 3)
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

// The fake T3 delegate history lives outside the Workflow database. Dispatch
// and observable edits happen in the agent callback, before the turn ends.
// Wakes carry only task IDs. Explicit recovery reads the same history.
function delegateCase(name, exercise, { readiness = false, queued = false } = {}) {
  const history = []
  const edits = []
  const wakes = []
  const recoveries = []
  const snapshot = () => edits.join("+")
  function agent(turn) {
    const { state } = inspectPrompt(turn)
    if (state.phase === "finish") {
      return { output: { result: "reported", control: "continue", decision: "done" } }
    }
    assert.equal(turn.outputSchema, undefined)
    assert.ok(history.every(task => task.status !== "working"), "overlapping assignments")
    const preparing = readiness && !history.length
    const n = history.length + 1
    const review = state.phase === "review"
    const ids = {
      dispatch: state.dispatch + (preparing ? "/readiness" : ""), taskId: "task-" + n,
      child: review ? "reader-" + n : "writer", childRunId: "run-" + n,
    }
    if (review) assert.equal(state.snapshot, snapshot(), "unverified snapshot")
    else if (!preparing && !(queued && n === 1)) edits.push(ids.taskId)
    history.push({ ids, review, status: "working" })
    return {} // The host can require an immediate end of turn.
  }
  function finish(task, fields = {}) {
    assert.equal(task.status, "working")
    task.status = "completed"
    task.result = { snapshot: snapshot(), result: task.review ? "approved" : "ready", ...fields }
  }
  function reconcile(state, taskId) {
    const current = history.find(t => t.ids.dispatch === state.dispatch)
    if (taskId) wakes.push(taskId)
    else recoveries.push(state.dispatch)
    if (!current || (taskId && taskId !== current.ids.taskId)) return
    if (current.status === "working") return
    if (state.pending) assert.equal(state.pending.taskId, current.ids.taskId)
    const result = current.status === "interrupted" ? { result: "incomplete", snapshot: "" } : current.result
    return {
      ...current.ids, control: "continue", limit: state.limit, open: [], disputed: [], progress: [], resolved: [],
      decision: (taskId ? "wake " : "recovery ") + current.ids.taskId, ...result,
    }
  }
  const counts = Effect.fn(function* (engine, runId) {
    const { steps } = yield* engine.get(runId)
    const accepted = steps.filter(s => s.name.startsWith("settle-") && s.status === "completed")
    assert.deepEqual(accepted.map(s => s.result.taskId), history.slice(0, accepted.length).map(t => t.ids.taskId))
    return {
      dispatches: history.length, edits: [...edits], wakes: [...wakes], recoveries: recoveries.length,
      receipts: accepted.length, reviewers: history.filter(t => t.review).length,
      charged: (yield* checkpoint(engine)).used,
    }
  })
  const start = engine => engine.start(workflow, { ...input, limit: 2 }, { idempotencyKey: "task" })
  const accept = Effect.fn(function* (engine, task, starting = false) {
    const { run, gate } = yield* checkpoint(engine)
    const ids = starting ? { ...task.ids, childRunId: null } : task.ids
    const send = signal(engine, run, gate, ids)
    assert.equal(yield* send, "delivered")
    assert.equal(yield* send, "already_delivered")
    assert.equal((yield* boundary(engine, run, gate)).detail, gate.replace("assign-", "settle-"))
    const state = yield* checkpoint(engine)
    assert.deepEqual(state.pending, ids)
    assert.equal(state.used, history.filter(t => t.review).length)
    return state
  })
  const quiet = Effect.fn(function* (world, runId, task) {
    // Reopen the suspended run under a virtual clock, including T3's sweeps.
    const restarted = world.server(Effect.fn(function* (engine) {
      assert.equal((yield* start(engine)).runId, runId)
      const before = yield* checkpoint(engine)
      const observed = yield* counts(engine, runId)
      const turns = world.turns.length
      assert.equal(before.pending.taskId, task.ids.taskId)
      assert.equal(task.status, "working")
      for (let interval = 0; interval < 4; interval++) {
        yield* TestClock.adjust("3 minutes")
        const { run, steps } = yield* engine.get(runId)
        assert.equal(run.status, "waiting")
        assert.equal(run.detail, before.gate)
        assert.deepEqual(steps.filter(s => s.status === "running").map(s => s.kind), ["wait"])
        assert.deepEqual(yield* checkpoint(engine), before)
        assert.deepEqual(yield* counts(engine, runId), observed)
        assert.equal(world.turns.length, turns)
      }
    }))
    yield* TestClock.setTime(Date.now()).pipe(Effect.andThen(restarted),
      Effect.provide(TestClock.layer()), Effect.timeout("15 seconds"))
  })
  return { name, agent, check: world => Effect.gen(function* () {
    yield* exercise(world, { history, edits, start, accept, quiet, finish, reconcile, counts })
    return []
  }) }
}

const handoff = delegateCase("quiet assignments, restart and racing wakes", function* (
  world, { history, start, accept, quiet, finish, reconcile, counts },
) {
  const runId = yield* world.server(Effect.fn(function* (engine) {
    const { runId } = yield* start(engine)
    assert.equal((yield* boundary(engine, runId)).detail, "assign-implement-1")
    yield* accept(engine, history[0], true) // Run first becomes known at settlement.
    const other = yield* engine.start(workflow, input, { version: 2, idempotencyKey: "wrong-key" })
    assert.equal((yield* boundary(engine, other.runId)).status, "stopped")
    return runId
  }))
  const [first] = history
  yield* quiet(world, runId, first)
  yield* world.server(Effect.fn(function* (engine) {
    finish(first)
    const state = yield* checkpoint(engine)
    const wake = reconcile(state, first.ids.taskId)
    const recovery = reconcile(state)
    assert.notEqual(wake.decision, recovery.decision)
    const sends = [wake, recovery].map(r => signal(engine, runId, state.gate, r))
    assert.deepEqual((yield* Effect.all(sends, { concurrency: 2 })).sort(),
      ["already_delivered", "delivered"])
    assert.equal((yield* boundary(engine, runId, state.gate)).detail, "assign-review-2")
    assert.equal(yield* sends[0], "already_delivered")
    yield* accept(engine, history[1])
  }))
  const review = history[1]
  yield* quiet(world, runId, review)
  yield* world.server(Effect.fn(function* (engine) {
    finish(review, changes)
    const state = yield* checkpoint(engine)
    yield* signal(engine, runId, state.gate, reconcile(state, review.ids.taskId))
    assert.equal((yield* boundary(engine, runId, state.gate)).detail, "assign-implement-3")
    assert.equal(history[2].status, "working")
    // Crash after the follow-up edited the workspace, before acknowledgment.
  }))
  const correction = history[2]
  yield* world.server(Effect.fn(function* (engine) {
    assert.equal((yield* start(engine)).runId, runId)
    const before = yield* checkpoint(engine)
    assert.equal(reconcile(before, first.ids.taskId), undefined) // Late task-only wake.
    assert.equal(before.dispatch, correction.ids.dispatch)
    // Inject miscorrelated evidence even though the simulated owner ignored it.
    // Re-use the legitimate signal ID to prove that a refusal cannot spend it.
    const stale = { ...first.ids, dispatch: before.dispatch }
    const id = signalId(runId, before.gate, correction.ids)
    for (const wrong of [stale, { ...stale, childRunId: null }, { ...correction.ids, childRunId: first.ids.childRunId }]) {
      const rejected = yield* Effect.result(signal(engine, runId, before.gate, wrong, id))
      assert.equal(rejected._tag, "Failure", "rebound a settled writer under the current key")
    }
    assert.deepEqual(yield* checkpoint(engine), before)
    const old = { ...stale, ...first.result, limit: 2, decision: "old", control: "continue",
      open: [], disputed: [], progress: [], resolved: [] }
    assert.equal(yield* signal(engine, runId, "settle-implement-3", old), "buffered")
    const pending = yield* accept(engine, history.find(t => t.ids.dispatch === before.dispatch))
    const current = { ...old, ...correction.ids }
    for (const field of ["dispatch", "taskId", "childRunId", "child"]) {
      const wrong = { ...current, [field]: field === "child" ? review.ids.child : first.ids[field] }
      assert.equal((yield* Effect.result(signal(engine, runId, pending.gate, wrong)))._tag, "Failure", field)
    }
  }))
  yield* quiet(world, runId, correction)
  finish(correction) // Notification lost. Only explicit recovery sees the saved result.
  yield* world.server(Effect.fn(function* (engine) {
    const pending = yield* checkpoint(engine)
    const recovered = reconcile(pending)
    assert.equal(recovered.snapshot, correction.result.snapshot)
    yield* signal(engine, runId, pending.gate, recovered)
    assert.equal((yield* boundary(engine, runId, pending.gate)).detail, "assign-review-4")
    const final = history[3]
    const state = yield* checkpoint(engine)
    assert.equal(reconcile(state, correction.ids.taskId), undefined)
    finish(final, fixed)
    // Both results arrive before the gate opens. The first, stale payload
    // must not suppress the valid one in T3's buffer, keyed by signal ID.
    const wait = "settle-review-4"
    const receipt = reconcile(state, final.ids.taskId)
    const stale = { ...receipt, ...review.ids, dispatch: final.ids.dispatch }
    assert.equal(yield* signal(engine, runId, wait, stale), "buffered")
    assert.equal(yield* signal(engine, runId, wait, receipt), "buffered")
    yield* signal(engine, runId, state.gate, final.ids)
    const end = yield* world.reaches(engine, runId, "completed", "stopped", "paused")
    assert.equal(end.value?.status, "completed")
    assert.equal(yield* signal(engine, runId, wait, receipt), "already_delivered")
    assert.deepEqual(yield* counts(engine, runId), {
      dispatches: 4, edits: ["task-1", "task-3"], wakes: ["task-1", "task-2", "task-1", "task-3", "task-4"],
      recoveries: 2, receipts: 4, reviewers: 2, charged: 2,
    })
    assert.equal(world.turns.length, 5)
    assert.deepEqual((yield* checkpoint(engine)).reviewers, ["reader-2", "reader-4"])
  }))
})

const interruption = delegateCase("stale buffered assignment and interrupted worker", function* (
  world, { history, start, accept, quiet, finish, reconcile, counts },
) {
  const runId = yield* world.server(Effect.fn(function* (engine) {
    const { runId } = yield* start(engine)
    assert.equal((yield* boundary(engine, runId)).detail, "assign-implement-1")
    yield* accept(engine, history[0])
    return runId
  }))
  const [ready] = history
  yield* quiet(world, runId, ready)
  yield* world.server(Effect.fn(function* (engine) {
    finish(ready)
    const state = yield* checkpoint(engine)
    const receipt = reconcile(state, ready.ids.taskId)
    // Stale mail already waiting at the next gate must not claim it.
    const stale = { ...ready.ids, dispatch: runId + "/implement-2" }
    assert.equal(yield* signal(engine, runId, "assign-implement-2", stale), "buffered")
    assert.equal(yield* signal(engine, runId, state.gate, receipt), "delivered")
    assert.equal((yield* boundary(engine, runId, state.gate)).detail, "assign-implement-2")
    const writer = history[1]
    assert.equal(writer.ids.child, ready.ids.child)
    const before = yield* checkpoint(engine)
    const now = { ...writer.ids, childRunId: null }
    // A prior run must also be refused if the new run ID is learned only on completion.
    const invalid = { ...receipt, ...writer.ids, childRunId: ready.ids.childRunId }
    const wait = "settle-implement-2"
    assert.equal(yield* signal(engine, runId, wait, invalid), "buffered")
    yield* signal(engine, runId, before.gate, now)
    assert.equal((yield* boundary(engine, runId, before.gate)).detail, wait)
    for (const childRunId of [ready.ids.childRunId, null]) {
      const bad = yield* Effect.result(signal(engine, runId, wait, { ...invalid, childRunId }))
      assert.equal(bad._tag, "Failure")
    }
    writer.status = "interrupted" // Partial edit, no final report and no wake.
  }))
  yield* world.server(Effect.fn(function* (engine) {
    const state = yield* checkpoint(engine)
    const recovered = reconcile(state)
    assert.equal(recovered.result, "incomplete")
    yield* signal(engine, runId, state.gate, recovered)
    assert.equal((yield* boundary(engine, runId, state.gate)).detail, "resume-3")
    assert.equal((yield* checkpoint(engine)).hold, "blocked")
    assert.equal((yield* start(engine)).runId, runId)
    assert.deepEqual(yield* counts(engine, runId), {
      dispatches: 2, edits: ["task-2"], wakes: ["task-1"], recoveries: 1,
      receipts: 2, reviewers: 0, charged: 0,
    })
    assert.equal(world.turns.length, 2)
  }))
}, { readiness: true })

const delayedStart = delegateCase("queued full assignment, lost acknowledgment and delayed start verification", function* (
  world, { history, edits, start, accept, quiet, finish, reconcile, counts },
) {
  const id = yield* world.server(Effect.fn(function* (engine) {
    const { runId } = yield* start(engine)
    assert.equal((yield* boundary(engine, runId)).detail, "assign-implement-1")
    assert.equal(history[0].ids.dispatch, runId + "/implement-1")
    // The delegate required an immediate yield. No assignment signal yet.
    return runId
  }))
  const [writer] = history
  yield* world.server(Effect.fn(function* (engine) {
    assert.equal((yield* start(engine)).runId, id)
    const state = yield* checkpoint(engine)
    assert.equal(state.gate, "assign-implement-1")
    assert.equal(reconcile(state), undefined) // Still queued, no result.
    yield* accept(engine, writer, true)
    assert.deepEqual(edits, [])
  }))
  yield* quiet(world, id, writer)
  edits.push(writer.ids.taskId)
  finish(writer)
  yield* world.server(Effect.fn(function* (engine) {
    const state = yield* checkpoint(engine)
    assert.equal(state.pending.childRunId, null)
    assert.equal(reconcile(state, writer.ids.taskId).snapshot, "task-1")
    // The owner retains this result across an unresolved Linear write.
  }))
  yield* world.server(Effect.fn(function* (engine) {
    assert.equal((yield* start(engine)).runId, id)
    const state = yield* checkpoint(engine)
    assert.equal(state.gate, "settle-implement-1")
    const recovered = reconcile(state)
    assert.equal(recovered.childRunId, writer.ids.childRunId)
    yield* signal(engine, id, state.gate, recovered)
    assert.equal((yield* boundary(engine, id, state.gate)).detail, "assign-review-2")
    assert.deepEqual(yield* counts(engine, id), {
      dispatches: 2, edits: ["task-1"], wakes: ["task-1"], recoveries: 2,
      receipts: 1, reviewers: 1, charged: 0,
    })
    assert.equal((yield* checkpoint(engine)).implementer, writer.ids.child)
    assert.equal(world.turns.length, 2)
  }))
}, { queued: true })

function rejectedStart(result, control, expectedHold = "blocked", legacy = false) {
  const start = engine => engine.start(workflow, { ...input, used: 1, limit: 3 }, { idempotencyKey: "task" })
  return {
    name: `${legacy ? "legacy readiness" : "implementation"} not dispatched, ${result} and ${control}`,
    agent(turn) {
      const { state } = inspectPrompt(turn)
      assert.equal(state.phase, state.implementer ? "review" : "implement")
      assert.equal(turn.outputSchema, undefined)
      return {}
    },
    check: Effect.fn(function* (world) {
      const receipt = { result, control, decision: "no dispatch", snapshot: "", limit: 3,
        open: [], disputed: [], progress: [], resolved: [] }
      const id = yield* world.server(Effect.fn(function* (engine) {
        const { runId } = yield* start(engine)
        const gate = (yield* boundary(engine, runId)).detail
        assert.equal(gate, "assign-implement-1")
        const dispatch = runId + "/implement-1" + (legacy ? "/readiness" : "")
        const ids = { dispatch, taskId: "", child: "", childRunId: "" }
        assert.equal(yield* signal(engine, runId, gate, ids), "delivered")
        const wait = (yield* boundary(engine, runId, gate)).detail
        assert.equal(wait, "settle-implement-1")
        assert.deepEqual((yield* checkpoint(engine)).pending, ids)
        // A false success must leave the same signal ID available for the real outcome.
        const invalid = yield* Effect.result(signal(engine, runId, wait, { ...ids, ...receipt, result: "ready" }))
        assert.equal(invalid._tag, "Failure")
        assert.equal(yield* signal(engine, runId, wait, { ...ids, ...receipt }), "delivered")
        assert.equal((yield* boundary(engine, runId, wait)).detail, "resume-2")
        return runId
      }))
      yield* world.server(Effect.fn(function* (engine) {
        assert.equal((yield* start(engine)).runId, id)
        const held = yield* checkpoint(engine)
        assert.equal(held.run, id)
        assert.equal(held.phase, "implement")
        assert.equal(held.control, control)
        assert.equal(held.hold, expectedHold)
        const release = { decision: "prerequisites restored", limit: 3 }
        let gate = held.dispatch
        if (control !== "continue") {
          yield* signal(engine, id, gate, release)
          gate = (yield* boundary(engine, id, gate)).detail
          assert.equal(gate, "resume-3")
          assert.deepEqual(yield* checkpoint(engine), { ...held, dispatch: gate })
          release.resume = true
        }
        assert.equal(world.turns.length, 1)
        yield* signal(engine, id, gate, release)
        const next = yield* boundary(engine, id, gate)
        assert.equal(next.detail, control === "continue" ? "assign-implement-3" : "assign-implement-4")
        const state = yield* checkpoint(engine)
        assert.deepEqual([state.run, state.implementer, state.lastTask, state.used, state.limit], [id, "", "", 1, 3])
        assert.equal(world.turns.length, 2)
        const ids = { dispatch: state.dispatch, taskId: "task-1", child: "writer", childRunId: "run-1" }
        yield* signal(engine, id, next.detail, ids)
        const wait = (yield* boundary(engine, id, next.detail)).detail
        yield* signal(engine, id, wait, { ...ids, ...receipt, result: "ready", control: "continue",
          snapshot: "diff", decision: "verified" })
        assert.match((yield* boundary(engine, id, wait)).detail, /^assign-review-/)
        const ready = yield* checkpoint(engine)
        assert.deepEqual([ready.implementer, ready.lastTask, ready.used], ["writer", "task-1", 1])
        assert.equal(world.turns.length, 3)
      }))
      return []
    }),
  }
}

const scenarios = [
  handoff, interruption, delayedStart,
  rejectedStart("blocked", "continue"), rejectedStart("blocked", "pause"),
  rejectedStart("incomplete", "continue"), rejectedStart("incomplete", "stop", ""),
  rejectedStart("blocked", "continue", "blocked", true),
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
  scenario("interrupted worker without result", [{ result: "incomplete" }],
    { turns: "I", used: 0, phase: "implement", hold: "blocked" }),
  scenario("cancelled before the provider started", [{ control: "stop", result: "incomplete", childRunId: null }],
    { turns: "I", used: 0, phase: "implement", control: "stop" }),
  scenario("stop an active reviewer", [{}, { control: "stop", result: "incomplete" }],
    { turns: "IR", used: 1, phase: "review", control: "stop" }, { limit: 2 }),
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
  scenario("draft handoff preserves acceptance gaps at the cap", [{}, {
    result: "blocked", decision: "draft filed", open: ["windows", "personal-inspection"],
  }], { turns: "IR", used: 1, limit: 1, phase: "review", hold: "blocked", open: ["windows", "personal-inspection"] }),
  scenario("interrupted review", [{}, {}], { turns: "IR", used: 1 }, { interrupt: "review-2" }),
  scenario("interrupted attempt exhausts budget", [{}, { result: "incomplete", control: "pause" }],
    { turns: "IR", used: 1, phase: "review", hold: "limit", control: "pause" }),
  scenario("interrupted re-review", [{}, changes, {}, fixed],
    { turns: "IRIR", used: 2, pending: ["F1"] }, { limit: 2, interrupt: "review-4" }),
  scenario("v2 replay", [{}, {}], { turns: "IR", used: 1 }, { startVersion: 2, interrupt: "review-2" }),
  scenario("v2 late child result", [{}, {}], { turns: "IR", used: 1 }, { startVersion: 2, late: "review-2" }),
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
  scenario("v2 wrong request", [{ dispatch: "other" }], { turns: "I", ...stopped }, { startVersion: 2 }),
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
