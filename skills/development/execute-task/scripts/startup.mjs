// Fresh Linear destination only. Read one host observation on stdin, emit one decision.
import { execFileSync } from "node:child_process"
import { readFileSync, realpathSync } from "node:fs"
import { homedir } from "node:os"
import { isAbsolute, join } from "node:path"
import { fileURLToPath } from "node:url"
import { isDeepStrictEqual as equal } from "node:util"

const record = x => x !== null && typeof x === "object" && !Array.isArray(x)
const text = x => typeof x === "string" && x.trim().length > 0
const sha = x => text(x) && /^[a-f0-9]{40}([a-f0-9]{24})?$/.test(x)
const roles = ["implementer", "reviewer", "reconciler"]

function check(ok, reason, status = "blocked") {
  if (!ok) throw { status, reason }
}

// JSON.parse validates the grammar but discards earlier duplicate members.
// Count object members before and after parsing, including escaped key spellings.
function parse(bytes, source) {
  try {
    const json = new TextDecoder("utf-8", { fatal: true }).decode(bytes)
    let members = 0
    const result = JSON.parse(json, (key, value, context) => {
      if (record(value)) members += Object.keys(value).length
      // A fraction can round to a safe integer. Check the original digits
      // to the right of the decimal point after applying the exponent.
      if (key === "maxReviewRounds" && Number.isSafeInteger(value)) {
        const [mantissa, exponent = 0] = context.source.split(/[eE]/)
        const places = (mantissa.split(".")[1]?.length ?? 0) - Number(exponent)
        if (places > 0 && /[1-9]/.test(mantissa.replace(".", "").slice(-places))) return NaN
      }
      return value
    })
    for (const token of json.matchAll(/"(?:\\.|[^"\\])*"(\s*:)?/g)) {
      if (token[1]) members--
    }
    if (!members) return result
  } catch {
    check(false, source + ": invalid JSON")
  }
  check(false, source + ": duplicate field")
}

function settings(value, source) {
  const valid = (obj, fields) => record(obj) && Object.keys(obj).every(k => fields.includes(k))
  check(valid(value, ["models", "maxReviewRounds"]), source + ": expected models or maxReviewRounds")
  const { models = {}, maxReviewRounds = 1 } = value
  check(Number.isSafeInteger(maxReviewRounds) && maxReviewRounds > 0, source + ": invalid maxReviewRounds")
  check(valid(models, roles), source + ": invalid models or unknown role")
  for (const [role, choice] of Object.entries(models)) {
    check(valid(choice, ["provider", "model", "options"]) &&
      (!("provider" in choice) || text(choice.provider)) && (!("model" in choice) || text(choice.model)) &&
      (!("options" in choice) || record(choice.options) && Object.entries(choice.options)
        .every(([id, v]) => text(id) && (text(v) || typeof v === "boolean"))), source + ": invalid " + role)
  }
  return value
}

const config = "~/.mstack/config.json"
let lookup = "unread"
function personalSettings() {
  lookup = "attempted"
  let bytes
  try {
    bytes = readFileSync(join(homedir(), ".mstack", "config.json"))
  } catch (error) {
    if (error.code === "ENOENT") return null
    check(false, config + ": cannot read")
  }
  return settings(parse(bytes, config), config)
}

function select(previous, choice, providers, role) {
  const name = choice.provider ?? previous.providerInstanceId
  const exact = providers.filter(p => p.providerInstanceId === name)
  const matches = exact.length ? exact : providers.filter(p => p.driverKind === name || p.displayName === name)
  const [provider] = matches
  check(matches.length === 1 && text(provider.providerInstanceId) && provider.canRunChildTask === true,
    role + ": unavailable or ambiguous provider")
  const { providerInstanceId } = provider
  const switched = providerInstanceId !== previous.providerInstanceId
  const model = choice.model ?? (switched ? undefined : previous.model)
  const models = provider.models.filter(m => m.id === model)
  check(text(model) && models.length === 1, role + ": missing or unsupported model")
  const supports = ([id, value]) => models[0].options?.some(o =>
    o.id === id && Array.isArray(o.values) && o.values.includes(value))
  const clear = switched || choice.options && !Object.keys(choice.options).length
  const inherited = clear ? {} : model === previous.model ? previous.options :
    Object.fromEntries(Object.entries(previous.options).filter(supports))
  const options = { ...inherited, ...choice.options }
  check(Object.entries(options).every(supports), role + ": unsupported option")
  return { providerInstanceId, model, options }
}

