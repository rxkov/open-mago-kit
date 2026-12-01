export type OsintScreen = "overview" | "catalog" | "run" | "findings" | "graph" | "history"

export type OsintMode = "passive" | "active"

export type OsintSource = "mago-intel" | "spy" | "native"

export type OsintStatus = "ready" | "declared" | "experimental"

export type OsintRisk = "low" | "medium" | "high"

export type OsintSeverity = "critical" | "high" | "medium" | "low" | "info"

export type OsintRunState = "queued" | "running" | "completed" | "failed" | "denied" | "cancelled"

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

export type OsintModule = {
  id: string
  name: string
  description: string
  category: OsintCategory
  inputTypes: readonly OsintTargetType[]
  mode: OsintMode
  requiresScope: boolean
  risk: OsintRisk
  costCredits?: number
  estimatedDurationSec?: number
  tags: readonly string[]
  source: OsintSource
  status: OsintStatus
}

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

export type OsintGraphNode = {
  id: string
  label: string
  kind: "target" | "module" | "finding" | "entity"
  severity?: OsintSeverity
}

export type OsintGraphEdge = {
  from: string
  to: string
  label: string
}

export type OsintGraph = {
  nodes: readonly OsintGraphNode[]
  edges: readonly OsintGraphEdge[]
}

export type OsintStats = {
  modules: number
  activeRuns: number
  findings: number
  critical: number
  coverage: number
}

export type OsintProfileSignal = {
  label: string
  value: string
  risk: OsintRisk
}

export type OsintProfile = {
  target: string
  targetType: OsintTargetType
  summary: string
  signals: readonly OsintProfileSignal[]
}

export type OsintContextNote = {
  id: string
  title: string
  body: string
  source: string
  createdAt: string
}

export type OsintWorkbenchProps = {
  t: (key: string, vars?: Record<string, string>) => string
  screen?: OsintScreen
  modules: readonly OsintModule[]
  findings: readonly OsintFinding[]
  runs: readonly OsintRun[]
  graph: OsintGraph
  stats: OsintStats
  profile?: OsintProfile
  scopeTarget?: string
  scopeAuthorized?: boolean
  selectedTarget?: string
  onRun?: (moduleId: string, target: string) => void
}
