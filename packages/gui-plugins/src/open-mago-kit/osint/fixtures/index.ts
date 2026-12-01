import { osintFindings } from "./findings"
import { osintGraph } from "./graph"
import { osintModules } from "./modules"
import { osintProfile } from "./profile"
import { osintRuns } from "./runs"
import type { OsintStats } from "../types"

export const osintStats: OsintStats = {
  modules: osintModules.length,
  activeRuns: osintRuns.filter((run) => run.state === "running" || run.state === "queued").length,
  findings: osintFindings.length,
  critical: osintFindings.filter((finding) => finding.severity === "critical").length,
  coverage: 78,
}

export { osintFindings, osintGraph, osintModules, osintProfile, osintRuns }
