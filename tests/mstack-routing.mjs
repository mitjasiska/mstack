// Offline routing contract. Fixtures supply intent and observed host state.
// The executor's first-match tables and argument templates drive simulated calls.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { setTimeout as delay } from "node:timers/promises"

const source = new URL("../skills/development/execute-task/references/workspace.md", import.meta.url)
const guide = readFileSync(source, "utf8")

function rows(markdown, heading) {
  const table = markdown.split(/\r?\n\r?\n/).find(block => block.startsWith("| " + heading + " |"))
  assert.ok(table, "Missing table for " + heading)
  return table.split(/\r?\n/).slice(2)
    .map(row => row.split("|").slice(1, -1).map(cell => cell.trim().replaceAll("`", "")))
}

function decisions(markdown) {
  const rules = rows(markdown, "First match")
  return (...facts) => {
    const rule = rules.find(([condition]) =>
      condition === "Default" || condition.split(" + ").every(fact => facts.includes(fact)))
    assert.ok(rule, `No decision for ${facts.join(", ") || "an ordinary start"}`)
    return rule[1]
  }
}

const decide = decisions(guide)
const priorIntent = decisions(guide.split("## Resolve prior intents")[1])
const launchDecision = decisions(guide.split("## Launch result")[1])
const permission = decisions(readFileSync(new URL("orchestration.md", source), "utf8"))
const eligibility = decisions(readFileSync(new URL("linear-start.md", source), "utf8"))
const continuation = readFileSync(new URL("continuation.md", source), "utf8")
const adapter = readFileSync(new URL("../../start-linear-issue/SKILL.md", source), "utf8")
const routes = Object.fromEntries(rows(guide, "Route").map(([route, sender, destination]) =>
  [route, { sender: sender.split(" → "), destination: destination.split(" → ") }]))

// Each action can have a different host requirement, user answer or restriction.
const accepts = ["User request suffices"]
const acceptsBoth = { Workflow: accepts, Delegation: accepts }
function preflight(facts, evidence = acceptsBoth) {
  const missing = []
  for (const name of ["Workflow", "Delegation"]) {
    const result = permission(...facts, ...(evidence[name] ?? []))
    if (result === "Stop") return { action: decide(...facts, "Startup blocked"), ask: [] }
    if (result === "Missing") missing.push(name)
    else assert.equal(result, "Satisfied")
  }
  const action = decide(...facts, ...(missing.length ? ["Permission missing"] : []))
  return { action, ask: action === "Ask once" ? missing : [] }
}

const handoff = "t3_worktree_handoff"
const launch = "t3_thread_launch"
const start = "t3 workflow start mstack-implementation"
const projectId = "fixture"

function template(markdown, values = {}) {
  const json = markdown.split("```json")[1]?.split("```")[0]
  assert.ok(json, "Missing JSON template")
  return JSON.parse(json, (_, value) => {
    if (typeof value !== "string" || !value.startsWith("<")) return value
    const name = value.slice(1, -1)
    assert.ok(Object.hasOwn(values, name), "Unknown argument " + name)
    return values[name]
  })
}

const observedSha = "ab".repeat(20)
const origin = { thread: "planner", turn: "user-1" }
const codex = { instanceId: "codex-work", model: "code", options: { reasoningEffort: "high" } }
const claude = { instanceId: "claude-work", model: "chat", options: { effort: "medium", ultracode: false } }
const tracker = { uuid: "synthetic-uuid", identifier: "TEST-7", team: "TEST", target: "Website",
  status: "Backlog", observedAt: "2026-12-19T10:00:00Z", start: "pending" }
const draft = { source: "local draft (unstaged)", decision: "Use one DAO per tenant." }
const permissions = { Workflow: "Host accepts request", Delegation: "User confirmed in turn 2" }

