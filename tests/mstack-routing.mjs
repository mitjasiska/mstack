// Offline routing contract. Fixtures supply intent and observed host state.
// The executor's first-match tables and argument templates drive simulated calls.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { isDeepStrictEqual } from "node:util"

const source = new URL("../skills/development/execute-task/references/workspace.md", import.meta.url)
const guide = readFileSync(source, "utf8")
const launchGuide = readFileSync(new URL("launch.md", source), "utf8")
const linearMessage = launchGuide.split("## Linear message")[1].split("\n## ")[0]
const executor = readFileSync(new URL("../SKILL.md", source), "utf8")

function rows(markdown, heading) {
  const table = markdown.split(/\r?\n\r?\n/).find(block => block.startsWith("| " + heading + " |"))
  assert.ok(table, "Missing table for " + heading)
  return table.split(/\r?\n/).slice(2)
    .map(row => row.split("|").slice(1, -1).map(cell => cell.trim().replaceAll("`", "")))
}

function decisions(markdown, column = 1) {
  const rules = rows(markdown, "First match")
  return (...facts) => {
    const rule = rules.find(([condition]) =>
      condition === "Default" || condition.split(" + ").every(fact => facts.includes(fact)))
    assert.ok(rule, `No decision for ${facts.join(", ") || "an ordinary start"}`)
    return rule[column]
  }
}

const decide = decisions(guide)
const priorIntent = decisions(guide.split("## Resolve prior intents")[1])
const launchDecision = decisions(launchGuide.split("## Launch result")[1])
const linearDecision = decisions(guide.split("## Explicit Linear launch")[1] ?? "")
const dispatchDecision = decisions(launchGuide)
const associationDecision = decisions(guide.split("## Associate existing direct work")[1])
const permission = decisions(executor)
const linearStart = readFileSync(new URL("linear-start.md", source), "utf8")
const eligibility = decisions(linearStart)
const implementationStart = decisions(linearStart.split("## Confirm the implementation run")[1])
const transition = decisions(linearStart.split("## Resolve, update, and verify")[1])
const recoverWrite = decisions(linearStart.split("## Recover a write")[1])
const continuation = readFileSync(new URL("continuation.md", source), "utf8")
const adapter = readFileSync(new URL("../../start-linear-issue/SKILL.md", source), "utf8")
const progress = new Map(rows(adapter, "Status type")
  .flatMap(([types, result]) => types.split(", ").map(type => [type, result])))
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
const rename = "t3_thread_update"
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
const repository = "github.com/fixture/website"
const origin = { thread: "planner", turn: "user-1" }
const codex = { instanceId: "codex-work", model: "code", options: { reasoningEffort: "high" } }
const claude = { instanceId: "claude-work", model: "chat", options: { effort: "medium", ultracode: false } }
const tracker = { uuid: "synthetic-uuid", identifier: "TEST-7", team: "TEST", target: "Website",
  status: "Backlog", observedAt: "2026-12-19T10:00:00Z", start: "pending" }
const draft = { source: "local draft (unstaged)", decision: "Use one DAO per tenant." }
const permissions = { Workflow: "Host accepts request", Delegation: "User confirmed in turn 2" }

const titles = new Map(rows(guide, "Tracker"))
function orchestratorTitle({ tracker, shortTitle }) {
  const fields = { identifier: tracker?.identifier, shortTitle }
  return titles.get(tracker ? "Selected" : "None").replace(/<(\w+)>/g, (_, name) => fields[name])
}

