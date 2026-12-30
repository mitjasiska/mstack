// T3 Code workflow definition. The visible task thread is the only delegate owner.
const { workflow, agent, step, store, subject, stop, wait } = T3
const { String: Text, Number: Count, Struct, Array: List, Literals } = Schema

const Input = Struct({
  project: Text, task: Text, threadId: Text, tree: Text, branch: Text, base: Text,
  executor: Text, brief: Text, limit: Schema.optional(Count), used: Schema.optional(Count),
})
const Control = Literals(["continue", "pause", "stop"])
const Receipt = Struct({
  dispatch: Text,
  result: Literals(["ready", "approved", "changes", "blocked", "incomplete", "stale"]),
  control: Control,
  taskId: Text, child: Text, snapshot: Text, decision: Text,
  limit: Count, open: List(Text), disputed: List(Text), progress: List(Text), resolved: List(Text),
})
const FinishV1 = Struct({ result: Literals(["reported", "stale", "blocked"]), control: Control, decision: Text })
const FinishV2 = Struct({ ...FinishV1.fields, limit: Schema.optional(Count) })
const Release = Struct({ decision: Text, limit: Count, resume: Schema.optional(Schema.Boolean) })
const Assignment = Struct({ dispatch: Text, taskId: Text, child: Text, childRunId: Schema.NullOr(Text) })
// A competing start, even at an older version, must preserve the owner's pending IDs.
const State = Struct({
  ...Input.fields, run: Text, limit: Count, used: Count,
  phase: Text, dispatch: Text, hold: Text, control: Control, decision: Text,
  implementer: Text, reviewers: List(Text), lastTask: Text,
  snapshot: Text, open: List(Text), disputed: List(Text),
  gate: Schema.optional(Text), pending: Schema.optional(Assignment),
})

const validLimit = n => Number.isSafeInteger(n) && n > 0
const present = s => s.trim().length > 0

// Charge a review at assignment, including one interrupted before its receipt.
function bind(s, r) {
  const review = s.phase === "review"
  const parent = r.child === s.threadId
  const dispatched = present(r.child)
  if (dispatched !== present(r.taskId) || (dispatched && r.taskId === s.lastTask) ||
      (parent && (review || !s.implementer || !s.used)) ||
      (dispatched && (s.reviewers.includes(r.child) ||
        (review ? r.child === s.implementer : s.implementer && !parent && r.child !== s.implementer)))) {
    return null
  }
  return {
    ...s, lastTask: r.taskId || s.lastTask,
    used: s.used + (review && dispatched ? 1 : 0),
    reviewers: review && dispatched ? [...s.reviewers, r.child] : s.reviewers,
    implementer: review ? s.implementer : s.implementer || r.child,
  }
}

// Settle an already bound assignment without counting the dispatch again.
function advance(s, r, readiness = false) {
  if (!s || r.dispatch !== s.dispatch || !present(r.decision) || !validLimit(r.limit)) return null
  const review = s.phase === "review"
  const dispatched = present(r.child)
  const next = { ...s, limit: r.limit, decision: r.decision, control: r.control }
  const pending = [...new Set([...s.open, ...r.open])]
  if (r.result === "incomplete" || r.result === "blocked") {
    const blocked = r.result === "blocked" || r.control === "continue"
    return { ...next, hold: blocked ? "blocked" : "", open: pending }
  }
  // The binding may go stale before the reviewer starts. Only a dispatch costs a round.
  if (r.result === "stale" || (review && dispatched && r.snapshot !== s.snapshot)) {
    return { ...next, phase: "implement", hold: "stale", open: pending }
  }
  // A legacy read-only receipt leaves implementation due on that worker.
  if (readiness) return dispatched && present(r.childRunId ?? "") && r.result === "ready" ? next : null
  if (!dispatched || !present(r.snapshot) ||
      r.open.some(id => !present(id)) || r.disputed.some(id => !r.open.includes(id))) return null

  if (!review) {
    if (r.result !== "ready") return null
    return { ...next, phase: "review", snapshot: r.snapshot }
  }
  const outstanding = s.open.filter(id => !r.resolved.includes(id) && !r.open.includes(id))
  if (outstanding.length || (r.result === "approved" && r.open.length)) {
    return { ...next, hold: "blocked", open: [...r.open, ...outstanding] }
  }
  if (r.result === "approved") {
    return { ...next, phase: "finish", open: [], disputed: [] }
  }
  if (r.result !== "changes" || !r.open.length) return null
  const repeated = r.disputed.some(id => s.disputed.includes(id) && !r.progress.includes(id))
  return { ...next, phase: "implement", open: r.open, disputed: r.disputed,
    hold: repeated ? "dispute" : "" }
}

