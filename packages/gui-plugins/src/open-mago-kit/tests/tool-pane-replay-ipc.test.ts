import { afterEach, expect, test } from "bun:test"
import type { ToolPaneReplayRequest } from "@open-mago-kit/mago-kit/tool-pane/replay"
import { ToolPaneIpc } from "../contract"
import { createMainIpc } from "../main"

const script = `
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const request = JSON.parse(Buffer.concat(chunks).toString())
const allowed = request.approved
process.stdout.write(JSON.stringify({
  request_id: request.request_id,
  source_event_id: request.source_event_id,
  allowed,
  reason_code: allowed ? "ALLOWED" : "POLICY_DENIED",
  scope_decision: "in_scope",
  policy_decision: allowed ? "allowed" : "denied",
  audit_id: "aud_test",
  audit_hash: "sha256:" + request.request_id,
  exec_path: "exec/",
  recorded_by: "sidecar",
}))
`

const keys = [
  "OPEN_MAGO_KIT_SIDECAR",
  "OPEN_MAGO_KIT_SIDECAR_ARGS",
  "OPEN_MAGO_KIT_SIDECAR_CONFIG",
  "OPEN_MAGO_KIT_SIDECAR_DB",
] as const

const previous = new Map(keys.map((key) => [key, process.env[key]]))

afterEach(() => {
  for (const key of keys) {
    const value = previous.get(key)

    if (value === undefined) delete process.env[key]
    else process.env[key] = value
  }
})

function request(id: string, approved: boolean): ToolPaneReplayRequest {
  return {
    request_id: id,
    source_event_id: `evt_${id}`,
    pane_id: "pane_trace",
    session_id: "session_trace",
    tool_kind: "nmap",
    target: "mago.team",
    target_ref: "tgt_mago_team",
    authorization_ref: "auth_mago_team",
    step: { id: "step_1", ordinal: 1, tool: "echo", argv: ["mago.team"] },
    policy: "confirm",
    approved,
  }
}

function useFixtureSidecar() {
  process.env.OPEN_MAGO_KIT_SIDECAR = process.execPath
  process.env.OPEN_MAGO_KIT_SIDECAR_ARGS = JSON.stringify(["-e", script])
  process.env.OPEN_MAGO_KIT_SIDECAR_CONFIG = "/tmp/open-mago-kit-gate.toml"
  process.env.OPEN_MAGO_KIT_SIDECAR_DB = "/tmp/open-mago-kit-gate.sqlite3"
}

test("ToolPaneIpc.replay returns a fresh gate decision through the real Ipc contract", async () => {
  useFixtureSidecar()

  const ipc = createMainIpc()

  expect(ToolPaneIpc.id).toBe("open-mago-kit.tool-pane")
  expect(Object.keys(ToolPaneIpc.spec.methods)).toContain("replay")

  const caller = { window: 1, signal: new AbortController().signal }

  const first = await ipc.replay(request("req_first", true), caller)

  const second = await ipc.replay(request("req_second", false), caller)

  expect(first.allowed).toBe(true)
  expect(first.reason_code).toBe("ALLOWED")
  expect(first.recorded_by).toBe("sidecar")
  expect(second.allowed).toBe(false)
  expect(second.reason_code).toBe("POLICY_DENIED")
  expect(second.policy_decision).toBe("denied")
  expect(second.request_id).toBe("req_second")
})