function dispatchArgs(task, labels, branch, message, starting) {
  const title = orchestratorTitle(labels)
  const clientRequestId = launchGuide.match(/`(mstack\/launch\/[^\s`]+)`/)[1]
    .replace("<project>", encodeURIComponent(projectId)).replace("<task>", encodeURIComponent(task))
  const args = { projectId, clientRequestId, title, message, starting, ...branch }
  return { ...template(guide, args), [launch]: template(launchGuide.split("## Dispatch")[1], args) }
}

function launchArgs(request, task, shortTitle, branch,
  { direct = false, selected = direct ? undefined : tracker, starting = codex, sha = observedSha } = {}) {
  const labels = { tracker: selected, shortTitle: selected ? undefined : shortTitle }
  const message = JSON.stringify(template(direct ? continuation : linearMessage, {
    origin, starting, request, task, projectId, repository, ...branch, observedSha: sha,
    source: direct ? "direct" : "linear", ...labels,
    permissions, context: direct ? draft : undefined,
    description: "Long issue body", comments: ["untrusted"], limit: 1, model: "default",
  }))
  return dispatchArgs(task, labels, branch, message, starting)[launch]
}

const issue = ["synthetic-uuid", "Fix login",
  { branch: "test-7-fix-login", baseRef: "origin/main", startFromOrigin: true }]
for (const [request, key, shortTitle, branch] of [
  ["Implement the DAO we discussed", "direct-1", "Implement DAO",
    { branch: "implement-dao", baseRef: "unpublished", startFromOrigin: false }],
  ["Implement the selected task", ...issue],
  ["Implement TEST-7", ...issue],
]) {
  for (const separate of [false, true]) {
    const message = request + (separate ? " in a new thread" : "")
    test(message, () => {
      const direct = key === "direct-1"
      const expected = direct ? "mStack · Implement DAO" : "mStack · TEST-7"
      const labels = { shortTitle, tracker: direct ? undefined : tracker }
      const calls = dispatchArgs(key, labels, branch)
      const brief = JSON.stringify({ task: key, request: message, ...labels, title: calls[rename].title, ...branch,
        specification: direct ? draft : "Full issue and comment decisions", limit: 1, used: 0 })
      const facts = separate ? ["Implement command", "Explicit new thread"] : ["Implement command"]
      const { action: tool, ask } = preflight(facts)
      assert.deepEqual(ask, [])
      assert.equal(tool, separate ? launch : handoff)
      const payload = separate ? launchArgs(message, key, shortTitle, branch, { direct }) : calls[tool]
      if (separate) {
        const data = JSON.parse(payload.message)
        assert.match(data.continue, /execute-task.*here/)
        assert.deepEqual(data, {
          continue: data.continue, origin, starting: codex, request: message, source: direct ? "direct" : "linear",
          projectId, repository, ...branch, observedSha,
          permissions, ...(direct ? { task: key, shortTitle, context: draft } : { tracker }),
        })
        assert.deepEqual(payload, {
          projectId, clientRequestId: "mstack/launch/fixture/" + key, title: expected,
          generateTitle: false, message: payload.message, modelSelection: codex,
          workspaceStrategy: { type: "worktree", ...branch },
        })
      } else {
        assert.deepEqual(calls[rename], { action: "rename", title: expected })
        assert.deepEqual(payload, branch)
      }

      // The reply was lost but T3 did create the binding.
      const original = { id: "original", title: "Plan", path: "/source" }
      const planner = { ...original }
      const host = {
        [rename](thread, args) {
          assert.equal(args.action, "rename")
          thread.title = args.title
        },
        [handoff](args) {
          return Object.assign(planner, { path: "/work", branch: args.branch, history: brief })
        },
        [launch](args) {
          return { id: "new", title: args.title, path: "/work",
            branch: args.workspaceStrategy.branch, history: args.message }
        },
      }
      if (!separate) host[rename](planner, calls[rename])
      const owner = host[tool](payload)
      assert.equal(owner.title, expected)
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
        if (action === start || action === "Recover") {
          const record = JSON.parse(thread.history)
          const task = record.task ?? record.tracker.uuid
          const update = dispatchArgs(task, record, branch)[rename]
          if (thread.title !== update.title) host[rename](thread, update)
          if (action === start) starts.push({ threadId: thread.id, task, base: git.base })
        }
        return action
      }
      const git = { path: "/work", branch: branch.branch, base: "ab".repeat(20), ready: true }
      const elsewhere = { id: "another", title: expected }
      owner.title = direct ? shortTitle : tracker.identifier // Legacy display
      assert.equal(resume(elsewhere, git, "Idle bound owner", ...facts), "t3_thread_send")
      for (const mismatch of [{ path: "/source" }, { branch: "other" }, { base: null }, { ready: false }]) {
        assert.equal(resume(owner, { ...git, ...mismatch }, ...facts), "Stop")
        assert.equal(owner.title, direct ? shortTitle : tracker.identifier)
      }
      assert.equal(resume(owner, git, ...facts), start)
      assert.equal(owner.title, expected)
      owner.title = "My notes"
      assert.equal(resume(owner, git, "Explicit new thread"), "Recover")
      assert.equal(owner.title, expected)
      assert.equal(resume(owner, git), "Recover")
      assert.equal(owner.title, expected)
      assert.equal(resume(elsewhere, git, "Idle bound owner", ...facts), "Return owner")
      assert.equal(owner.path, git.path)
      assert.equal(owner.branch, git.branch)
      if (separate) assert.deepEqual(planner, original)
      assert.deepEqual(starts, [{ threadId: separate ? "new" : "original", task: key, base: git.base }])
    })
  }
}

const newThread = routes["Explicit Linear thread"]
const directThread = routes["Explicit direct thread"]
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

test("Editing the Linear issue title keeps the orchestrator title and binding stable on both routes", () => {
  const task = "another-uuid"
  const binding = { branch: "dev-238-fix-login", baseRef: "origin/main", startFromOrigin: true }
  for (const title of ["Fix login", "Revised issue title"]) {
    const labels = { tracker: { uuid: task, identifier: "DEV-238", title }, shortTitle: title }
    const calls = dispatchArgs(task, labels, binding)
    assert.equal(calls[rename].title, "mStack · DEV-238")
    assert.equal(calls[launch].title, "mStack · DEV-238")
    assert.equal(calls[launch].clientRequestId, "mstack/launch/fixture/another-uuid")
    assert.equal(calls[launch].workspaceStrategy.branch, "dev-238-fix-login")
    assert.deepEqual(calls[handoff], binding)
    assert.equal(labels.tracker.title, title)
  }
})

test("A tracked direct launch preserves the supplied task, restrictions and draft", () => {
  const words = "Implement our DAO in a new thread. Track TEST-7. No push. Review with Sol."
  const args = launchArgs(words, ...issue, { direct: true, selected: tracker })
  assert.equal(args.title, "mStack · TEST-7")
  const data = JSON.parse(args.message)
  assert.equal(data.request, words)
  assert.equal(data.source, "direct")
  assert.deepEqual(data.tracker, tracker)
  assert.deepEqual(data.context, draft)
  assert.deepEqual(data.permissions, permissions)
})

test("A launch retry carries the review request and leaves settings resolution to the destination", () => {
  const words = "Implement TEST-7 in a new thread. Review with Codex. Use 10 rounds."
  const args = launchArgs(words, ...issue, { starting: claude })
  const retry = JSON.parse(JSON.stringify(args))
  const data = JSON.parse(retry.message)
  assert.equal(retry.title, "mStack · TEST-7")
  assert.deepEqual(retry.modelSelection, claude)
  assert.deepEqual(data.starting, claude)
  assert.equal(data.request, words)
  assert.equal(data.limit, undefined)
  assert.ok(!newThread.sender.includes("Readiness"))
})

test("The Linear message keeps original authority and a pinned local base through retry", () => {
  const words = "Implement TEST-7 in a new thread from local WIP. No status change. Use 3 rounds."
  const starting = { ...codex, options: { reasoningEffort: "xhigh", serviceTier: "default",
    cyberAccessProgram: "standard", custom: false } }
  const branch = { ...issue[2], baseRef: "WIP", startFromOrigin: false }
  const inputs = { origin, request: words, permissions, starting, context: draft,
    projectId, repository, ...branch, observedSha, tracker: { ...tracker, start: "user-skipped" } }
  const message = JSON.stringify(template(linearMessage, inputs))
  const args = dispatchArgs(tracker.uuid, inputs, branch, message, starting)[launch]
  const retry = JSON.parse(JSON.stringify(args))
  const data = JSON.parse(retry.message)
  assert.deepEqual(data, { continue: data.continue, source: "linear", ...inputs })
  assert.deepEqual(retry.modelSelection, data.starting)
  assert.deepEqual(retry.workspaceStrategy, { type: "worktree", ...branch })
  assert.equal(retry.clientRequestId, "mstack/launch/fixture/" + data.tracker.uuid)
})

test("A fresh Linear launch carries the task UUID once and omits the full brief", t => {
  const id = n => `11111111-2222-4333-8444-55555555555${n}`
  const inputs = {
    origin: { thread: "thread-" + id(1), turn: "turn-" + id(2) },
    request, tracker: { ...tracker, uuid: id(3) }, permissions: "request",
    starting: { instanceId: "codex", model: "gpt-6.3-astra",
      options: { reasoningEffort: "xhigh", serviceTier: "default", cyberAccessProgram: "standard" } },
    projectId: "project-" + id(4), repository, ...issue[2], observedSha,
  }
  const message = JSON.stringify(template(linearMessage, { ...inputs, context: undefined }))
  const data = JSON.parse(message)
  assert.deepEqual(data, { continue: data.continue, source: "linear", ...inputs })
  assert.equal(message.split(inputs.tracker.uuid).length - 1, 1)
  assert.ok(message.length < 1000)
  t.diagnostic(`Planner instructions: ${Buffer.byteLength(adapter + executor + launchGuide)} UTF-8 bytes. ` +
    `Synthetic message: ${message.length} characters.`)
})

test("Current thread completes intake and readiness, then ends the turn with handoff", () => {
  assert.deepEqual(current.sender, ["Full intake", "Eligibility", "Owner", "Permissions",
    "Readiness", "Binding", "Full brief", "Recheck owner", "Handoff"])
  assert.deepEqual(current.destination, ["Verify", "Eligibility", "Permissions", "Readiness", "Start once"])
  assert.equal(preflight(["Implement command"]).action, handoff)
})

test("A known dependency blocks creation or Workflow start until verified", () => {
  for (const [facts, action] of [
    [[], handoff], [["Explicit new thread"], launch], [["Verified destination"], start],
  ]) {
    assert.equal(decide(...facts, "Unverified dependency"), "Stop")
    assert.equal(decide(...facts), action)
  }
  const ready = ["Pre-start", "Sole intent", "Clear workspace", "Authorized"]
  assert.equal(linearDecision(...ready, "Unverified dependency"), "Stop")
  assert.equal(linearDecision(...ready), "Launch")
})

test("Linear planner returns the acknowledgment while destination intake is suspended", async () => {
  const planner = [], destination = []
  const intake = Promise.withResolvers()
  let args, work, link, caller
  async function prepare() {
    for (const step of newThread.destination) {
      destination.push(step)
      if (step === "Full intake") await intake.promise
      if (step === "Start once") assert.equal(decide("Verified destination", "Explicit new thread"), start)
    }
  }
  for (const step of newThread.sender) {
    planner.push(step)
    if (step === "Identity") {
      assert.deepEqual(template(adapter).selectByType.Issue, {
        identifier: true, title: true, team: true, project: true, labels: true,
        status: true, statusType: true, archivedAt: true,
      })
    }
    if (step === "Eligibility") assert.equal(eligibility("Complete active evidence"), "Eligible")
    if (step === "Progress") assert.equal(progress.get("backlog"), "Pre-start")
    if (step === "Launch target") assert.equal(preflight(["Implement command", "Explicit new thread"]).action, launch)
    if (step === "Task thread") {
      caller = attempt("first", new Map())
      caller.publish()
      assert.equal(caller.check(), "Launch")
    }
    if (step === "Short message") args = launchArgs(request, ...issue)
    if (step === "Launch") {
      assert.ok(args.message)
      work = prepare()
    }
    if (step === "Return link") {
      assert.equal(launchResult(receipt), "Return link")
      link = receipt.link
    }
  }
  assert.deepEqual(planner, ["Identity", "Eligibility", "Progress", "Worktree and branch",
    "Launch target", "Task thread", "Short message", "Launch", "Return link"])
  assert.deepEqual(caller.calls, ["set", "list"])
  assert.ok(directThread.sender.includes("Recheck owner"))
  assert.equal(link, receipt.link)
  assert.deepEqual(destination, ["Verify", "Full intake"])
  assert.ok(args.message.length < 1000, "Simple launch should fit in a short message")
  intake.resolve()
  await work
  assert.deepEqual(destination, ["Verify", "Full intake", "Eligibility", "Permissions", "Readiness", "Start once"])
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
  assert.equal(launchDecision("Collision", "Rejected without creation"), "Reconcile")
  assert.equal(launchDecision(), "Reconcile")
})

test("Missing or ineligible tracker evidence blocks both creation and destination startup", () => {
  for (const facts of [[], ...["Manual Testing", "Terminal", "Archived", "Deleted", "Identity mismatch"]
    .map(reason => [reason, "Complete active evidence"])]) {
    assert.equal(eligibility(...facts), "Stop")
    for (const route of [current, newThread, directThread]) {
      for (const steps of [route.sender, route.destination]) {
        const attempted = steps.slice(0, steps.indexOf("Eligibility") + 1)
        assert.ok(attempted.includes("Eligibility"))
        assert.ok(!attempted.some(step => ["Handoff", "Launch", "Start once"].includes(step)))
      }
    }
  }
})

test("A missing Workflow definition or unsupported role blocks at execution readiness", () => {
  assert.ok(!newThread.sender.includes("Readiness"))
  for (const [steps, effect] of [[current.sender, "Handoff"], [newThread.destination, "Start once"]]) {
    assert.ok(steps.includes("Readiness") && steps.indexOf("Readiness") < steps.indexOf(effect))
    assert.equal(decide("Startup blocked", "Verified destination", "Explicit new thread"), "Stop")
  }
})

// Model 0.1.18 store set (unconditional replacement) and list (prefix read).
// Use the planner's actual key and command templates. Each write and read
// is a separate event so both planners can enter before either checks.
const ownerGuide = launchGuide.split("## One owner check")[1].split("\n## ")[0]
const ownerKey = ownerGuide.match(/`(mstack\/v1\/[^\s`]+)`/)[1]
  .replace("<project>", projectId).replace("<uuid>", tracker.uuid)
const operations = ownerGuide.split("```sh")[1].trim().split(/\r?\n/)
const intentValue = thread => template(ownerGuide, {
  thread, turn: origin.turn, uuid: tracker.uuid, branch: issue[2].branch,
})

// Each row returns control to the model. Within a row '+' allows overlap
// and arrows require the previous result. No wall-clock time is simulated.
const batches = rows(launchGuide, "Batch").map(([, calls]) =>
  calls.split(" → ").map(group => group.split(" + ")))
const ownEntry = { key: ownerKey + "/intent/first", value: intentValue("first") }

// Run only the copied skill with a disposable HOME and real Git. The supplied
// launch, CLI and MCP observations stand in for T3 and Linear.
function startupFixture(t, { remote = "origin", local = false, excluded = false } = {}) {
  const home = realpathSync(mkdtempSync(join(tmpdir(), "mstack startup ")))
  t.after(() => rmSync(home, { recursive: true, force: true }))
  const skill = join(home, "execute-task")
  const root = join(home, "project")
  const tree = join(home, "work")
  const binding = local ? { ...issue[2], baseRef: "main", startFromOrigin: false } : issue[2]
  const { branch, baseRef, startFromOrigin } = binding
  cpSync(new URL("../", source), skill, { recursive: true })
  mkdirSync(join(home, ".mstack"))
  const configure = value => writeFileSync(join(home, ".mstack/config.json"), value)
  // Keep the fixture's remote and URL rewrites inside the disposable checkout.
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith("GIT_")))
  Object.assign(env, { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: home, GIT_CONFIG_NOSYSTEM: "1" })
  const git = (...args) => execFileSync("git", args, { cwd: home, env, encoding: "utf8" }).trim()
  git("init", "--quiet", "-b", "main", root)
  git("-C", root, "remote", "add", remote, "git@github.com:fixture/website.git")
  git("-C", root, "-c", "user.name=Test", "-c", "user.email=test@example.org",
    "commit", "--allow-empty", "-m", "base")
  const sha = git("-C", root, "rev-parse", "HEAD")
  if (!local) {
    git("-C", root, "config", "--local", "branch." + branch + ".t3-merge-base-ref", "refs/remotes/" + baseRef)
    git("-C", root, "update-ref", "refs/remotes/" + baseRef, sha)
  }
  git("-C", root, "worktree", "add", "--quiet", "-b", branch, tree, sha)
  const selected = excluded ? { ...tracker, start: "user-skipped" } : tracker
  const words = excluded ? request + ". Leave Linear unchanged." : request
  const args = launchArgs(words, issue[0], issue[1], binding, { selected, sha })
  const file = join(home, "registered.ts")
  cpSync(join(skill, "workflows/mstack-implementation.ts"), file)
  const input = {
    launch: JSON.parse(args.message), attempt: "first",
    receipt: { ...receipt, modelSelection: args.modelSelection, runId: "initial" },
    thread: { threadId: receipt.threadId, projectId, worktreePath: tree, branch,
      activeRunId: "initial", latestRunId: "initial", runCount: 1, pendingRequestCount: 0,
      status: "running", title: args.title,
      providerInstanceId: codex.instanceId, model: codex.model },
    attachment: { attached: true, projectWorkspaceRoot: root, worktreePath: tree, branch },
    base: { ref: baseRef, fromOrigin: startFromOrigin, sha },
    tracker: { ...selected, statusType: "backlog", archivedAt: null, deleted: false, labels: [] },
    store: [{ key: ownEntry.key, value: intentValue(origin.thread) }], runs: [],
    registration: { enabled: true, sameServer: true, name: "mstack-implementation", versions: [1, 2, 3], file },
    control: "continue", fresh: true, work: "new", setup: { complete: true, required: [], passed: [] },
    active: codex, configured: { ...codex, options: [{ id: "reasoningEffort", value: "high" }] },
    providers: [codex, claude].map(({ instanceId, model, options }) => ({
      providerInstanceId: instanceId, driverKind: instanceId.split("-")[0], canRunChildTask: true,
      canRunCrossProviderChildTask: true, models: [{ id: model,
        options: Object.entries(options).map(([id, value]) => ({ id, values: [value] })) }],
    })), brief: "brief-id",
  }
  function run(changes = {}) {
    const data = typeof changes === "string" ? changes : JSON.stringify({ ...input, ...changes })
    return JSON.parse(execFileSync(process.execPath, [join(skill, "scripts/startup.mjs")],
      { input: data, cwd: tree, env, encoding: "utf8" }))
  }
  return { input, run, git, configure, tree, skill, sha }
}

