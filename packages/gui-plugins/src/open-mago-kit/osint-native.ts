/**
 * @file packages/gui-plugins/src/open-mago-kit/osint-native.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OsintDropRequest, OsintRecord } from "@open-mago-kit/mago-kit/osint/contract"
import type { OsintFinding, OsintRun } from "./osint/types"

/** View model consumed by the OSINT GUI (runs/findings/graph/stats). */
export type OsintView = {
  runs: readonly OsintRun[]
  findings: readonly OsintFinding[]
}

function toOsintSource(value: string): "mago-intel" | "spy" | "native" {
  return value === "mago-intel" || value === "spy" || value === "native" ? value : "native"
}

/** Converts raw OSINT service records into GUI-ready runs/findings/graph/stats. */
export function osintViewFromRecords(records: readonly OsintRecord[]): OsintView {
  const runs = records.map((record) => ({
    id: record.id,
    target: record.target,
    targetType: record.target_type,
    module: record.module,
    category: "domain" as const,
    mode: record.mode,
    // SAFETY: OsintRecord.state is validated by schema; default to completed for legacy records.
    state: (record.state ?? "completed") as OsintRun["state"],
    startedAt: record.occurred_at,
    findings: record.finding_id ? 1 : 0,
    message: record.summary ?? record.title ?? record.state,
    source: toOsintSource(record.source),
  }))


  const findings = records.flatMap((record) => {

    if (!record.finding_id || record.state === "cancelled") return []

    return [{
      id: record.finding_id,
      severity: record.severity ?? "info",
      title: record.title ?? record.finding_id,
      category: "domain" as const,
      module: record.module,
      source: toOsintSource(record.source),
      target: record.target,
      evidence: record.summary ?? record.url ?? record.target,
      redacted: Array.isArray(record.redactions) && record.redactions.length > 0,
      occurredAt: record.occurred_at,
      // SAFETY: empty array literal widened to readonly string[] for OsintFinding.pivots.
      pivots: [] as readonly string[],
    }]
  })

  return { runs, findings }
}

/** Builds a drop IPC request for an OSINT record. */
export function osintDropRequest(id: string): OsintDropRequest {
  return { id }
}
