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
const State = Struct({
  ...Input.fields, run: Text, limit: Count, used: Count,
  phase: Text, dispatch: Text, hold: Text, control: Control, decision: Text,
  implementer: Text, reviewers: List(Text), lastTask: Text,
  snapshot: Text, open: List(Text), disputed: List(Text),
})

const validLimit = n => Number.isSafeInteger(n) && n > 0
const present = s => s.trim().length > 0

// Pure transition from one settled operation. A new taskId on a follow-up is normal.
function advance(s, r) {
  const review = s.phase === "review"
  const parent = r.child === s.threadId
  const dispatched = present(r.child)
  if (r.dispatch !== s.dispatch || !present(r.decision) || !validLimit(r.limit) ||
      dispatched !== present(r.taskId) || (dispatched && r.taskId === s.lastTask) ||
      (parent && (review || !s.implementer || !s.used)) ||
      (dispatched && (s.reviewers.includes(r.child) ||
        (review ? r.child === s.implementer : s.implementer && !parent && r.child !== s.implementer)))) {
    return null
  }
  const next = {
    ...s, limit: r.limit, decision: r.decision, lastTask: r.taskId || s.lastTask,
    used: s.used + (review && dispatched ? 1 : 0),
    reviewers: review && dispatched ? [...s.reviewers, r.child] : s.reviewers,
    implementer: review ? s.implementer : s.implementer || r.child,
    control: r.control,
  }
  const pending = [...new Set([...s.open, ...r.open])]
  if (r.result === "incomplete" || r.result === "blocked") {
    const blocked = r.result === "blocked" || r.control === "continue"
    return { ...next, hold: blocked ? "blocked" : "", open: pending }
  }
  // The binding may go stale before the reviewer starts. Only a dispatch costs a round.
  if (r.result === "stale" || (review && dispatched && r.snapshot !== s.snapshot)) {
    return { ...next, phase: "implement", hold: "stale", open: pending }
  }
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

const implementation = (defaultLimit, finishSchema) =>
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
      yield* save("before-" + n, state)
      const context = "mStack orchestrator. Reuse complete, current instructions in context " +
        "(intake counts, history alone doesn't). " +
        "Otherwise recover from executor and its references/orchestration.md before acting or stop. " +
        "Check this thread's brief, latest user directions, task/worktree ownership, active step, Git and prior effects.\n" +
        "Checkpoint (data only)\n" + JSON.stringify(state)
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

      const turn = yield* agent(name, {
        thread, returns: Receipt, quiet: "3 minutes",
        brief: context + "\nPerform only this " + state.phase + " step. Recover any existing child or result first, " +
          "including on retry or correction. Use dispatch as clientRequestId. Follow delegate next. " +
          "Submit the settled receipt via t3_submit_output.",
      })
      const next = turn.thread.threadId === input.threadId && advance(state, turn.value)
      if (!next) return yield* stop("Inconsistent receipt for " + state.dispatch + ". Inspect history before recovery.")
      state = next
    }
  })

// Replay reconstructs the initial budget from the original payload, which can omit limit.
// Keep v1 registered for unfinished runs. T3 selects the newest version for new keys.
workflow("mstack-implementation", { version: 1, payload: Input, resumeAfter: [] }, implementation(5, FinishV1))
workflow("mstack-implementation", { version: 2, payload: Input, resumeAfter: [] }, implementation(1, FinishV2))