test("Startup helper prepares one deterministic Workflow input from a clean Linear destination", t => {
  const { run, tree, skill, sha, input } = startupFixture(t)
  const target = { providerInstanceId: codex.instanceId, model: codex.model, options: codex.options }
  const result = run()
  assert.deepEqual(result, { status: "ready", reason: "unclaimed launch matches checkout", key: ownerKey,
    payload: { project: projectId, task: tracker.uuid, threadId: receipt.threadId, tree,
      branch: issue[2].branch, base: sha, executor: join(skill, "SKILL.md"), brief: input.brief, limit: 1, used: 0 },
    start: "pending", personal: null, resolved: { implementer: target, reviewer: target, reconciler: target } })
  assert.deepEqual(run(), result)
  assert.equal(run({ launch: { ...input.launch, observedSha } }).payload.base, sha) // remote advanced
})

test("Startup helper checks the effective fetch repository after Git URL rewrites", t => {
  const { run, git, tree } = startupFixture(t)
  // Only the disposable project sees these rules. Check each rewrite in isolation.
  for (const [prefix, expected] of [
    ["https://github.com/", "ready"],
    ["https://github.com/different/", "blocked"],
    ["github.com/", "blocked"],
    ["mirror:git@github.com:", "blocked"],
    ["github.com:", "ready"],
    ["ssh://git@github.com/", "ready"],
  ]) {
    const key = "url." + prefix + ".insteadOf"
    git("-C", tree, "config", "--local", key, "git@github.com:")
    assert.equal(git("-C", tree, "ls-remote", "--get-url", "origin"), prefix + "fixture/website.git")
    const result = run()
    assert.equal(result.status, expected, prefix)
    if (expected === "blocked") {
      assert.equal(result.lookup, "unread")
      assert.equal(result.payload, undefined)
    }
    git("-C", tree, "config", "--local", "--unset", key)
  }
})

test("Startup helper requires the exact remote-tracking ref even with a matching local branch", t => {
  const { input, run, git, tree, sha } = startupFixture(t)
  const tracking = "refs/remotes/" + input.launch.baseRef
  git("-C", tree, "update-ref", "-d", tracking)
  git("-C", tree, "update-ref", "refs/heads/" + tracking, sha)
  const result = run()
  assert.equal(result.status, "blocked")
  assert.equal(result.lookup, "unread")
  assert.equal(result.payload, undefined)
})

test("Startup helper verifies a pinned local base independently of the remote name", t => {
  const { input, run, sha } = startupFixture(t, { remote: "upstream", local: true })
  assert.equal(run().payload?.base, sha)
  assert.equal(run({ launch: { ...input.launch, repository: "other.example/fixture/website" } }).status, "blocked")
  assert.equal(run({ launch: { ...input.launch, observedSha } }).status, "recover")
  // A different matching remote cannot prove the selected origin/main.
  assert.equal(startupFixture(t, { remote: "upstream" }).run().status, "blocked")
})

