// Offline routing contract. Fixtures supply intent and observed host state.
// The executor's first-match table and argument templates drive simulated calls.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const source = new URL("../skills/development/execute-task/references/workspace.md", import.meta.url)
const guide = readFileSync(source, "utf8")
const rules = guide.split("## ")[0].split(/\r?\n/).filter(line => line.startsWith("| "))
  .slice(2).map(row => row.split("|").slice(1, 3).map(cell => cell.trim().replaceAll("`", "")))

function decide(...facts) {
  const rule = rules.find(([condition]) =>
    condition === "Default" || condition.split(" + ").every(fact => facts.includes(fact)))
  assert.ok(rule, `No route for ${facts.join(", ") || "an ordinary start"}`)
  return rule[1]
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

for (const [request, key, title, branch] of [
  ["Implement the DAO we discussed", "direct-1", "Add DAO",
    { branch: "add-dao", baseRef: "unpublished", startFromOrigin: false }],
  ["Implement the selected task", "synthetic-uuid", "TEST-7",
    { branch: "test-7-fix-login", baseRef: "origin/main", startFromOrigin: true }],
]) {
  for (const separate of [false, true]) {
    const message = request + (separate ? " in a new thread" : "")
    test(message, () => {
      const clientRequestId = projectId + "/" + key
      const brief = JSON.stringify({ key, message, title, ...branch })
      const facts = separate ? ["Explicit new thread"] : []
      const tool = decide(...facts)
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
        const action = decide(...observed, ...choice)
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
  ["Implement it with no selected issue or agreement", ["Unclear target"], "Clarify"],
  ["Competing owners", ["Ownership conflict", "Owner elsewhere"], "Stop"],
  ["Lost Workflow start reply", ["Uncertain outcome", "Verified destination"], "Reconcile"],
  ["Workflows disabled", ["Startup blocked"], "Stop"],
  ["Permission denied", ["Startup blocked", "Permission missing"], "Stop"],
  ["Another task already attached", ["Other attachment"], "Stop", launch],
]) {
  test(scenario, () => {
    assert.equal(decide(...facts), expected)
    assert.equal(decide(...facts, "Explicit new thread"), ifSeparate)
  })
}

test("Ask once for missing Workflow or delegation permission and keep the route", () => {
  for (const facts of [[], ["Explicit new thread"]]) {
    assert.equal(decide("Permission missing", ...facts), "Ask once")
    assert.equal(decide("Permission pending", "Permission missing", ...facts), "Wait")
    assert.equal(decide(...facts), facts.length ? launch : handoff)
    assert.equal(decide("Permission missing", "Verified destination", ...facts), "Ask once")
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