function targets({ launch, receipt, thread, active, configured, providers, overrides = {} }) {
  const { instanceId, model, options } = launch.starting
  check(thread.providerInstanceId === instanceId && thread.model === model, "thread selection changed")
  for (const current of [receipt.modelSelection, active, configured]) {
    const values = current?.options
    const map = Array.isArray(values) ? Object.fromEntries(values.map(o => [o.id, o.value])) : values
    check(text(instanceId) && text(model) && record(options) && current?.instanceId === instanceId &&
      current.model === model && equal(map, options) && (!Array.isArray(values) || values.length === Object.keys(map).length),
      "missing or changed launch, active or configured settings")
  }
  settings(overrides, "task")
  const start = { providerInstanceId: instanceId, model, options }
  select(start, {}, providers, "starting selection")
  const personal = personalSettings()
  const resolved = {}
  for (const role of roles) {
    let target = start
    for (const layer of [personal, overrides]) {
      const source = layer === personal ? config : "task"
      if (layer?.models?.[role]) target = select(target, layer.models[role], providers, source + " " + role)
    }
    if (target.providerInstanceId !== instanceId) {
      check(providers.find(p => p.providerInstanceId === target.providerInstanceId).canRunCrossProviderChildTask === true,
        role + ": cross-provider delegation unavailable")
    }
    resolved[role] = target
  }
  return { personal, resolved, limit: overrides.maxReviewRounds ?? personal?.maxReviewRounds ?? 1 }
}

function git(...args) {
  try {
    return execFileSync("git", ["--no-optional-locks", "-c", "core.fsmonitor=false", ...args],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, GIT_NO_LAZY_FETCH: "1" } }).trimEnd()
  } catch {
    check(false, "Git evidence unavailable: " + args[0])
  }
}