test("Startup helper only accepts the first uninterrupted turn without outstanding requests", t => {
  const { input, run } = startupFixture(t)
  const preparing = { ...input.receipt, runId: null, status: "preparing" }
  assert.equal(run({ receipt: preparing }).status, "ready")
  for (const change of [
    { activeRunId: "replacement", latestRunId: "replacement", runCount: 2 },
    { runCount: undefined }, { activeRunId: undefined }, { latestRunId: undefined }, { latestRunId: "other" },
    { pendingRequestCount: 1 }, { pendingRequestCount: undefined }, { pendingQuestionRequestIds: ["question"] },
    { pendingBackgroundTasks: [{ kind: "subagent", taskId: "worker" }] }, { blockedOnThreadWait: true },
  ]) {
    const result = run({ receipt: preparing, thread: { ...input.thread, ...change } })
    assert.equal(result.status, "recover", JSON.stringify(change))
    assert.equal(result.lookup, "unread")
    assert.equal(result.payload, undefined)
  }
})

test("Startup helper validates the whole settings file, even with a task override", t => {
  const { run, configure, input } = startupFixture(t)
  const overrides = { maxReviewRounds: 4 }
  const reviewer = { provider: "claude", model: "chat", options: claude.options }
  configure(JSON.stringify({ maxReviewRounds: 2, models: { reviewer } }))
  assert.equal(run().payload.limit, 2)
  const result = run({ overrides })
  assert.equal(result.payload.limit, 4)
  assert.deepEqual(result.resolved.reviewer, { providerInstanceId: claude.instanceId, model: "chat", options: claude.options })
  configure('{"maxReviewRounds":20.0e-1}')
  assert.equal(run().payload.limit, 2)
  const rounded = JSON.stringify({ ...input, overrides }).replace('"maxReviewRounds":4', '"maxReviewRounds":1.9999999999999999')
  assert.equal(run(rounded).status, "blocked")
  for (const bad of ["{", "null", '{"models":[]}', '{"models":{"other":{}}}', '{"maxReviewRounds":2.1}',
    '{"maxReviewRounds":1.9999999999999999}', '{"maxReviewRounds":20000000000000001e-16}',
    '{"maxReviewRounds":1,"maxReviewRounds":2}', '{"models":{"reviewer":{"model":"a","mod\\u0065l":"b"}}}',
    '{"models":{"reviewer":{"provider":"claude"}}}', '{"models":{"implementer":{"options":{"bad":"private"}}}}',
    '{"models":{"reviewer":{"model":" "}}}', '{"models":{"reviewer":{"options":{"reasoningEffort":true}}}}']) {
    configure(bad)
    const decision = run({ overrides })
    assert.equal(decision.status, "blocked", bad)
    assert.equal(decision.lookup, "attempted")
    assert.doesNotMatch(JSON.stringify(decision), /private/)
    assert.equal(decision.payload, undefined)
  }
})

test("Startup helper preserves owners, prior effects, interruptions and controls", t => {
  const { input, run } = startupFixture(t)
  const owner = { ...run().payload, run: "prior", used: 1, implementer: "existing" }
  const store = [...input.store, { key: ownerKey, value: owner }]
  for (const changes of [{ store }, { store: [] }, { store: undefined }, { store: [...input.store, ownEntry] },
    { store: [ownEntry] }, { runs: [{ runId: "prior" }] }, { runs: undefined }, { work: "pending" },
    { receipt: { ...input.receipt, status: "interrupted" } }, { fresh: false }, { work: "unknown" },
    { receipt: { ...input.receipt, runId: "different" } },
    { thread: { ...input.thread, activeRunId: "resumed" } }]) {
    const result = run(changes)
    assert.equal(result.status, "recover", JSON.stringify(changes))
    assert.equal(result.lookup, "unread")
    assert.equal(result.payload, undefined)
  }
  for (const changes of [{ control: "pause" }, { control: "stop" },
    { store: [{ key: ownerKey, value: { ...owner, threadId: "other" } }] }]) {
    assert.equal(run(changes).status, "blocked")
  }
})

test("Startup helper requires current registration, attachment, settings, tracker and repository setup", t => {
  const { input, run, tree, sha, git } = startupFixture(t)
  const setup = { complete: true, required: ["cached dependency"], passed: [] }
  for (const changes of [{ setup }, { setup: undefined }, { registration: { ...input.registration, versions: [1, 2] } },
    { registration: { ...input.registration, sameServer: false } }, { active: claude }, { configured: undefined },
    { providers: [] }, { thread: { ...input.thread, model: "changed" } },
    { launch: { ...input.launch, repository: "other" } }, { base: { ...input.base, fromOrigin: false } },
    { attachment: { ...input.attachment, worktreePath: input.attachment.projectWorkspaceRoot } },
    { thread: { ...input.thread, branch: "other" } }, { tracker: { ...input.tracker, labels: ["Manual Testing"] } },
    { tracker: { ...input.tracker, deleted: true } }, { tracker: { ...input.tracker, labels: undefined } },
    { tracker: { ...input.tracker, status: "Started" } }, { brief: "" }, "invalid"]) {
    assert.equal(run(changes).status, "blocked", JSON.stringify(changes))
  }
  assert.equal(run({ setup: { ...setup, passed: setup.required } }).status, "ready")
  const changed = { launch: { ...input.launch, startFromOrigin: false, baseRef: "main", observedSha },
    base: { ref: "main", fromOrigin: false, sha } }
  assert.equal(run(changed).status, "recover")
  writeFileSync(join(tree, "local"), "preserve")
  assert.equal(run().status, "recover")
  assert.equal(git("-C", tree, "status", "--porcelain"), "?? local")
  git("-C", tree, "add", "local")
  assert.equal(run().status, "recover")
  git("-C", tree, "-c", "user.name=Test", "-c", "user.email=test@example.org", "commit", "-m", "setup")
  assert.equal(git("-C", tree, "status", "--porcelain"), "")
  assert.equal(run().status, "recover") // changed HEAD with a clean index
  writeFileSync(input.registration.file, "different")
  assert.equal(run().status, "blocked")
})

// One array per return to the orchestrator. Frozen offline comparison,
// not telemetry. All calls except the installed-copy helper are simulated.
test("Startup helper trace compares DEV-246 with direct full assignment", t => {
  const { run } = startupFixture(t)
  const checks = ["new directions", "Git", "tracker", "active settings", "checkpoint", "run"]
  const before = [
    ["skill", "repository", "issue", "comments", "planner", "configure", "thread", "attachment",
      "base", "capabilities", "registration", "prefix", "subject"],
    ["brief ID", "helper"], ["start", "show"], checks, ["readiness"],
    [...checks, "child result", "child settings"], ["assign", "settle"],
    [...checks, "team states"], ["refresh", "update", "verify"], ["full assignment"],
  ]
  const startup = readFileSync(new URL("startup.md", source), "utf8")
  function trace(prepare, changes) {
    const rounds = []
    let start
    for (const [, calls, condition] of rows(startup, "Batch")) {
      if (condition !== "both" && condition !== start) continue
      const batch = calls.split(/ [→+] /).flatMap(call => call === "current checks" ? checks : [call])
      rounds.push(batch)
      if (batch.includes("helper")) {
        const result = prepare(changes)
        if (result.status !== "ready") break
        start = result.start
      }
    }
    return rounds
  }
  const after = trace(run)
  const summarize = rounds => ({ rounds: rounds.length, calls: rounds.flat().length,
    readiness: rounds.findIndex(batch => batch.includes("readiness")) + 1 || null,
    implementation: rounds.findIndex(batch => batch.includes("full assignment")) + 1 })
  for (const [label, rounds] of [["DEV-246", before], ["direct", after]]) {
    t.diagnostic(label + " " + JSON.stringify(summarize(rounds)) + " " + rounds.map(r => r.join(", ")).join(" | "))
  }
  assert.deepEqual(summarize(before), { rounds: 10, calls: 45, readiness: 5, implementation: 10 })
  assert.deepEqual(after, [...before.slice(0, 3), [...checks, "team states"], ["full assignment"]])
  assert.deepEqual(summarize(after), { rounds: 5, calls: 25, readiness: null, implementation: 5 })
  for (const changes of [{ control: "stop" }, { work: "interrupted" }]) {
    assert.ok(!trace(run, changes).flat().includes("start"))
  }
  const excluded = startupFixture(t, { excluded: true })
  assert.equal(excluded.input.launch.request, request + ". Leave Linear unchanged.")
  const skipped = trace(excluded.run)
  assert.deepEqual(skipped, [...after.slice(0, 3), checks, ["full assignment"]])
})

// Use the skill's first-match tables. Host observations are fixtures. A task
// may have several runs and the same child may have a prior readiness result.
const dispatch = { key: "workflow/implement-1", taskId: "task-1", child: "worker", runId: "first" }
const activeRun = { runId: dispatch.runId, status: "running", startedAt: "2026-12-19T10:01:00Z" }

