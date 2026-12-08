/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/fixtures/runs.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OsintRun } from "../types"

/** osintRuns — documented for Open MAGO Kit API/type reference. */
export const osintRuns: readonly OsintRun[] = [
  { id: "RUN-1042", target: "mago.team", targetType: "domain", module: "dns_deep", category: "domain", mode: "passive", state: "completed", startedAt: "2026-05-15T09:03:10Z", durationMs: 8420, findings: 1, message: "DNS records collected; 1 security warning.", source: "mago-intel" },
  { id: "RUN-1043", target: "mago.team", targetType: "domain", module: "cert_transparency", category: "domain", mode: "passive", state: "completed", startedAt: "2026-05-15T09:05:40Z", durationMs: 12100, findings: 2, message: "CT logs parsed; 2 new SANs.", source: "spy" },
  { id: "RUN-1044", target: "mago.team", targetType: "domain", module: "osint_leak_scanner", category: "breach", mode: "passive", state: "completed", startedAt: "2026-05-15T09:11:00Z", durationMs: 22340, findings: 1, message: "Potential leak evidence redacted and stored.", source: "mago-intel" },
  { id: "RUN-1045", target: "https://api.mago.team", targetType: "url", module: "httpx_probe", category: "web", mode: "active", state: "failed", startedAt: "2026-05-15T09:20:00Z", findings: 0, message: "Run failed (runtime error).", source: "spy" },
  { id: "RUN-1046", target: "203.0.113.10", targetType: "ip", module: "threat_intel", category: "threat", mode: "passive", state: "running", startedAt: "2026-05-15T09:31:30Z", findings: 1, message: "Aggregating ThreatFox, URLhaus and OTX feeds.", source: "spy" },
  { id: "RUN-1047", target: "assets.mago.team", targetType: "domain", module: "cloud_misconfig", category: "cloud", mode: "active", state: "queued", startedAt: "2026-05-15T09:33:00Z", findings: 0, message: "Waiting for run slot.", source: "mago-intel" },
]
