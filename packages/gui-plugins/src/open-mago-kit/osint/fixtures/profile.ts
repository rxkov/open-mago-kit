import type { OsintProfile } from "../types"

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