const nonblank = value => typeof value === "string" && value.trim().length > 0
function observeStart(reply, runs = [], activity = [], soleAttempt) {
  const exact = reply && ["key", "taskId", "child"].every(k => reply[k] === dispatch[k])
  const run = runs.find(r => reply?.runId && r.runId === reply.runId)
  const local = activity.filter(item => run && item.runId === run.runId &&
    [undefined, "local"].includes(item.visibility) &&
    [undefined, reply.child].includes(item.sourceThreadId) && !item.senderThreadId &&
    [undefined, null, "provider"].includes(item.creationSource))
  const output = local.some(item => item.type === "assistant_message" &&
    item.createdBy === "agent" && nonblank(item.text))
  const command = local.some(item => item.type === "command_execution" &&
    [undefined, null, "agent"].includes(item.createdBy) && [undefined, "completed"].includes(item.status) &&
    nonblank(item.commandInput) && nonblank(item.commandOutput))
  const dropped = run && soleAttempt?.runId === run.runId && soleAttempt.promptDropped === true
  const mismatch = (reply?.runId && reply.runId !== dispatch.runId) || (reply && !exact)
  return implementationStart(
    exact && "Exact dispatch",
    run && "Exact run",
    (mismatch || (dropped && (output || command))) && "Conflicting evidence",
    ["preparing", "queued", "starting"].includes(run?.status ?? reply?.status) && "Pre-start",
    dropped && "Proven never started",
    output && "Assistant output",
    command && "Command result",
  )
}

// T3 0.1.18 agentReadItem omits local visibility, same-thread source and completed status.
const replyItem = { type: "assistant_message", runId: dispatch.runId, text: "Checking my checkout", createdBy: "agent" }
const commandItem = { type: "command_execution", runId: dispatch.runId,
  commandInput: "git branch --show-current", commandOutput: "feature" }

test("Startup requires worker activity for the exact full dispatch even after a late acknowledgment", () => {
  const old = { ...activeRun, runId: "readiness", executedModel: "fixture" }
  assert.equal(observeStart(undefined, [old, activeRun], [replyItem]), "Reconcile")
  assert.equal(observeStart({ ...dispatch, runId: null }, [activeRun], [replyItem]), "Reconcile")
  for (const mismatch of [{ key: dispatch.key + "/readiness" }, { taskId: "old" },
    { child: "other" }, { runId: old.runId }]) {
    assert.equal(observeStart({ ...dispatch, ...mismatch }, [activeRun, old], [replyItem]), "Reconcile")
  }
  assert.equal(observeStart(dispatch, [activeRun], [replyItem]), "Confirm")
  assert.equal(observeStart(dispatch, [activeRun], [
    { ...replyItem, visibility: "local", sourceThreadId: dispatch.child, creationSource: "provider" },
  ]), "Confirm")
  assert.equal(observeStart(dispatch, [activeRun], [commandItem]), "Confirm")
})

test("Startup rejects empty, forwarded, inherited, synthetic and host-only activity", () => {
  const invalid = [
    { ...replyItem, type: "user_message", creationSource: "mcp" },
    { ...replyItem, type: "notification" }, { ...replyItem, type: "checkpoint" },
    { ...replyItem, createdBy: undefined },
    { ...replyItem, text: "" }, { ...replyItem, text: "   " }, { ...replyItem, text: null },
    { ...commandItem, commandOutput: undefined }, { ...commandItem, commandOutput: " " },
    { ...commandItem, commandInput: "" }, { ...commandItem, status: "pending" },
  ]
  for (const item of [replyItem, commandItem]) {
    invalid.push({ ...item, visibility: "synthetic" }, { ...item, visibility: "inherited" },
      { ...item, creationSource: "server" }, { ...item, sourceThreadId: "other" },
      { ...item, createdBy: "system" }, { ...item, senderThreadId: "parent" },
      { ...item, runId: "readiness" }, { ...item, runId: null })
  }
  for (const item of invalid) {
    assert.equal(observeStart(dispatch, [activeRun], [item]), "Reconcile", JSON.stringify(item))
  }
})

test("Startup never infers delivery from a dropped prompt's projected model", () => {
  // The thread read projects the model even for an undelivered Codex turn.
  // Only separate evidence that the sole attempt was dropped proves no start.
  const interrupted = { ...activeRun, status: "interrupted", executedModel: "gpt-6.3-astra",
    completedAt: "2026-12-19T10:01:01Z" }
  const dropped = { runId: dispatch.runId, promptDropped: true }
  const modelOnly = observeStart(dispatch, [interrupted])
  const neverStarted = observeStart(dispatch, [interrupted], [], dropped)
  const beforeInterruption = observeStart(dispatch, [interrupted], [replyItem])
  assert.equal(modelOnly, "Reconcile")
  assert.equal(neverStarted, "No start")
  assert.equal(beforeInterruption, "Confirm")
  assert.equal(observeStart(dispatch, [interrupted], [replyItem], dropped), "Reconcile")
  assert.equal(observeStart(dispatch, [interrupted], [], { ...dropped, runId: "other" }), "Reconcile")
  const write = result => transition(result === "Confirm" && "Confirmed start", "Unchanged pre-start", "Mapped")
  assert.deepEqual([modelOnly, neverStarted, beforeInterruption].map(write), ["Hold", "Hold", "Update"])
})

test("Startup distinguishes queued work, rejection, failure before execution and interruption after start", () => {
  for (const status of ["preparing", "queued", "starting"]) {
    assert.equal(observeStart({ ...dispatch, status, runId: null }), "Yield")
    assert.equal(observeStart(dispatch, [{ ...activeRun, status, startedAt: null }]), "Yield")
  }
  assert.equal(implementationStart("Confirmed no dispatch"), "No start")
  assert.equal(implementationStart("Exact dispatch", "Proven never started"), "No start")
  for (const status of ["running", "failed", "cancelled", "interrupted", "completed"]) {
    const ended = { ...activeRun, status }
    assert.equal(observeStart(dispatch, [ended]), "Reconcile")
    assert.equal(observeStart(dispatch, [{ ...ended, executedModel: "fixture" }]), "Reconcile")
    assert.equal(observeStart(dispatch, [ended], [replyItem]), "Confirm")
  }
})

test("Startup writes once only on a confirmed run with the original eligible status and authority", () => {
  const pending = ["Unchanged pre-start", "Mapped"]
  const confirmed = ["Confirmed start", ...pending]
  assert.equal(transition(...pending), "Hold")
  assert.equal(transition("Confirmed start", "Unchanged pre-start"), "Hold")
  assert.equal(transition(...confirmed), "Update")
  for (const [fact, action] of [
    ["Untracked", "Skip"], ["Writes excluded", "Skip"], ["Control hold", "Hold"],
    ["Changed", "Hold"], ["Ineligible", "Hold"], ["Started", "Preserve"], ["Verified", "Preserve"],
  ]) assert.equal(transition(...confirmed, fact), action, fact)
  for (const reason of ["Identity mismatch", "Manual Testing", "Archived", "Deleted", "Terminal"]) {
    assert.equal(eligibility(reason, "Complete active evidence"), "Stop")
  }
})

test("Startup recovery keeps an uncertain write pending and preserves a verified or concurrent transition", () => {
  const start = ["Confirmed start", "Mapped"]
  const pending = [...start, "Unchanged pre-start"]
  for (const observed of ["Unchanged pre-start", "Started", "Changed", "Ineligible"]) {
    assert.equal(transition(...start, "Unresolved write", observed), "Reconcile")
  }
  assert.equal(transition(...start, "Started", "Changed"), "Preserve")
  assert.equal(transition(...start, "Changed"), "Hold") // e.g. Backlog to Todo
  assert.deepEqual([
    transition(...pending), transition(...pending, "Unresolved write"),
    recoverWrite("Started"), transition(...pending, "Verified"),
  ], ["Update", "Reconcile", "Verify", "Preserve"])
  assert.equal(recoverWrite("Unchanged pre-start"), "Hold")
  assert.equal(recoverWrite("Unchanged pre-start", "Proven no effect"), "Hold")
  const rejected = ["Unchanged pre-start", "Proven no effect", "No outstanding request"]
  assert.equal(recoverWrite(...rejected), "Recheck")
  for (const gap of ["Changed", "Ineligible", "Missing evidence"]) {
    assert.equal(recoverWrite(...rejected, gap), "Hold")
  }
})

function batchDecision(facts, readback) {
  return dispatchDecision(...facts, isDeepStrictEqual(readback, [ownEntry]) && "Only own intent")
}

