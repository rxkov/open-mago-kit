/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/osint.stories.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { OsintWorkbench } from "./osint"
import osintStyles from "./osint.css?inline"
import { osintFindings, osintGraph, osintModules, osintProfile, osintRuns, osintStats } from "./fixtures"
import type { OsintScreen } from "./types"

const labels = {
  "osint.title": "MAGO OSINT",
  "osint.description": "Native OSINT workbench covering digital footprint, identity, infra, breach, threat, geo and media across mago-intel and spy sources.",
  "osint.nav": "OSINT screens",
  "osint.screen.overview": "Overview",
  "osint.screen.catalog": "Catalog",
  "osint.screen.run": "Run",
  "osint.screen.findings": "Findings",
  "osint.screen.graph": "Graph",
  "osint.screen.history": "History",
  "osint.stat.modules": "Modules",
  "osint.stat.activeRuns": "Active runs",
  "osint.stat.findings": "Findings",
  "osint.stat.critical": "Critical",
  "osint.scope.gated": "Active scope gate",
  "osint.scope.gated.copy": "Active modules targeting {{target}} require explicit authorized scope before execution.",
  "osint.scope.required": "Scope required",
  "osint.scope.authorized": "Authorized",
  "osint.overview.profile": "Digital footprint profile",
  "osint.overview.recentRuns": "Recent runs",
  "osint.overview.topFindings": "Top findings",
  "osint.filter.search": "Search modules",
  "osint.filter.search.placeholder": "name, id, tag, source",
  "osint.filter.all": "All",
  "osint.catalog": "OSINT catalog",
  "osint.empty": "No modules match this filter.",
  "osint.run.stream": "Execution stream",
  "osint.run.target": "Run target",
  "osint.run.start": "Start run",
  "osint.run.mock": "Mock only",
  "osint.field.target": "Target",
  "osint.field.scope": "Scope",
  "osint.field.selected": "Selected",
  "osint.field.id": "ID",
  "osint.field.category": "Category",
  "osint.field.mode": "Mode/Risk",
  "osint.field.inputs": "Inputs",
  "osint.field.source": "Source/Status",
  "osint.field.cost": "Cost/ETA",
  "osint.field.severity": "Severity",
  "osint.field.module": "Module",
  "osint.field.redacted": "Redacted",
  "osint.graph.edges": "Entity and evidence edges",
  "osint.graph.nodes": "Nodes",
  "osint.domains": "OSINT domains",
  "osint.context.title": "Investigation context",
  "osint.context.description": "Selected evidence and notes are kept here and can be injected into the next agent prompt.",
  "osint.context.empty": "No context notes yet. Select evidence in Findings and add it.",
  "osint.context.add": "Add to next prompt",
  "osint.context.placeholder": "Write a note or select evidence text above...",
  "osint.context.addSelection": "Add selection/evidence",
  "osint.context.addNote": "Add note",
  "osint.context.attached": "OSINT context added to prompt",
} satisfies Record<string, string>

const t = (key: string, vars?: Record<string, string>) => {
  // SAFETY: key is constrained by story labels lookup; fallback to key string.
  let value = labels[key as keyof typeof labels] ?? key

  for (const [name, replacement] of Object.entries(vars ?? {})) value = value.replace(`{{${name}}}`, replacement)

  return value
}

export default {
  title: "MAGO KIT/Osint",
  id: "mago-kit-osint",
  parameters: { layout: "fullscreen" },
  args: { screen: "overview" },
  argTypes: {
    screen: { control: "select", options: ["overview", "catalog", "run", "findings", "graph", "history"] satisfies OsintScreen[] },
  },
  render: (args: { screen: OsintScreen }) => (
    <div style={{ height: "720px" }}>
      <style>{osintStyles}</style>
      <OsintWorkbench
        t={t}
        screen={args.screen}
        modules={osintModules}
        findings={osintFindings}
        runs={osintRuns}
        graph={osintGraph}
        stats={osintStats}
        profile={osintProfile}
        selectedTarget="mago.team"

      />
    </div>
  ),
}

/** Overview — documented for Open MAGO Kit API/type reference. */
export const Overview = { args: { screen: "overview" } }

/** Catalog — documented for Open MAGO Kit API/type reference. */
export const Catalog = { args: { screen: "catalog" } }

/** RunActiveGated — documented for Open MAGO Kit API/type reference. */
export const RunActiveGated = { args: { screen: "run" } }

/** Findings — documented for Open MAGO Kit API/type reference. */
export const Findings = { args: { screen: "findings" } }

/** Graph — documented for Open MAGO Kit API/type reference. */
export const Graph = { args: { screen: "graph" } }

/** History — documented for Open MAGO Kit API/type reference. */
export const History = { args: { screen: "history" } }

/** Empty — documented for Open MAGO Kit API/type reference. */
export const Empty = {
  render: () => (
    <div style={{ height: "720px" }}>
      <style>{osintStyles}</style>
      <OsintWorkbench t={t} screen="catalog" modules={[]} findings={[]} runs={[]} graph={{ nodes: [], edges: [] }} stats={{ modules: 0, activeRuns: 0, findings: 0, critical: 0, coverage: 0 }} selectedTarget="unknown" />
    </div>
  ),
}