function checkout({ launch, thread, attachment, base }) {
  const { branch, repository, startFromOrigin, baseRef, observedSha } = launch
  const tree = git("rev-parse", "--show-toplevel")
  const root = attachment.projectWorkspaceRoot
  check(attachment.attached === true && [thread.worktreePath, attachment.worktreePath, process.cwd()]
    .every(path => isAbsolute(path) && realpathSync(path) === realpathSync(tree)), "wrong worktree")
  const common = ["rev-parse", "--path-format=absolute", "--git-common-dir"]
  check(isAbsolute(root) && realpathSync(root) !== realpathSync(tree) &&
    realpathSync(git("-C", root, "rev-parse", "--show-toplevel")) === realpathSync(root) &&
    realpathSync(git("-C", root, ...common)) === realpathSync(git(...common)), "wrong project checkout")
  check(text(branch) && branch === thread.branch && branch === attachment.branch &&
    git("branch", "--show-current") === branch, "wrong branch")
  check(typeof startFromOrigin === "boolean" && text(baseRef) && sha(observedSha) &&
    base?.ref === baseRef && base.fromOrigin === startFromOrigin && sha(base.sha), "missing or conflicting base provenance")
  if (!startFromOrigin && isAbsolute(repository)) {
    check(realpathSync(repository) === realpathSync(root), "wrong local repository")
  } else {
    const remotes = startFromOrigin ? [baseRef.split("/")[0]] : git("remote").split(/\r?\n/).filter(Boolean)
    check(text(repository) && remotes.some(remote => {
      // Resolve insteadOf locally. In scp syntax the first colon starts the
      // path, even if it contains another user@host: prefix.
      const url = git("remote", "get-url", "--all", "--", remote)
      const parts = url.match(/^(?:https?|ssh|git):\/\/(?:[^/@?#\\\s]+@)?([^/@\s]+)\/(.+)$/)
        ?? url.match(/^(?:[^/@:\s]+@)?([^/@:\s]+):(.+)$/)
      return parts && parts[1] + "/" + parts[2].replace(/\.git$/, "") === repository
    }), "wrong repository")
  }
  const tracking = "refs/remotes/" + baseRef
  if (startFromOrigin) {
    const hint = git("config", "--default", "", "--get", "branch." + branch + ".t3-merge-base-ref")
    check(git("check-ref-format", "--normalize", tracking) === tracking && (!hint || hint === tracking),
      "verify T3 remote base", "recover")
  }
  const creation = git("reflog", "show", "--format=%H %gs", "refs/heads/" + branch).split("\n").at(-1)
  check(creation.startsWith(base.sha + " branch: Created from "), "verify branch creation", "recover")
  const expected = startFromOrigin ? git("show-ref", "--verify", "--hash", tracking) : observedSha
  check(expected === base.sha, "verify original base and tracking history", "recover")
  check(git("rev-parse", "HEAD") === base.sha && !git("status", "--porcelain", "--untracked-files=all"),
    "inspect changed HEAD or local work", "recover")
  return tree
}

function prepare(input) {
  const { launch, receipt, attempt, thread, tracker, registration, store, runs, setup, brief } = input
  check(input.control === "continue", "hold for user control")
  check(input.fresh === true && input.work === "new", "refresh evidence or reconcile prior work", "recover")
  check(thread?.status === "running" && thread.runCount === 1 && text(thread.activeRunId) &&
    thread.latestRunId === thread.activeRunId && !thread.movedTo && !thread.archived && !thread.settled &&
    (receipt?.runId === thread.activeRunId || (receipt?.runId === null && receipt.status === "preparing")) &&
    [null, "preparing", "queued", "starting", "running"].includes(receipt.status),
    "verify uninterrupted first launch turn", "recover")
  check(thread.pendingRequestCount === 0 && !thread.blockedOnThreadWait &&
    (thread.pendingQuestionRequestIds == null || equal(thread.pendingQuestionRequestIds, [])) &&
    (thread.pendingBackgroundTasks == null || equal(thread.pendingBackgroundTasks, [])),
    "reconcile pending requests or outstanding work", "recover")
  const { projectId: project, branch, origin, tracker: selected } = launch
  const task = selected.uuid
  const { threadId } = thread
  check(launch.source === "linear" && [project, task, threadId, origin.thread, origin.turn, brief, attempt,
    launch.request, selected.observedAt].every(text) && ["pending", "user-skipped"].includes(selected.start) &&
    (launch.permissions === "request" || record(launch.permissions)) &&
    (!("task" in launch) || launch.task === task) && receipt.projectId === project && thread.projectId === project &&
    receipt.threadId === threadId && thread.title === "mStack · " + selected.identifier, "wrong launch or destination")
  check(["uuid", "identifier", "team", "target", "status"].every(k => text(selected[k]) && tracker[k] === selected[k]) &&
    ["triage", "backlog", "unstarted"].includes(tracker.statusType) && tracker.archivedAt === null &&
    tracker.deleted === false && Array.isArray(tracker.labels) && tracker.labels.every(label => text(label) && label !== "Manual Testing"),
    "refresh tracker identity, status and eligibility")
  check(registration?.enabled === true && registration.sameServer === true && registration.name === "mstack-implementation" &&
    equal(registration.versions, [1, 2, 3]) &&
    isAbsolute(registration.file) && readFileSync(registration.file)
      .equals(readFileSync(new URL("../workflows/mstack-implementation.ts", import.meta.url))),
    "verify active Workflow registration and source")
  const key = "mstack/v1/" + encodeURIComponent(project) + "/" + encodeURIComponent(task)
  check(Array.isArray(store) && Array.isArray(runs), "missing store or subject evidence", "recover")
  const checkpoint = store.find(e => e.key === key)
  if (checkpoint) {
    const owner = checkpoint.value
    check(owner?.project === project && owner.task === task && owner.threadId === threadId &&
      owner.tree === thread.worktreePath && owner.branch === branch && owner.base === input.base.sha,
      "conflicting checkpoint owner or binding")
    check(false, "recover existing checkpoint", "recover")
  }
  const intent = { planner: origin.thread, turn: origin.turn, route: "launch", task, branch }
  check(!runs.length && store.length === 1 && store[0].key === key + "/intent/" + attempt &&
    equal(store[0].value, intent), "reconcile subject runs and launch intents", "recover")
  check(setup?.complete === true && Array.isArray(setup.required) && Array.isArray(setup.passed) &&
    setup.required.every(name => text(name) && setup.passed.includes(name)), "required repository setup incomplete")
  const tree = checkout(input)
  const { personal, resolved, limit } = targets(input)
  const executor = fileURLToPath(new URL("../SKILL.md", import.meta.url))
  const payload = { project, task, threadId, tree, branch, base: input.base.sha, executor, brief, limit, used: 0 }
  return { status: "ready", reason: "unclaimed launch matches checkout", key, payload, start: selected.start, personal, resolved }
}

try {
  console.log(JSON.stringify(prepare(parse(readFileSync(0), "input"))))
} catch (error) {
  const { status = "blocked", reason = "incomplete or unreadable evidence" } = error
  console.log(JSON.stringify({ status, reason, lookup }))
}
