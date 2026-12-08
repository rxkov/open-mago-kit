/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type OsintScreen = "overview" | "catalog" | "run" | "findings" | "graph" | "history"

/** OsintMode — documented for Open MAGO Kit API/type reference. */
export type OsintMode = "passive" | "active"

/** OsintSource — documented for Open MAGO Kit API/type reference. */
export type OsintSource = "mago-intel" | "spy" | "native"

/** OsintStatus — documented for Open MAGO Kit API/type reference. */
export type OsintStatus = "ready" | "declared" | "experimental"

/** OsintRisk — documented for Open MAGO Kit API/type reference. */
export type OsintRisk = "low" | "medium" | "high"

/** OsintSeverity — documented for Open MAGO Kit API/type reference. */
export type OsintSeverity = "critical" | "high" | "medium" | "low" | "info"

/** OsintRunState — documented for Open MAGO Kit API/type reference. */
export type OsintRunState = "queued" | "running" | "completed" | "failed" | "cancelled"

/** OsintTargetType — documented for Open MAGO Kit API/type reference. */
export type OsintTargetType =
  | "domain"
  | "ip"
  | "url"
  | "email"
  | "username"
  | "phone"
  | "person"
  | "company"
  | "hash"
  | "cve"
  | "coords"
  | "image"
  | "repo"
  | "keyword"
  | "wallet"
  | "asn"

/** OsintCategory — documented for Open MAGO Kit API/type reference. */
export type OsintCategory =
  | "domain"
  | "network"
  | "web"
  | "identity"
  | "footprint"
  | "breach"
  | "threat"
  | "cloud"
  | "geo"
  | "media"
  | "business"

/** OsintModule — documented for Open MAGO Kit API/type reference. */
export type OsintModule = {
  id: string
  name: string
  description: string
  category: OsintCategory
  inputTypes: readonly OsintTargetType[]
  mode: OsintMode
  risk: OsintRisk
  costCredits?: number
  estimatedDurationSec?: number
  tags: readonly string[]
  source: OsintSource
  status: OsintStatus
}

/** OsintFinding — documented for Open MAGO Kit API/type reference. */
export type OsintFinding = {
  id: string
  severity: OsintSeverity
  title: string
  category: OsintCategory
  module: string
  source: OsintSource
  target: string
  evidence: string
  redacted: boolean
  occurredAt: string
  pivots: readonly string[]
}

/** OsintRun — documented for Open MAGO Kit API/type reference. */
export type OsintRun = {
  id: string
  target: string
  targetType: OsintTargetType
  module: string
  category: OsintCategory
  mode: OsintMode
  state: OsintRunState
  startedAt: string
  durationMs?: number
  findings: number
  message: string
  source: OsintSource
}

/** OsintGraphNode — documented for Open MAGO Kit API/type reference. */
export type OsintGraphNode = {
  id: string
  label: string
  kind: "target" | "module" | "finding" | "entity"
  severity?: OsintSeverity
}

/** OsintGraphEdge — documented for Open MAGO Kit API/type reference. */
export type OsintGraphEdge = {
  from: string
  to: string
  label: string
}

/** OsintGraph — documented for Open MAGO Kit API/type reference. */
export type OsintGraph = {
  nodes: readonly OsintGraphNode[]
  edges: readonly OsintGraphEdge[]
}

/** OsintStats — documented for Open MAGO Kit API/type reference. */
export type OsintStats = {
  modules: number
  activeRuns: number
  findings: number
  critical: number
  coverage: number
}

/** OsintProfileSignal — documented for Open MAGO Kit API/type reference. */
export type OsintProfileSignal = {
  label: string
  value: string
  risk: OsintRisk
}

/** OsintProfile — documented for Open MAGO Kit API/type reference. */
export type OsintProfile = {
  target: string
  targetType: OsintTargetType
  summary: string
  signals: readonly OsintProfileSignal[]
}

/** OsintContextNote — documented for Open MAGO Kit API/type reference. */
export type OsintContextNote = {
  id: string
  title: string
  body: string
  source: string
  createdAt: string
}

/** OsintWorkbenchProps — documented for Open MAGO Kit API/type reference. */
export type OsintWorkbenchProps = {
  t: (key: string, vars?: Record<string, string>) => string
  screen?: OsintScreen
  modules: readonly OsintModule[]
  findings: readonly OsintFinding[]
  runs: readonly OsintRun[]
  graph: OsintGraph
  stats: OsintStats
  profile?: OsintProfile
  selectedTarget?: string
  onTargetChange?: (target: string) => void
  onRun?: (moduleId: string, target: string, args?: string[]) => void
}
