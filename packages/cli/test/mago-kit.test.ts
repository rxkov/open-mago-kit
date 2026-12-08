/**
 * @file packages/cli/test/mago-kit.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { mkdtemp, rm, writeFile } from "node:fs/promises"
import { EOL, tmpdir } from "node:os"
import path from "node:path"
import { toolPaneEnvelopeRefs, validateToolPaneEvent } from "@open-mago-kit/mago-kit/tool-pane"
import { isolatedEnv } from "./fixture/environment"
import { formatReplayDecision, formatToolPaneList } from "../src/mago-kit/format"

const sidecarScript = `
const { createHash } = await import("node:crypto")
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const request = JSON.parse(Buffer.concat(chunks).toString())
process.stdout.write(JSON.stringify({
  request_id: request.request_id,
  source_event_id: request.source_event_id,
  allowed: false,
  reason_code: "AUTHORIZATION_EXPIRED",
  scope_decision: "denied",
  policy_decision: "not_required",
  audit_id: "aud_" + request.request_id.replace(/[^a-z0-9]/g, ""),
  audit_hash: "sha256:" + createHash("sha256").update(request.request_id).digest("hex"),
  exec_path: "exec/",
  recorded_by: "sidecar",
}))
`

const publishScript = `
const chunks = []
for await (const chunk of process.stdin) chunks.push(chunk)
const request = JSON.parse(Buffer.concat(chunks).toString())
process.stdout.write(JSON.stringify({
  stored: request.events.length,
  event_ids: request.events.map((event) => event.event_id),
}))
`

describe("mago-kit output formatting", () => {
  test("list prints the stable IDs and audit hashes of validated events", () => {
    const events = [toolPaneEvent("evt_first001", "pane_first", "aud_first001"), toolPaneEvent("evt_second01", "pane_second", "aud_second01")]

    expect(formatToolPaneList(events)).toBe(
      [
        "EVENT_ID  PANE_ID  SESSION_ID  AUDIT_ID  AUDIT_HASH",
        ...events.map((event) => {
          const refs = toolPaneEnvelopeRefs(event)
          return [refs.event_id, refs.pane_id, refs.session_id, refs.audit_id, refs.audit_hash].join("  ")
        }),
      ].join(EOL),
    )
  })

  test("replay prints the sidecar decision fields without target output", () => {
    const decision = {
      request_id: "req_expired01",
      source_event_id: "evt_first001",
      allowed: false,
      reason_code: "AUTHORIZATION_EXPIRED" as const,
      scope_decision: "denied" as const,
      policy_decision: "not_required" as const,
      audit_id: "aud_expired01",
      audit_hash: `sha256:${"7".repeat(64)}`,
      exec_path: "exec/" as const,
      recorded_by: "sidecar" as const,
    }

    expect(formatReplayDecision(decision)).toBe(
      [
        "request_id: req_expired01",
        "source_event_id: evt_first001",
        "allowed: false",
        "reason_code: AUTHORIZATION_EXPIRED",
        "scope_decision: denied",
        "policy_decision: not_required",
        "audit_id: aud_expired01",
        `audit_hash: ${decision.audit_hash}`,
        "exec_path: exec/",
        "recorded_by: sidecar",
      ].join(EOL),
    )
    expect(formatReplayDecision(decision)).not.toContain("scan.example")
  })
})

describe("mago-kit CLI", () => {
  test("lists shared events and replays through the sidecar gate", async () => {
    const home = await mkdtemp(path.join(tmpdir(), "mago-kit-cli-"))

    try {
      const events = [
        toolPaneEvent("evt_first001", "pane_first", "aud_first001"),
        toolPaneEvent("evt_second01", "pane_second", "aud_second01"),
      ]
      const eventsFile = path.join(home, "events.json")
      const firstRequest = replayRequest("req_expired01", "evt_first001")
      const secondRequest = replayRequest("req_expired02", "evt_second01")
      const firstFile = path.join(home, "first.json")
      const secondFile = path.join(home, "second.json")

      await Promise.all([
        writeFile(eventsFile, JSON.stringify({ events })),
        writeFile(firstFile, JSON.stringify(firstRequest)),
        writeFile(secondFile, JSON.stringify(secondRequest)),
      ])

      const env = isolatedEnv(home, {
        OPEN_MAGO_KIT_SIDECAR: process.execPath,
        OPEN_MAGO_KIT_SIDECAR_ARGS: JSON.stringify(["-e", sidecarScript]),
      })
      const [list, first, second] = await Promise.all([
        cli(["mago-kit", "list", eventsFile], env),
        cli(["mago-kit", "replay", firstFile], env),
        cli(["mago-kit", "replay", secondFile], env),
      ])

      expect(list.stderr).toBe("")
      expect(list.exitCode).toBe(0)
      expect(list.stdout).toContain("evt_first001  pane_first  ses_attached1  aud_first001")
      expect(list.stdout).toContain("evt_second01  pane_second  ses_attached1  aud_second01")

      for (const replay of [first, second]) {
        expect(replay.stderr).toBe("")
        expect(replay.exitCode).toBe(0)
        expect(replay.stdout).toContain("reason_code: AUTHORIZATION_EXPIRED")
        expect(replay.stdout).toContain("exec_path: exec/")
        expect(replay.stdout).toContain("recorded_by: sidecar")
        expect(replay.stdout).not.toContain("scan.example")
      }

      expect(first.stdout).toContain("request_id: req_expired01")
      expect(first.stdout).toContain("source_event_id: evt_first001")
      expect(second.stdout).toContain("request_id: req_expired02")
      expect(second.stdout).toContain("source_event_id: evt_second01")
      expect(first.stdout).not.toBe(second.stdout)
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  }, 30_000)

  test("publishes validated audit refs from a tool pane events file", async () => {
    const home = await mkdtemp(path.join(tmpdir(), "mago-kit-publish-"))

    try {
      const event = toolPaneEvent("evt_publish01", "pane_publish", "aud_publish01")
      const eventsFile = path.join(home, "events.json")
      await writeFile(eventsFile, JSON.stringify({ events: [event] }))
      const env = isolatedEnv(home, {
        OPEN_MAGO_KIT_SIDECAR: process.execPath,
        OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS: JSON.stringify(["-e", publishScript]),
      })
      const published = await cli(["mago-kit", "publish", eventsFile], env)
      const refs = toolPaneEnvelopeRefs(event)

      expect(published.stderr).toBe("")
      expect(published.exitCode).toBe(0)
      expect(published.stdout).toContain("stored: 1")
      expect(published.stdout).toContain(
        [refs.event_id, refs.pane_id, refs.session_id, refs.audit_id, refs.audit_hash].join("  "),
      )
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  }, 30_000)
})

function toolPaneEvent(eventId: string, paneId: string, auditId: string) {
  return validateToolPaneEvent({
    schema_version: "1.0.0",
    event_id: eventId,
    pane_id: paneId,
    session_id: "ses_attached1",
    panel_ref: "panel_attached",
    session_ref: "sref_attached1",
    tool_kind: "nmap",
    lifecycle: "attached",
    occurred_at: "2026-11-28T00:00:00Z",
    redaction: { applied: true, rules: ["token"], secret_scan: "redacted" },
    payload: { kind: "status", state: "ready", message: "pane attached" },
    sidecar_audit: {
      audit_id: auditId,
      audit_hash: `sha256:${"1".repeat(64)}`,
      sequence: 1,
      scope_decision: "not_required",
      rate_limit_applied: false,
      exec_path: "exec/",
      recorded_by: "sidecar",
    },
  })
}

function replayRequest(requestId: string, sourceEventId: string) {
  return {
    request_id: requestId,
    source_event_id: sourceEventId,
    pane_id: "pane_first",
    session_id: "ses_attached1",
    tool_kind: "nmap",
    target: "scan.example",
    target_ref: "tgt_scan001",
    authorization_ref: "auth_expired01",
    step: { id: "step_001", ordinal: 1, tool: "nmap", argv: ["scan.example"] },
    policy: "confirm",
    approved: false,
  }
}

async function cli(args: string[], env: Record<string, string | undefined>) {
  const child = Bun.spawn([process.execPath, "run", path.join(import.meta.dir, "../src/index.ts"), ...args], {
    cwd: path.join(import.meta.dir, ".."),
    env,
    stdout: "pipe",
    stderr: "pipe",
  })
  const [stdout, stderr, exitCode] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { stdout, stderr, exitCode }
}
