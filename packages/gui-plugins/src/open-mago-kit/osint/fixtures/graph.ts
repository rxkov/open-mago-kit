/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/fixtures/graph.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OsintGraph } from "../types"

/** osintGraph — documented for Open MAGO Kit API/type reference. */
export const osintGraph: OsintGraph = {
  nodes: [
    { id: "t1", label: "mago.team", kind: "target" },
    { id: "m1", label: "dns_deep", kind: "module" },
    { id: "m2", label: "cert_transparency", kind: "module" },
    { id: "m3", label: "osint_leak_scanner", kind: "module" },
    { id: "e1", label: "dev.mago.team", kind: "entity" },
    { id: "e2", label: "security@mago.team", kind: "entity" },
    { id: "f1", label: "FND-001", kind: "finding", severity: "critical" },
    { id: "f2", label: "FND-007", kind: "finding", severity: "info" },
    { id: "m4", label: "digital_footprint", kind: "module" },
    { id: "f3", label: "FND-009", kind: "finding", severity: "medium" },
  ],
  edges: [
    { from: "t1", to: "m1", label: "ran" },
    { from: "t1", to: "m2", label: "ran" },
    { from: "t1", to: "m3", label: "ran" },
    { from: "t1", to: "m4", label: "ran" },
    { from: "m2", to: "e1", label: "discovered" },
    { from: "m3", to: "e2", label: "identified" },
    { from: "m4", to: "e2", label: "correlated" },
    { from: "m3", to: "f1", label: "produced" },
    { from: "m2", to: "f2", label: "produced" },
    { from: "m4", to: "f3", label: "produced" },
  ],
}
