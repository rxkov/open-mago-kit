/**
 * @file packages/gui-plugins/src/open-mago-kit/tests/osint-ipc.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { createOsintService } from "@open-mago-kit/mago-kit/osint/service"
import { OsintIpc } from "../contract"
import { createOsintMainIpc } from "../main"

test("OsintIpc.record stores native OSINT evidence and notifies", () => {
  const changed: number[] = []
  const ipc = createOsintMainIpc(createOsintService(), (window) => changed.push(window ?? 0))
  const caller = { window: 3, signal: new AbortController().signal }

  const evidence = {
    id: "osint_1",
    module: "digital_footprint",
    target: "security@mago.team",
    target_type: "email" as const,
    mode: "passive" as const,
    source: "spy",
    status: "completed" as const,
    severity: "medium" as const,
    finding_id: "FND-9",
    title: "Digital footprint",
    summary: "Profiles correlated",
    occurred_at: "2026-05-15T10:00:00.000Z",
  }

  const decision = ipc.record(evidence, caller)
  expect(OsintIpc.id).toBe("open-mago-kit.osint")
  expect(decision).toMatchObject({ allowed: true, reason_code: "ALLOWED", recorded_by: "native" })
  expect(changed).toEqual([3])
  expect(ipc.state().records[0]).toMatchObject({ id: "osint_1", module: "digital_footprint", recorded_by: "native" })
})

test("OsintIpc.drop marks record cancelled", () => {
  const ipc = createOsintMainIpc(createOsintService({}))
  const caller = { window: 1, signal: new AbortController().signal }
  ipc.record({ id: "osint_x", module: "dns_deep", target: "example.com", target_type: "domain", mode: "passive", source: "native", status: "completed", occurred_at: "2026-01-01T00:00:00.000Z" }, caller)
  const decision = ipc.drop({ id: "osint_x" }, caller)
  expect(decision).toMatchObject({ allowed: true, reason_code: "DROPPED" })
  expect(ipc.state().records[0]?.state).toBe("cancelled")
})