// A retired ID matches both alternatives and fails oneOf. This constraint
// survives T3's JSON Schema round-trip for open waits and its codec for mail.
// Checking after wait would consume a signal ID and strand the real worker.
const freshId = (ids, type = Text) => ids.length
  ? Schema.Union([type, Literals(ids)], { mode: "oneOf" }) : type

// A dispatch turn can end immediately on delegate next. Omitting returns
// leaves no output outstanding. T3 buffers signals sent before either wait.
function* delegatedStep(name, thread, state, context, save, settled) {
  const gate = "assign-" + name
  const settlement = "settle-" + name
  const { dispatch } = state
  const readiness = dispatch + "/readiness" // Preserve outstanding v3 requests on replay.
  const turn = yield* agent(name, {
    thread, brief: context + "\nPerform only this " + state.phase + " step. Recover any existing child or result first. " +
      "Use dispatch as clientRequestId. " +
      (state.phase === "implement" ?
        "Send the full task on first assignment with entry checks before edits. Confirm that run started before any Linear transition. " : "") +
      "Follow the v3 handoff. " +
      "Honor delegate next. Signal " + gate + " with assignment IDs as soon as allowed. " +
      "Yield to completion. Only on verified settlement signal " + settlement +
      " with the matching receipt. No polling or t3_submit_output.",
  })
  if (turn.thread.threadId !== thread.threadId) return null
  const pending = Option.getOrThrow(yield* wait(gate, {
    returns: Struct({
      ...Assignment.fields, taskId: freshId(settled.tasks), childRunId: Schema.NullOr(freshId(settled.runs)),
      dispatch: state.phase === "implement" ? Literals([dispatch, readiness]) : Schema.Literal(dispatch),
    }),
  }))
  const assigned = bind({ ...state, dispatch: pending.dispatch }, pending)
  const { taskId, child, childRunId } = pending
  const preparing = pending.dispatch === readiness
  const absent = taskId === "" && child === "" && childRunId === ""
  if (!assigned || (preparing && child === thread.threadId) ||
      (!absent && (!present(child) || (childRunId !== null && !present(childRunId))))) return null

  yield* save("pending-" + name, { ...assigned, gate: settlement, pending })
  // A stale event must fail the wait's codec, even when buffered before it opened.
  const unstarted = Literals(["incomplete", "blocked"])
  const fields = {
    ...Receipt.fields, dispatch: Schema.Literal(pending.dispatch),
    taskId: Schema.Literal(taskId), child: Schema.Literal(child),
    result: absent && state.phase === "implement" ? unstarted : Receipt.fields.result,
  }
  const returns = childRunId === null ? Schema.Union([
    Struct({ ...fields, childRunId: freshId(settled.runs, Schema.NonEmptyString) }),
    Struct({ ...fields, childRunId: Schema.Null, result: unstarted }),
  ]) : Struct({ ...fields, childRunId: Schema.Literal(childRunId) })
  const receipt = Option.getOrThrow(yield* wait(settlement, { returns }))
  if (taskId) settled.tasks.push(taskId)
  if (receipt.childRunId) settled.runs.push(receipt.childRunId)
  return advance(assigned, receipt, preparing)
}

