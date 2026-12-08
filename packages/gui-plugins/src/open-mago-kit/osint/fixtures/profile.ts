/**
 * @file packages/gui-plugins/src/open-mago-kit/osint/fixtures/profile.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OsintProfile } from "../types"

/** osintProfile — documented for Open MAGO Kit API/type reference. */
export const osintProfile: OsintProfile = {
  target: "security@mago.team",
  targetType: "email",
  summary: "Digital footprint indicates public identity correlation across code, social and breach sources. Sensitive attributes are redacted by default.",
  signals: [
    { label: "Public profiles", value: "6 correlated", risk: "medium" },
    { label: "Username reuse", value: "2 handles", risk: "medium" },
    { label: "Breach exposure", value: "2 breaches [REDACTED]", risk: "high" },
    { label: "Media reuse", value: "3 image matches", risk: "low" },
  ],
}
