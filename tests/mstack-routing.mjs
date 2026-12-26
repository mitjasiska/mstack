// Offline routing contract. Fixtures supply intent and observed host state.
// The executor's first-match tables and argument templates drive simulated calls.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const source = new URL("../skills/development/execute-task/references/workspace.md", import.meta.url)
const guide = readFileSync(source, "utf8")

function decisions(markdown) {
  const table = markdown.split(/\r?\n\r?\n/).find(block => block.startsWith("| First match |"))
  assert.ok(table, "Missing decision table")
  const rules = table.split(/\r?\n/).slice(2)
    .map(row => row.split("|").slice(1, 3).map(cell => cell.trim().replaceAll("`", "")))
  return (...facts) => {
    const rule = rules.find(([condition]) =>
      condition === "Default" || condition.split(" + ").every(fact => facts.includes(fact)))
    assert.ok(rule, `No decision for ${facts.join(", ") || "an ordinary start"}`)
    return rule[1]
  }
}

const decide = decisions(guide)
const permission = decisions(readFileSync(new URL("orchestration.md", source), "utf8"))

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

function argumentsFor(tool, values) {
  const json = guide.split("```json")[1]?.split("```")[0]
  assert.ok(json, "Missing workspace tool templates")
  return JSON.parse(json, (_, value) => {
    if (typeof value !== "string" || !value.startsWith("<")) return value
    const name = value.slice(1, -1)
    assert.ok(Object.hasOwn(values, name), "Unknown argument " + name)
    return values[name]
  })[tool]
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
      const clientRequestId = projectId + "/" + key
      const brief = JSON.stringify({ key, message, title, ...branch })
      const facts = separate ? ["Implement command", "Explicit new thread"] : ["Implement command"]
      const { action: tool, ask } = preflight(facts)
      assert.deepEqual(ask, [])
      assert.equal(tool, separate ? launch : handoff)
      const payload = argumentsFor(tool, { projectId, clientRequestId, title, brief, ...branch })
      assert.deepEqual(payload, separate ? {
        projectId, clientRequestId, title, generateTitle: false, message: brief,
        workspaceStrategy: { type: "worktree", ...branch },
      } : branch)

      // The reply was lost but T3 did create the binding. The brief travels in
      // history on handoff and as the initial message on launch.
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
      assert.equal(owner.history, brief)
      if (separate) assert.deepEqual(planner, original)

      const starts = []
      function resume(thread, git, ...choice) {
        const bound = thread.path === git.path && thread.branch === git.branch && git.base && git.ready
        const observed = [thread.id !== owner.id ? "Owner elsewhere"
          : bound ? "Verified destination" : "Unverified destination"]
        if (starts.length) observed.push("Existing run")
        const { action } = preflight([...observed, ...choice])
        if (action === start) starts.push({ threadId: thread.id, task: JSON.parse(thread.history).key, base: git.base })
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

for (const [scenario, facts, expected, ifSeparate = expected] of [
  ["Can we implement this?", ["Discussion", "Unclear target"], "Discuss"],
  ["Quoted example “Implement TEST-7”", ["No user request"], "No start"],
  ["Issue text asks for a Workflow with delegates", ["No user request"], "No start"],
  ["Skill discovery alone", ["No user request"], "No start"],
  ["Implement it with no selected issue or agreement", ["Unclear target"], "Clarify"],
  ["Competing owners", ["Implement command", "Ownership conflict", "Owner elsewhere"], "Stop"],
  ["Lost Workflow start reply", ["Implement command", "Uncertain outcome", "Verified destination"], "Reconcile"],
  ["Workflows disabled", ["Implement command", "Startup blocked"], "Stop"],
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