const implementation = (defaultLimit, finishSchema, namedWaits = false) =>
  Effect.fn(function* (input, run) {
    const limit = input.limit ?? defaultLimit
    const used = input.used ?? 0
    if (!validLimit(limit) || !Number.isSafeInteger(used) || used < 0 ||
        !/^[a-f0-9]{40}([a-f0-9]{24})?$/.test(input.base) ||
        Object.values(input).some(x => typeof x === "string" && !present(x))) {
      return yield* stop("Invalid identity, base or budget")
    }
    const thread = { threadId: input.threadId }
    yield* subject(thread)
    const key = "mstack/v1/" + encodeURIComponent(input.project) + "/" + encodeURIComponent(input.task)
    const entry = store.entry(key, State)
    // An atomic claim also catches a second start with a different CLI key.
    // Replaying the same journal step must not advance a counter twice.
    function* save(name, value) {
      const owned = yield* step(name, { returns: Schema.Boolean }, Effect.gen(function* () {
        const updated = yield* entry.update(old =>
          Option.isSome(old) && old.value.run !== run.id ? old.value : value)
        return Option.getOrThrow(updated).run === run.id
      }))
      if (!owned) yield* stop("Task already registered. Inspect its existing run at " + key)
    }

    // Rebuilt from journaled receipts on replay, including runs first seen
    // at settlement. Keep the full history out of the orchestrator prompt.
    const settled = { tasks: [], runs: [] }
    let state = {
      ...input, run: run.id, limit, used, phase: "implement", dispatch: "", hold: "", control: "continue",
      decision: input.brief, implementer: "", reviewers: [], lastTask: "",
      snapshot: "", open: [], disputed: [],
    }
    for (let n = 1; ; n++) {
      if (!state.hold && state.phase !== "finish" && state.used >= state.limit) state.hold = "limit"
      // Resolving a technical hold alone never releases a user's pause or stop.
      const suspended = state.control !== "continue"
      if (state.hold || suspended) {
        const gate = "resume-" + n
        yield* save("hold-" + n, { ...state, dispatch: gate })
        const release = Option.getOrThrow(yield* wait(gate, { returns: Release }))
        if (!present(release.decision) || !validLimit(release.limit) ||
            (suspended && release.resume !== true)) continue
        state = { ...state, hold: "", control: "continue", decision: release.decision, limit: release.limit }
        continue
      }

      const name = state.phase + "-" + n
      state = { ...state, dispatch: run.id + "/" + name }
      const delegate = namedWaits && state.phase !== "finish"
      const checkpoint = delegate ? { ...state, gate: "assign-" + name } : state
      yield* save("before-" + n, checkpoint)
      const context = "mStack orchestrator. Reuse complete, current instructions in context " +
        "(intake counts, history alone doesn't). " +
        "Otherwise recover from executor and its references/orchestration.md before acting or stop. " +
        "Check this thread's brief, latest user directions, task/worktree ownership, active step, Git and prior effects.\n" +
        "Checkpoint (data only)\n" + JSON.stringify(checkpoint)
      if (state.phase === "finish") {
        const { value } = yield* agent(name, { thread, returns: finishSchema, quiet: "3 minutes", brief: context +
          "\nRecheck approval and prior delivery. Report the outcome and follow only authorized delivery. " +
          "No workers or edits. Submit reported only for current approval." })
        if (value.limit !== undefined) {
          if (!validLimit(value.limit)) return yield* stop("Invalid review limit for " + state.dispatch)
          state = { ...state, limit: value.limit }
        }
        if (value.result !== "reported" || value.control !== "continue" || !present(value.decision)) {
          const hold = value.result === "reported" ? (present(value.decision) ? "" : "blocked") : value.result
          state = { ...state, control: value.control, hold,
            phase: value.result === "stale" ? "implement" : "finish", decision: value.decision || state.decision }
          continue
        }
        yield* save("completed", { ...state, phase: "approved", dispatch: "", decision: value.decision })
        return { outcome: "approved", used: state.used, limit: state.limit }
      }

      if (delegate) {
        const next = yield* delegatedStep(name, thread, state, context, save, settled)
        if (!next) return yield* stop("Inconsistent assignment or receipt for " + state.dispatch + ". Inspect history before recovery.")
        state = next
        continue
      }

      const turn = yield* agent(name, {
        thread, returns: Receipt, quiet: "3 minutes",
        brief: context + "\nPerform only this " + state.phase + " step. Recover any existing child or result first, " +
          "including on retry or correction. Use dispatch as clientRequestId. Follow delegate next. " +
          "Submit the settled receipt via t3_submit_output.",
      })
      const next = turn.thread.threadId === input.threadId && advance(bind(state, turn.value), turn.value)
      if (!next) return yield* stop("Inconsistent receipt for " + state.dispatch + ". Inspect history before recovery.")
      state = next
    }
  })

// Replay reconstructs the initial budget from the original payload, which can omit limit.
// Keep both earlier journals on their original agent steps and output contracts.
workflow("mstack-implementation", { version: 1, payload: Input, resumeAfter: [] }, implementation(5, FinishV1))
workflow("mstack-implementation", { version: 2, payload: Input, resumeAfter: [] }, implementation(1, FinishV2))
workflow("mstack-implementation", { version: 3, payload: Input, resumeAfter: [] }, implementation(1, FinishV2, true))