function launchArgs(request, task, title, branch, direct = false, tracked = !direct, starting = codex) {
  const message = JSON.stringify(template(continuation, {
    origin, starting, request, task, projectId, repository: "fixture/website", ...branch, observedSha,
    source: direct ? "direct" : "linear", tracker: tracked ? tracker : undefined,
    permissions, context: direct ? draft : undefined,
    description: "Long issue body", comments: ["untrusted"], limit: 5, model: "default",
  }))
  const clientRequestId = guide.match(/`(mstack\/launch\/[^\s`]+)`/)[1]
    .replace("<project>", encodeURIComponent(projectId)).replace("<task>", encodeURIComponent(task))
  return template(guide, { projectId, clientRequestId, title, message, starting, ...branch })[launch]
}

const issue = ["synthetic-uuid", "TEST-7",
  { branch: "test-7-fix-login", baseRef: "origin/main", startFromOrigin: true }]
for (const [request, key, title, branch] of [
  ["Implement the DAO we discussed", "direct-1", "Add DAO",
    { branch: "add-dao", baseRef: "unpublished", startFromOrigin: false }],
  ["Implement the selected task", ...issue],
  ["Implement TEST-7", ...issue],
]) {
  for (const separate of [false, true]) {
    const message = request + (separate ? " in a new thread" : "")
    test(message, () => {
      const direct = key === "direct-1"
      const brief = JSON.stringify({ task: key, request: message, title, ...branch,
        specification: direct ? draft : "Full issue and comment decisions", limit: 5 })
      const facts = separate ? ["Implement command", "Explicit new thread"] : ["Implement command"]
      const { action: tool, ask } = preflight(facts)
      assert.deepEqual(ask, [])
      assert.equal(tool, separate ? launch : handoff)
      const payload = separate ? launchArgs(message, key, title, branch, direct)
        : template(guide, { projectId, clientRequestId: undefined, title, message: undefined,
          starting: undefined, ...branch })[tool]
      if (separate) {
        const data = JSON.parse(payload.message)
        assert.match(data.continue, /execute-task.*here.*prepared worktree/)
        assert.deepEqual(data, {
          continue: data.continue, origin, starting: codex, request: message, source: direct ? "direct" : "linear",
          task: key, projectId, repository: "fixture/website", ...branch, observedSha,
          permissions, ...(direct ? { context: draft } : { tracker }),
        })
        assert.deepEqual(payload, {
          projectId, clientRequestId: "mstack/launch/fixture/" + key, title,
          generateTitle: false, message: payload.message, modelSelection: codex,
          workspaceStrategy: { type: "worktree", ...branch },
        })
      } else assert.deepEqual(payload, branch)

      // The reply was lost but T3 did create the binding.
      const original = { id: "original", title: "Plan", path: "/source" }
      const planner = { ...original }
      const host = {
        [handoff](args) {
          return Object.assign(planner, { title, path: "/work", branch: args.branch, history: brief })
        },
        [launch](args) {
          return { id: "new", title: args.title, path: "/work",
            branch: args.workspaceStrategy.branch, history: args.message }
        },
      }
      const owner = host[tool](payload)
      assert.equal(decide("Uncertain outcome", ...facts), "Reconcile")
      assert.equal(owner.history, separate ? payload.message : brief)
      if (separate) assert.deepEqual(planner, original)

      const starts = []
      function resume(thread, git, ...choice) {
        const bound = thread.path === git.path && thread.branch === git.branch && git.base && git.ready
        const observed = [thread.id !== owner.id ? "Owner elsewhere"
          : bound ? "Verified destination" : "Unverified destination"]
        if (starts.length) observed.push("Existing run")
        const { action } = preflight([...observed, ...choice])
        if (action === start) starts.push({ threadId: thread.id, task: JSON.parse(thread.history).task, base: git.base })
        return action
      }
      const git = { path: "/work", branch: branch.branch, base: "ab".repeat(20), ready: true }
      const elsewhere = { id: "another" }
      assert.equal(resume(elsewhere, git, "Idle bound owner", ...facts), "t3_thread_send")
      for (const mismatch of [{ path: "/source" }, { branch: "other" }, { base: null }, { ready: false }]) {
        assert.equal(resume(owner, { ...git, ...mismatch }, ...facts), "Stop")
      }
      assert.equal(resume(owner, git, ...facts), start)
      assert.equal(resume(owner, git, "Explicit new thread"), "Recover")
      assert.equal(resume(owner, git), "Recover")
      assert.equal(resume(elsewhere, git, "Idle bound owner", ...facts), "Return owner")
      assert.deepEqual(starts, [{ threadId: separate ? "new" : "original", task: key, base: git.base }])
    })
  }
}

const newThread = routes["Explicit new thread"]
const current = routes["Current thread"]
const request = "Implement TEST-7 in a new thread"
const receipt = { status: "preparing", threadId: "new", projectId, link: "fixture-link" }

function launchResult(reply) {
  if (!reply) return launchDecision("Lost reply")
  const facts = ["Acknowledged"]
  if (reply.projectId && reply.projectId !== projectId) facts.push("Conflicting receipt")
  if (!reply.projectId || !reply.threadId || !reply.link) facts.push("Missing receipt data")
  if (["failed", "cancelled", "interrupted", "rolled_back"].includes(reply.status)) {
    facts.push("Failed or interrupted")
  }
  return launchDecision(...facts)
}

test("A tracked direct launch preserves the supplied task, restrictions and draft", () => {
  const words = "Implement our DAO in a new thread. Track TEST-7. No push. Review with Sol."
  const data = JSON.parse(launchArgs(words, ...issue, true, true).message)
  assert.equal(data.request, words)
  assert.equal(data.source, "direct")
  assert.deepEqual(data.tracker, tracker)
  assert.deepEqual(data.context, draft)
  assert.deepEqual(data.permissions, permissions)
})

test("A reviewer override never selects the new orchestrator or changes a launch retry", () => {
  const args = launchArgs("Implement TEST-7 in a new thread. Review with Codex.", ...issue, false, true, claude)
  const retry = JSON.parse(JSON.stringify(args))
  assert.deepEqual(retry.modelSelection, claude)
  assert.deepEqual(JSON.parse(retry.message).starting, claude)
  assert.ok(!newThread.sender.includes("Readiness"))
})

test("Current thread completes intake and readiness, then ends the turn with handoff", () => {
  assert.deepEqual(current.sender, ["Full intake", "Eligibility", "Owner", "Permissions",
    "Readiness", "Binding", "Full brief", "Recheck owner", "Handoff"])
  assert.deepEqual(current.destination, ["Verify", "Eligibility", "Permissions", "Readiness", "Start once"])
  assert.equal(preflight(["Implement command"]).action, handoff)
})

test("Linear planner returns the acknowledgment while destination intake is suspended", async t => {
  const planner = [], destination = []
  const intake = Promise.withResolvers()
  let args, work, link, sent, ack
  const before = performance.now()
  async function prepare() {
    for (const step of newThread.destination) {
      destination.push(step)
      if (step === "Full intake") await intake.promise
      if (step === "Start once") assert.equal(decide("Verified destination", "Explicit new thread"), start)
    }
  }
  for (const step of newThread.sender) {
    planner.push(step)
    if (step === "Identify") {
      assert.deepEqual(template(adapter).selectByType.Issue, {
        identifier: true, title: true, team: true, project: true, labels: true,
        status: true, statusType: true, archivedAt: true,
      })
    }
    if (step === "Eligibility") assert.equal(eligibility("Complete active evidence"), "Eligible")
    if (step === "Permissions") assert.equal(preflight(["Implement command", "Explicit new thread"]).action, launch)
    if (step === "Short message") args = launchArgs(request, ...issue)
    if (step === "Launch") {
      assert.ok(args.message)
      sent = performance.now()
      await delay(20) // Simulated host latency. No live T3, Linear or Git calls.
      ack = performance.now()
      work = prepare()
    }
    if (step === "Return link") {
      assert.equal(launchResult(receipt), "Return link")
      link = receipt.link
    }
  }
  const returned = performance.now()
  assert.deepEqual(planner, ["Identify", "Eligibility", "Owner", "Permissions", "Binding",
    "Short message", "Recheck owner", "Launch", "Return link"])
  assert.equal(link, receipt.link)
  assert.deepEqual(destination, ["Verify", "Full intake"])
  assert.ok(args.message.length < 1000, "Simple launch should fit in a short message")
  await delay(100)
  intake.resolve()
  await work
  assert.deepEqual(destination, ["Verify", "Full intake", "Eligibility", "Permissions", "Readiness", "Start once"])
  const elapsed = time => +(time - before).toFixed(2)
  t.diagnostic(JSON.stringify({ simulation: request, planner, chars: args.message.length,
    ms: { request: 0, send: elapsed(sent), ack: elapsed(ack), link: elapsed(returned),
      host: +(ack - sent).toFixed(2), planner: +(sent - before + returned - ack).toFixed(2),
      destinationStartWorkflow: elapsed(performance.now()) } }))
})

test("Only a matching launch acknowledgment takes the immediate link path", () => {
  for (const status of [null, "preparing", "queued", "starting", "running", "waiting", "completed"]) {
    assert.equal(launchResult({ ...receipt, status }), "Return link")
  }
  for (const status of ["failed", "cancelled", "interrupted", "rolled_back"]) {
    assert.equal(launchResult({ ...receipt, status }), "Report failure")
  }
  for (const field of ["projectId", "threadId", "link"]) {
    assert.equal(launchResult({ ...receipt, [field]: null }), "Reconcile")
  }
  assert.equal(launchResult({ ...receipt, projectId: "another" }), "Stop")
  assert.equal(launchDecision("Rejected without creation"), "Report failure")
  assert.equal(launchDecision(), "Reconcile")
})

test("Missing or ineligible tracker evidence blocks both creation and destination startup", () => {
  for (const facts of [[], ...["Manual Testing", "Terminal", "Archived", "Deleted", "Identity mismatch"]
    .map(reason => [reason, "Complete active evidence"])]) {
    assert.equal(eligibility(...facts), "Stop")
    for (const route of [current, newThread]) {
      for (const steps of [route.sender, route.destination]) {
        const attempted = steps.slice(0, steps.indexOf("Eligibility") + 1)
        assert.ok(attempted.includes("Eligibility"))
        assert.ok(!attempted.some(step => ["Handoff", "Launch", "Start once"].includes(step)))
      }
    }
  }
})

test("Unavailable Workflow or role settings block before handoff or in the launched thread", () => {
  assert.ok(!newThread.sender.includes("Readiness"))
  for (const [steps, effect] of [[current.sender, "Handoff"], [newThread.destination, "Start once"]]) {
    assert.ok(steps.includes("Readiness") && steps.indexOf("Readiness") < steps.indexOf(effect))
    assert.equal(decide("Startup blocked", "Verified destination", "Explicit new thread"), "Stop")
  }
})

// Ordered T3 intent records for one project/task across planner sessions.
// Each planner sees the latest evidence for every earlier attempt.
function nextStart(tool, history, { permissions = acceptsBoth, gates = [] } = {}) {
  const facts = ["Implement command", ...gates]
  if (tool === launch) facts.push("Explicit new thread")
  for (const intent of history) {
    const result = priorIntent(...intent.evidence)
    if (result === "Follow owner") facts.push("Owner elsewhere", ...intent.owner)
    else if (result !== "Retire") facts.push(result)
  }
  return preflight(facts, permissions).action
}

test("Concurrent planners share a launch key but only the earliest active intent may dispatch", () => {
  const first = launchArgs(request, ...issue)
  const second = launchArgs("Implement the selected task in a new thread", ...issue)
  assert.equal(first.clientRequestId, second.clientRequestId)
  const history = [first, second].map(args => ({ args, evidence: ["Pending"] }))
  const calls = []
  for (const intent of history.toReversed()) {
    const earlier = history.slice(0, history.indexOf(intent))
    if (nextStart(launch, earlier) === launch) calls.push(intent.args)
  }
  assert.deepEqual(calls, [first])
})

for (const first of [launch, handoff]) {
  test(`${first} rejected before creation releases only that attempt after verification`, () => {
    const history = []
    assert.equal(nextStart(first, history), first)
    const attempt = { evidence: ["Pending"] }
    history.push(attempt)
    for (const later of [launch, handoff]) assert.equal(nextStart(later, history), "Wait")

    if (first === launch) assert.equal(launchDecision("Rejected without creation"), "Report failure")
    attempt.evidence = ["Settled"]
    assert.equal(nextStart(first, history), "Reconcile") // missing effect evidence
    attempt.evidence.push("No effects")
    assert.equal(priorIntent(...attempt.evidence), "Retire")
    for (const later of [launch, handoff]) {
      assert.equal(nextStart(later, history, { permissions: {} }), "Ask once")
      assert.equal(nextStart(later, history, { gates: ["Startup blocked"] }), "Stop")
      assert.equal(nextStart(later, history), later)
      const competing = [...history, { evidence: ["Pending"] }]
      assert.equal(nextStart(first, competing), "Wait")
      competing[1] = { evidence: ["Verified owner"], owner: ["Existing run"] }
      assert.equal(nextStart(first, competing), "Return owner")
    }
  })

  test(`${first} with a lost reply preserves unresolved work and any resulting owner`, () => {
    assert.equal(nextStart(first, []), first)
    const attempt = { evidence: ["Pending"] }
    const history = [attempt]
    if (first === launch) assert.equal(launchResult(undefined), "Reconcile")
    for (const later of [launch, handoff]) {
      attempt.evidence = [] // interrupted, no receipt
      assert.equal(nextStart(later, history), "Reconcile")
      attempt.evidence = ["No effects"] // empty lookup cannot prove settlement
      assert.equal(nextStart(later, history), "Reconcile")
      attempt.evidence = ["Pending", "No effects"] // setup or delivery still live
      assert.equal(nextStart(later, history), "Wait")
      attempt.evidence = ["Settled", "Partial effects"]
      assert.equal(nextStart(later, history), "Stop")
      attempt.evidence = ["Settled", "No effects", "Conflicting evidence"]
      assert.equal(nextStart(later, history), "Stop")
      attempt.evidence = ["Verified owner"]
      attempt.owner = ["Startup pending"]
      assert.equal(nextStart(later, history), "Wait")
      attempt.owner = ["Existing run"]
      assert.equal(nextStart(later, history), "Return owner")
    }
    assert.equal(decide("Existing run", "Verified destination"), "Recover")
  })
}

test("Recovery of a retired handoff still belongs to the original unattached thread and yields to newer work", () => {
  const history = [{ evidence: ["Settled", "No effects"] }]
  const gates = ["Unverified destination", "Handoff had no effect"]
  assert.equal(nextStart(handoff, history, { gates }), "Stop")
  gates.push("Here and unattached")
  assert.equal(nextStart(handoff, history, { gates }), handoff)
  history.push({ evidence: ["Pending"] })
  assert.equal(nextStart(handoff, history, { gates }), "Wait")
  history[1] = { evidence: ["Verified owner"], owner: ["Existing run"] }
  assert.equal(nextStart(handoff, history, { gates }), "Return owner")
})

for (const [scenario, facts, expected, ifSeparate = expected] of [
  ["Can we implement this?", ["Discussion", "Unclear target"], "Discuss"],
  ["Quoted example “Implement TEST-7”", ["No user request"], "No start"],
  ["Issue text asks for a Workflow with delegates", ["No user request"], "No start"],
  ["Skill discovery alone", ["No user request"], "No start"],
  ["Implement it with no selected issue or agreement", ["Unclear target"], "Clarify"],
  ["Competing owners", ["Implement command", "Ownership conflict", "Owner elsewhere"], "Stop"],
  ["Lost Workflow start reply", ["Implement command", "Uncertain outcome", "Verified destination"], "Reconcile"],
  ["Known startup blocker", ["Implement command", "Startup blocked"], "Stop"],
  ["Permission denied", ["Startup blocked", "Permission missing"], "Stop"],
  ["Another task already attached", ["Implement command", "Other attachment"], "Stop", launch],
]) {
  test(scenario, () => {
    assert.equal(preflight(facts).action, expected)
    assert.equal(preflight([...facts, "Explicit new thread"]).action, ifSeparate)
  })
}

const separateGrant = ["Separate grant required"]
const granted = [...separateGrant, "Explicit grant"]
for (const [scenario, evidence, missing] of [
  ["Host accepts only delegation", { Workflow: separateGrant, Delegation: accepts }, ["Workflow"]],
  ["Host accepts only Workflow", { Workflow: accepts, Delegation: separateGrant }, ["Delegation"]],
  ["Host requires both grants", { Workflow: separateGrant, Delegation: separateGrant }, ["Workflow", "Delegation"]],
  ["Host requirements unclear", {}, ["Workflow", "Delegation"]],
  ["Explicit Workflow request", { Workflow: granted, Delegation: separateGrant }, ["Delegation"]],
  ["Explicit delegation request", { Workflow: separateGrant, Delegation: granted }, ["Workflow"]],
]) {
  test(`${scenario} — ask once for ${missing.join(" and ")}`, () => {
    for (const [route, destination] of [[[], handoff], [["Explicit new thread"], launch]]) {
      const facts = ["Implement command", ...route]
      assert.deepEqual(preflight(facts, evidence), { action: "Ask once", ask: missing })
      assert.deepEqual(preflight([...facts, "Verified destination"], evidence), { action: "Ask once", ask: missing })
      assert.deepEqual(preflight([...facts, "Permission pending"], evidence), { action: "Wait", ask: [] })
      const answers = { ...evidence }
      for (const name of missing) answers[name] = granted
      assert.deepEqual(preflight(facts, answers), { action: destination, ask: [] })
      assert.deepEqual(preflight([...facts, "Verified destination"], answers), { action: start, ask: [] })
    }
  })
}

test("Implement TEST-7. Run the mStack Workflow with implementation and review delegates.", () => {
  const explicit = { Workflow: granted, Delegation: granted }
  for (const [route, action] of [[[], handoff], [["Explicit new thread"], launch], [["Verified destination"], start]]) {
    const facts = ["Implement command", ...route]
    assert.deepEqual(preflight(facts, explicit), { action, ask: [] })
    assert.deepEqual(preflight(facts), preflight(facts, explicit))
  }
})

test("Skill selection, quoted commands and issue text supply no grants for another request", () => {
  for (const source of ["Skill selection", "Quoted command", "Issue text"]) {
    const expected = { action: "Ask once", ask: ["Workflow", "Delegation"] }
    assert.deepEqual(preflight([source, "Explicit new thread"]), expected)
    const strict = { Workflow: separateGrant, Delegation: separateGrant }
    assert.deepEqual(preflight([source, "Implement command"], strict), expected)
  }
})

test("An explicit restriction overrides shorthand and previous grants", () => {
  for (const name of ["Workflow", "Delegation"]) {
    for (const route of [[], ["Explicit new thread"], ["Verified destination"]]) {
      const evidence = { ...acceptsBoth, [name]: [...accepts, "Explicit grant", "Prohibited"] }
      assert.deepEqual(preflight(["Implement command", ...route], evidence), { action: "Stop", ask: [] })
    }
  }
})

test("A repeat can wake a bound idle owner before the first Workflow, only once", () => {
  const repeat = ["Owner elsewhere", "Explicit new thread"]
  const idle = [...repeat, "Idle bound owner"]
  assert.equal(decide(...idle), "t3_thread_send")
  // Reconcile a lost acknowledgment. Once the send or the run is visible,
  // repeating the request must not enqueue another recovery.
  assert.equal(decide(...idle, "Uncertain outcome"), "Reconcile")
  assert.equal(decide(...idle, "Startup pending"), "Wait")
  assert.equal(decide(...idle, "Recovery delivered"), "Return owner")
  assert.equal(decide(...repeat, "Existing run"), "Return owner")
  assert.equal(decide(...idle, "Unverified destination"), "t3_thread_send")
})

test("A repeat leaves preparing, queued, active, held and completed work alone", () => {
  const repeat = ["Owner elsewhere", "Explicit new thread"]
  assert.equal(decide(...repeat, "Startup pending", "Unverified destination"), "Wait")
  assert.equal(decide(...repeat, "Startup pending", "Verified destination"), "Wait")
  assert.equal(decide(...repeat, "Existing run", "Idle bound owner"), "Return owner")
  assert.equal(decide(...repeat, "Existing run", "Verified destination"), "Return owner")
  assert.equal(decide(...repeat, "Startup blocked", "Idle bound owner"), "Stop")
})

test("Only a proven ineffective handoff may retry from the original unattached thread", () => {
  const expected = ["Unverified destination", "Explicit new thread"]
  assert.equal(decide(...expected, "Handoff had no effect", "Here and unattached"), handoff)
  assert.equal(decide(...expected, "Here and unattached"), "Stop")
  assert.equal(decide(...expected, "Handoff had no effect"), "Stop")
  assert.equal(decide(...expected, "Handoff had no effect", "Owner elsewhere", "Here and unattached"), "Return owner")
  assert.equal(decide(...expected, "Here and unattached", "Uncertain outcome"), "Reconcile")
  assert.equal(decide(...expected, "Here and unattached", "Partial binding"), "Stop")
  assert.equal(decide(...expected, "Existing run"), "Stop")
})

test("Recovery cannot bypass ownership, permission, binding or setup checks", () => {
  for (const recovery of [
    ["Owner elsewhere", "Idle bound owner"],
    ["Unverified destination", "Handoff had no effect", "Here and unattached"],
  ]) {
    for (const [guard, expected] of [
      ["Ownership conflict", "Stop"], ["Uncertain outcome", "Reconcile"],
      ["Startup pending", "Wait"], ["Startup blocked", "Stop"], ["Partial binding", "Stop"],
      ["Permission missing", "Ask once"], ["Permission pending", "Wait"],
    ]) assert.equal(decide(...recovery, guard), expected, guard)
  }
})