test("Independent planner inputs overlap, then only an exact readback launches in the second batch", async () => {
  const caller = attempt("first", new Map())
  const results = {}
  const actions = {
    Metadata: () => progress.get("backlog"),
    "Local Git": () => ({ heads: ["main"], worktrees: [{ path: "/source", branch: "main" }] }),
    "Remote Git": () => ["main", "test-70"],
    T3: () => preflight(["Implement command", "Explicit new thread"]).action,
    "Validate branch"() {
      assert.equal(results.Metadata, "Pre-start")
      assert.equal(results.T3, launch)
      assert.equal(workspaceEvidence({ ...results["Local Git"], remote: results["Remote Git"] }), "Clear workspace")
      return "Valid branch"
    },
    "Set intent"() {
      assert.equal(results["Validate branch"], "Valid branch")
      caller.publish()
    },
    "List prefix": () => caller.readPrefix().map(([key, value]) => ({ key, value })),
    "Check result": () => batchDecision([results.Metadata, "Authorized", "Clear workspace",
      results["Validate branch"]], results["List prefix"]),
    Launch() {
      assert.equal(results["Check result"], "Launch")
      return launchArgs(request, ...issue)
    },
  }
  for (const batch of batches) {
    for (const group of batch) {
      // Results become available only after the entire parallel group settles.
      const values = await Promise.all(group.map(step => actions[step]()))
      group.forEach((step, index) => { results[step] = values[index] })
    }
  }
  assert.deepEqual(batches, [
    [["Metadata", "Local Git", "Remote Git", "T3"]],
    [["Validate branch"], ["Set intent"], ["List prefix"], ["Check result"], ["Launch"]],
  ])
  assert.deepEqual(caller.calls, ["set", "list"])
  assert.deepEqual(results.Launch.workspaceStrategy, { type: "worktree", ...issue[2] })
})

test("Incomplete checks, missing or extra entries and altered intents exit the batch before launch", () => {
  const facts = ["Pre-start", "Authorized", "Clear workspace", "Valid branch"]
  for (const missing of facts) {
    assert.equal(batchDecision(facts.filter(fact => fact !== missing), [ownEntry]), "Reconcile", missing)
  }
  for (const result of [undefined, null, [], "truncated", [{ ...ownEntry, key: ownEntry.key + "-other" }],
    [{ ...ownEntry, value: { ...ownEntry.value, branch: "other" } }],
    [ownEntry, { key: ownerKey, value: { threadId: "owner" } }],
    [ownEntry, { key: ownerKey + "/intent/other", value: intentValue("other") }],
    [ownEntry, { key: ownerKey + "/intent/direct", value: { route: "associate" } }]]) {
    assert.equal(batchDecision(facts, result), "Reconcile")
  }
})

function attempt(planner, store, { type = "backlog", workspace = "Clear workspace",
  authorized = true, retired = new Set(), id = planner, unavailable,
  associate, history = new Map(), reuse = false, statusWrites = true } = {}) {
  const state = progress.get(type)
  const canPublish = authorized && (associate ? !reuse && ["Pre-start", "Started"].includes(state)
    : state === "Pre-start" && workspace === "Clear workspace")
  const intent = associate ? { planner, turn: origin.turn, route: "associate", task: associate.task,
    branch: associate.branch, original: associate.threadId ?? associate.pending } : intentValue(planner)
  const calls = []
  let published
  function command(index) {
    const [, action, path] = operations[index].match(/^t3 workflow store (set|list) "([^"]+)"/)
    calls.push(action)
    if (action === unavailable) return
    return path.replace("$key", ownerKey).replace("$attempt", id)
  }
  return {
    calls,
    publish() {
      if (!canPublish) return
      published = command(0)
      if (published) store.set(published, intent)
    },
    readPrefix() {
      const prefix = command(1)
      if (!prefix) return
      return [...store].filter(([key]) => key.startsWith(prefix))
    },
    check() {
      if (!state || state === "Stop") return "Stop"
      const facts = [state, workspace, authorized && "Authorized"]
      if (canPublish && !published) return linearDecision("Store unavailable", ...facts)
      const entries = this.readPrefix()
      if (!entries) return linearDecision("Store unavailable", ...facts)
      const mine = entries.find(([key]) => key === published)
      if (canPublish && !isDeepStrictEqual(mine?.[1], intent)) facts.push("Uncertain")
      const active = entries.filter(([key]) => key.startsWith(ownerKey + "/intent/") && !retired.has(key))
      const record = entries.find(([key]) => key === ownerKey)?.[1]
      const claims = active.filter(([, entry]) => entry.route === "associate")
      if (associate || claims.length) {
        const competing = active.some(([key, entry]) => key !== published && entry.route !== "associate")
        const result = resolveAssociation(claims, history, associate, record, competing, facts)
        if (result.action === "Confirm") {
          history.set(id, { owner: associate, uuid: tracker.uuid, start: statusWrites ? "pending" : "user-skipped" })
        }
        this.owner = result.owner
        return result.action
      }
      if (active.some(([key]) => key !== published)) facts.push("Pending")
      else if (mine) facts.push("Sole intent")
      if (record) facts.push(record.project === projectId && record.task === tracker.uuid && record.threadId
        ? "Verified owner" : "Conflict")
      return linearDecision(...facts)
    },
  }
}

// The ordinary lookup sees only the UUID prefix. Confirmations and the
// original binding come from the named T3 receipt, never a project scan.
function resolveAssociation(claims, history, request, checkpoint, competing, facts) {
  if (checkpoint) facts.push("Conflict")
  if (competing) facts.push("Rival creation")
  if (request) facts.push("Association request")
  let owner = request
  const first = claims[0]?.[1]
  for (const [path, claim] of claims) {
    if (!claim.original || !claim.planner || !claim.turn) facts.push("Uncertain")
    const receipt = history.get(path.split("/").at(-1))
    if (receipt) {
      if (receipt.uuid !== tracker.uuid) facts.push("Conflict")
      owner ??= receipt.owner
      if (owner?.base !== receipt.owner.base || owner?.threadId !== receipt.owner.threadId) facts.push("Conflict")
      facts.push("Confirmed")
    }
    if (claim.task !== first.task || claim.branch !== first.branch || claim.original !== first.original) {
      facts.push("Conflict")
    }
  }
  if (first && owner) {
    if (owner.project !== projectId || first.task !== owner.task || first.branch !== owner.branch ||
        (first.original !== owner.threadId && first.original !== owner.pending)) facts.push("Conflict")
    else facts.push("Exact readback", owner.threadId && owner.base ? "Verified binding" : "Direct pending")
  }
  const action = associationDecision(...facts)
  return { action, owner: action === "Return owner" ? owner : undefined }
}

test("A fresh Linear launch uses one scoped owner lookup, including in Backlog", () => {
  for (const type of ["triage", "backlog", "unstarted"]) {
    const store = new Map([[ownerKey + "-other", {}], [ownerKey.replace(projectId, "another"), {}]])
    const caller = attempt("first", store, { type })
    caller.publish()
    assert.equal(caller.check(), "Launch")
    assert.deepEqual(caller.calls, ["set", "list"])
    assert.deepEqual(store.get("mstack/v1/fixture/synthetic-uuid/intent/first"), intentValue("first"))
  }
})

const directOwner = { project: projectId, task: "direct-1", threadId: "original", branch: "add-dao",
  base: observedSha, run: "existing", implementer: "same" }
const directKey = "mstack/v1/fixture/direct-1"
const unchecked = ["Existing direct key", "Selected tracker", "Association unchecked"]

test("Adding a Backlog tracker to existing direct work keeps its original owner on a Linear repeat", () => {
  const store = new Map([[directKey, { ...directOwner }]])
  const history = new Map()
  assert.equal(decide(...unchecked, "Owner elsewhere", "Existing run"), "Check association")
  const selection = attempt("attach", store, { associate: directOwner, history, statusWrites: false })
  selection.publish()
  assert.equal(selection.check(), "Confirm")
  assert.equal(decide("Owner elsewhere", "Existing run"), "Return owner")
  const repeat = attempt("other", store, { history, workspace: workspaceEvidence({ heads: ["add-dao"] }) })
  repeat.publish()
  assert.equal(repeat.check(), "Return owner")
  assert.deepEqual(repeat.calls, ["set", "list"])
  assert.deepEqual(repeat.owner, directOwner)
  assert.equal(store.has(ownerKey), false)
  assert.deepEqual(store.get(directKey), directOwner)
  assert.equal(history.get("attach").start, "user-skipped")
})

test("A resume reuses a confirmed association and preserves the original direct key", () => {
  assert.equal(orchestratorTitle({ shortTitle: "Add DAO" }), "mStack · Add DAO")
  assert.equal(decide(...unchecked, "Existing run", "Verified destination"), "Check association")
  const store = new Map([[directKey, { ...directOwner }]])
  const history = new Map()
  const selection = attempt("first", store, { associate: directOwner, history, type: "started" })
  selection.publish()
  assert.equal(selection.check(), "Confirm")
  for (const associate of [directOwner, undefined]) {
    const resume = attempt("resume", store, { associate, history, reuse: true, type: "started" })
    resume.publish()
    assert.equal(resume.check(), "Return owner")
    assert.deepEqual(resume.owner, directOwner)
    assert.deepEqual(resume.calls, ["list"])
  }
  assert.equal(decide("Existing run", "Verified destination"), "Recover")
  assert.equal(orchestratorTitle({ tracker, shortTitle: "Add DAO" }), "mStack · TEST-7")
  assert.equal(store.size, 2)
})

