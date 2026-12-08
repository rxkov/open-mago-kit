/**
 * @file packages/tui/src/feature-plugins/system/stats-data.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionStatsInfo } from "@opencode/client"
import { TokenUsage } from "@opencode/schema/token-usage"

/** statsMetrics — documented for Open MAGO Kit API/type reference. */
export function statsMetrics(stats: SessionStatsInfo) {
  return [
    {
      label: "tokens",
      value: TokenUsage.total(stats.tokens),
    },
    { label: "best streak", value: stats.streak },
    { label: "active days", value: stats.activeDays },
    { label: "sessions", value: stats.sessions },
  ]
}

/** statsNumber — documented for Open MAGO Kit API/type reference. */
export function statsNumber(value: number) {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value)
}