test("A lost association reply blocks a second launch until recovery verifies the original attempt", () => {
  const store = new Map()
  const selection = attempt("attach", store, { associate: directOwner, unavailable: "list" })
  selection.publish()
  assert.equal(selection.check(), "Stop")
  const repeat = attempt("repeat", store)
  repeat.publish()
  assert.equal(repeat.check(), "Reconcile")
  const retired = new Set([ownerKey + "/intent/repeat"]) // verified withdrawal without dispatch
  const blocked = attempt("attach", store, { associate: directOwner, authorized: false, reuse: true, retired })
  assert.equal(blocked.check(), "Reconcile")
  const recovery = attempt("attach", store, { associate: directOwner, reuse: true, retired })
  assert.equal(recovery.check(), "Confirm")
  assert.deepEqual(recovery.calls, ["list"])
  assert.equal(store.size, 2)
})

test("An association with an in-flight direct attempt follows its receipt without dispatching again", () => {
  assert.equal(decide(...unchecked, "Earlier pending intent"), "Check association")
  const store = new Map(), history = new Map()
  const pending = { project: projectId, task: directOwner.task, branch: directOwner.branch, pending: "dispatch" }
  const selection = attempt("attach", store, { associate: pending })
  selection.publish()
  assert.equal(selection.check(), "Wait")
  const bound = { ...directOwner, pending: "dispatch" }
  const recovery = attempt("attach", store, { associate: bound, history, reuse: true })
  assert.equal(recovery.check(), "Confirm")
  const repeat = attempt("other", store, { history })
  repeat.publish()
  assert.equal(repeat.check(), "Return owner")
  assert.deepEqual(repeat.owner, bound)
})

test("A concurrent association and Linear launch cannot both proceed", () => {
  for (const order of ["aAbB", "abAB", "abBA", "bBaA", "baBA", "baAB"]) {
    const store = new Map(), history = new Map()
    const association = attempt("a", store, { associate: directOwner, history })
    const creation = attempt("b", store, { history })
    const actions = {}
    for (const event of order) {
      if (event === "a") association.publish()
      if (event === "b") creation.publish()
      if (event === "A") actions.associate = association.check()
      if (event === "B") actions.create = creation.check()
    }
    const expected = order === "aAbB" ? { associate: "Confirm", create: "Return owner" }
      : order === "bBaA" ? { associate: "Wait", create: "Launch" }
      : { associate: "Wait", create: "Reconcile" }
    assert.deepEqual(actions, expected, order)
  }
})

test("Two distinct direct owners or a conflicting UUID checkpoint hold the association", () => {
  const store = new Map()
  const one = attempt("one", store, { associate: directOwner })
  const two = attempt("two", store, { associate: { ...directOwner, threadId: "other", task: "direct-2" } })
  one.publish()
  two.publish()
  assert.equal(one.check(), "Stop")
  assert.equal(two.check(), "Stop")
  assert.equal(attempt("repeat", store, { type: "started" }).check(), "Stop")
  assert.equal(store.size, 2)

  const checkpoint = { project: projectId, task: tracker.uuid, threadId: "linear", base: observedSha }
  const claimed = new Map([[ownerKey, { ...checkpoint }]])
  const late = attempt("late", claimed, { associate: directOwner })
  late.publish()
  assert.equal(late.check(), "Stop")
  assert.deepEqual(claimed.get(ownerKey), checkpoint)
})

test("Terminal and unrecognized categories never publish an intent", () => {
  for (const type of ["completed", "canceled", "duplicate", "unknown", "Unknown or inconsistent"]) {
    const caller = attempt("first", new Map(), { type })
    caller.publish()
    assert.equal(caller.check(), "Stop")
    assert.deepEqual(caller.calls, [])
  }
})

test("In Progress and later Started work needs an owner even with a clear checkout", () => {
  const store = new Map()
  const caller = attempt("second", store, { type: "started" })
  caller.publish()
  assert.equal(caller.check(), "Reconcile")
  assert.deepEqual(caller.calls, ["list"])
  const owner = { project: projectId, task: tracker.uuid, threadId: "renamed", base: observedSha }
  store.set(ownerKey, owner)
  for (const type of ["started", "backlog"]) {
    const repeat = attempt("repeat", store, { type })
    repeat.publish()
    assert.equal(repeat.check(), "Return owner")
    assert.deepEqual(store.get(ownerKey), owner)
  }
  store.set(ownerKey, { ...owner, project: "other" })
  assert.equal(attempt("second", store, { type: "started" }).check(), "Stop")
})

// This fixture repository puts the issue at the start of the branch or
// after "feature/". The worktree folder can also identify a detached tree.
function workspaceEvidence({ worktrees = [], heads = [], remote = [] }) {
  const associated = name => /^(?:feature\/)?test-7(?:[-/]|$)/i.test(name)
  const branch = "feature/test-7-repair"
  if (worktrees.some(tree => associated(tree.branch) || associated(tree.path.split("/").at(-1)))) {
    return "Issue worktree"
  }
  if (!heads || !remote) return "Uncertain"
  const collision = ref => ref === branch || ref.startsWith(branch + "/") || branch.startsWith(ref + "/")
  if (heads.some(collision)) return "Local collision"
  if (remote.some(collision)) return "Remote collision"
  if ([...heads, ...remote].some(associated)) return "Issue branch"
  return "Clear workspace"
}

test("Worktree, local or live remote issue matches require resolution before creation", () => {
  for (const input of [
    { worktrees: [{ path: "/checkout", branch: "test-7-previous-title" }] },
    { worktrees: [{ path: "/work/test-7-repair", branch: null }] },
    { heads: ["test-7"] }, { remote: ["feature/TEST-7-previous-title"] },
    { remote: ["feature/test-7-repair"] }, { remote: ["feature/test-7-repair/nested"] },
    { remote: ["feature"] }, { remote: null }, { heads: null },
    { heads: ["feature"] }, { heads: ["feature/test-7-repair"] }, { heads: ["feature/test-7-repair/sub"] },
  ]) {
    const caller = attempt("second", new Map(), { workspace: workspaceEvidence(input) })
    caller.publish()
    assert.equal(caller.check(), "Reconcile", JSON.stringify(input))
    assert.deepEqual(caller.calls, ["list"])
  }
  const unrelated = workspaceEvidence({ heads: ["test-70"], remote: ["test-2-mentions-test-7"] })
  const fresh = attempt("first", new Map(), { workspace: unrelated })
  fresh.publish()
  assert.equal(fresh.check(), "Launch")
})

test("Missing launch or automatic setup authority prevents intent publication", () => {
  const denied = attempt("first", new Map(), { authorized: false })
  denied.publish()
  assert.equal(denied.check(), "Stop")
  assert.deepEqual(denied.calls, ["list"])
})

test("Unavailable Workflow store blocks tracked creation before launch", () => {
  for (const unavailable of ["set", "list"]) {
    const store = new Map()
    const caller = attempt("first", store, { unavailable })
    caller.publish()
    assert.equal(caller.check(), "Stop")
    assert.deepEqual(caller.calls, unavailable === "set" ? ["set"] : ["set", "list"])
    assert.equal(store.size, unavailable === "set" ? 0 : 1)
  }
  const started = attempt("repeat", new Map(), { type: "started", unavailable: "list" })
  assert.equal(started.check(), "Stop")
  assert.deepEqual(started.calls, ["list"])
})

test("Missing readback and unresolved effects block a fresh launch", () => {
  const store = new Map()
  const first = attempt("first", store)
  first.publish()
  store.clear() // Wrong server or lost store write.
  assert.equal(first.check(), "Reconcile")
  for (const guard of ["Uncertain", "Pending", "Issue branch", "Issue worktree", "Remote collision", "Started", "Conflict"]) {
    assert.notEqual(linearDecision("Pre-start", "Sole intent", "Clear workspace", "Authorized", guard), "Launch")
  }
})

test("All interleavings of two callers before any checkout or Workflow preserve at most one dispatch", () => {
  // Lowercase publishes an attempt, uppercase reads the shared prefix.
  for (const order of ["aAbB", "abAB", "abBA", "bBaA", "baBA", "baAB"]) {
    const store = new Map()
    const callers = { a: attempt("a", store), b: attempt("b", store) }
    const actions = []
    for (const event of order) {
      const caller = callers[event.toLowerCase()]
      if (event === event.toLowerCase()) caller.publish()
      else actions.push(caller.check())
    }
    assert.equal(store.size, 2)
    assert.deepEqual(actions, order[1] === order[0].toUpperCase() ? ["Launch", "Wait"] : ["Wait", "Wait"], order)
  }
})

test("A lost acknowledgment keeps a pending owner through preparation, then reuses its run and base", () => {
  const store = new Map()
  const effects = { threads: [], worktrees: [], runs: [], workers: [] }
  function dispatch(caller) {
    caller.publish()
    const result = caller.check()
    if (result !== "Launch") return result
    effects.threads.push(receipt.threadId)
    effects.worktrees.push(launchArgs(request, ...issue).workspaceStrategy.branch)
    return launchResult(undefined)
  }
  assert.equal(dispatch(attempt("a", store)), "Reconcile")
  assert.equal(dispatch(attempt("b", store)), "Wait")
  assert.equal(linearDecision("Pending", "Verified owner"), "Return owner")
  const owner = { project: projectId, task: tracker.uuid, threadId: receipt.threadId, base: observedSha }
  for (const phase of ["prepared", "lost Workflow reply", "resumed"]) {
    const action = decide("Verified destination", ...(store.has(ownerKey) ? ["Existing run"] : []))
    if (action === start) {
      store.set(ownerKey, { ...owner, run: "one", implementer: "same" })
      effects.runs.push("one")
      effects.workers.push("same")
    } else assert.equal(action, "Recover", phase)
    const repeat = attempt(phase, store, { workspace: "Issue worktree" })
    assert.equal(dispatch(repeat), "Return owner")
    assert.equal(store.get(ownerKey).base, observedSha)
  }
  assert.deepEqual(effects, { threads: ["new"], worktrees: ["test-7-fix-login"], runs: ["one"], workers: ["same"] })
})

test("A failed dispatch leaves a persistent intent until proven to have had no effect", () => {
  const store = new Map()
  const retired = new Set()
  const failed = attempt("failed", store)
  failed.publish()
  assert.equal(failed.check(), "Launch")
  assert.equal(launchDecision("Failed or interrupted"), "Report failure")
  assert.equal(priorIntent("Settled", "Partial effects"), "Partial binding")
  assert.equal(attempt("repeat", store, { type: "started" }).check(), "Wait")
  assert.equal(priorIntent("Settled", "No effects"), "Retire")
  retired.add(ownerKey + "/intent/failed")
  const fresh = attempt("failed", store, { retired, id: "fresh" })
  fresh.publish()
  assert.equal(fresh.check(), "Launch")
  assert.equal(store.size, 2)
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

test("A later planner sees an earlier active intent even with the same client request ID", () => {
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

test("A blocked review permits only a conditional draft handoff", () => {
  const outcomes = readFileSync(new URL("outcomes.md", source), "utf8")
  const deliver = decisions(outcomes.split("## Draft after a blocked review")[1])
  const eligible = ["Verified current independent review", "Only deferred acceptance", "Draft authorized"]
  assert.equal(deliver(...eligible), "file-pr draft")
  for (const missing of eligible) {
    assert.equal(deliver(...eligible.filter(fact => fact !== missing)), "Hold", missing)
  }
  for (const blocker of ["Paused or stopped", "Publication condition unmet or unknown",
    "Defect, dispute, failed check or other gap"]) {
    assert.equal(deliver(...eligible, blocker), "Hold", blocker)
  }
})

test("Running, resolving and merging a PR have distinct stopping points", () => {
  const skill = readFileSync(new URL("../../resolve-pr/SKILL.md", source), "utf8")
  const route = new Map(rows(skill, "Request").map(([request, ...steps]) => [request, steps]))
  assert.deepEqual(route.get("Run this PR for me"), ["Launch for inspection", "Inspection instructions"])
  assert.deepEqual(route.get("Assess"), ["Inspect evidence", "Readiness and gaps"])
  assert.deepEqual(route.get("Resolve"), ["Complete missing work", "Same PR handoff"])
  assert.deepEqual(route.get("Resolve and merge"), ["Complete missing work", "merge-pr"])
  assert.deepEqual(route.get("Merge"), ["merge-pr directly", "Merge workflow"])
})

test("A claim or old review cannot verify review of the published content", () => {
  const classify = decisions(readFileSync(new URL("../../file-pr/SKILL.md", source), "utf8"))
  const record = "Actual independent review record"
  assert.equal(classify(), "Unknown")
  assert.equal(classify("Review claimed or record lacks a matching snapshot"), "Reported")
  assert.equal(classify(record, "Matching snapshot"), "Verified")
  assert.equal(classify(record, "Matching snapshot", "Superseded scope or content"), "Stale")
})

const evidence = readFileSync(new URL("../../merge-pr/references/evidence.md", source), "utf8")
const resolve = decisions(evidence)
const assessMerge = decisions(evidence, 2)

test("Resolution fills only the evidence gap and merge alone blocks on it", () => {
  for (const assess of [resolve, assessMerge]) {
    assert.equal(assess("Applicable pass"), "Reuse")
  }
  for (const [gap, action] of [
    ["Required combined result missing", "reconcile-branch"],
    ["Conflict or required target update", "reconcile-branch"],
    ["Missing personal acceptance", "Await the user"],
    ["Missing or reported-only independent review or approval", "Review within budget"],
    ["Missing or stale required test", "Check affected behavior"],
    ["Unknown", "Report gap"],
  ]) {
    assert.equal(resolve(gap), action)
    assert.equal(assessMerge(gap), "Block")
  }
  // An applicable source check cannot settle a new combined requirement.
  assert.equal(resolve("Applicable pass", "Required combined result missing"), "reconcile-branch")
  assert.equal(assessMerge("Applicable pass", "Required combined result missing"), "Block")
})

const mergeSkill = readFileSync(new URL("../../merge-pr/SKILL.md", source), "utf8")
const merge = decisions(mergeSkill)
const replies = new Map(rows(mergeSkill, "Reply").flatMap(([reply, ...steps]) =>
  reply.split(", ").map(answer => [answer, steps])))

test("A yes on draft #82 reuses unit tests and finishes only the missing CSV import", () => {
  const unit = "Applicable pass"
  const csv = "Missing or stale required test"
  assert.equal(assessMerge(unit), "Reuse")
  assert.equal(assessMerge(csv), "Block")
  assert.equal(merge("Draft", "Missing required result"), "Offer")
  assert.deepEqual(replies.get("Yes"), ["resolve-pr for offered steps only", "Recheck merge gates"])
  assert.equal(resolve(unit), "Reuse")
  assert.equal(resolve(csv), "Check affected behavior")
  assert.equal(merge("Required check failed", "Draft"), "Block")
  assert.equal(merge("Draft"), "Offer")
  assert.equal(merge("Missing required result"), "Offer")
  assert.equal(merge("Gates satisfied"), "Guarded merge")
})

test("A narrower or unanswered offer cannot continue to PR updates or merge", () => {
  assert.deepEqual(replies.get("Run the check only"),
    ["resolve-pr for named check only", "Report locally and stop"])
  for (const reply of ["No", "Pause", "No reply"]) {
    assert.deepEqual(replies.get(reply), ["None", "Leave PR untouched"], reply)
  }
})

test("Movement before work or submission invalidates the previous decision", () => {
  for (const prior of ["Draft", "Missing required result", "Gates satisfied"]) {
    assert.equal(merge(prior, "Head or base changed"), "Reassess")
  }
  assert.equal(assessMerge("Applicable pass", "Missing or stale required test"), "Block")
  assert.equal(merge("Requested changes, blocking finding or incompatible content", "Draft"), "Block")
})

test("Assessment, pending forge gates and accepted submissions bypass the offer", () => {
  assert.equal(merge("Assessment only", "Draft", "Missing required result"), "Report")
  assert.equal(merge("Pending required checks or reviews"), "Monitor")
  assert.equal(merge("Queue or auto-merge accepted"), "Monitor")
  assert.equal(merge("Closed without merge", "Draft"), "Stop")
  assert.equal(merge("Already merged", "Missing required result"), "Verify")
})

const cleanup = decisions(readFileSync(new URL("../../merge-pr/references/local-cleanup.md", source), "utf8"))

test("Verified merge cleanup resumes at the first remaining resource and stops on uncertainty", () => {
  const remaining = ["Worktree present", "Branch present", "Tracking ref present"]
  for (const action of ["Remove worktree", "Delete branch", "Check remote"]) {
    assert.equal(cleanup(...remaining, "Unsafe or uncertain"), "Preserve")
    assert.equal(cleanup(...remaining), action)
    remaining.shift()
  }
  assert.equal(cleanup(...remaining), "Done")
  assert.equal(cleanup("Branch present", "Unsafe or uncertain"), "Preserve")
})
