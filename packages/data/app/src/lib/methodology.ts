/**
 * @file packages/data/app/src/lib/methodology.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Key } from "../i18n"

/** methodologyItems — documented for Open MAGO Kit API/type reference. */
export const methodologyItems = [
  ["methodology.updatesLabel", "methodology.updates"],
  ["methodology.tokensLabel", "methodology.tokens"],
  ["methodology.usersLabel", "methodology.users"],
  ["methodology.costLabel", "methodology.cost"],
  ["methodology.retentionLabel", "methodology.retention"],
  ["methodology.citeLabel", "methodology.cite"],
] as const satisfies readonly (readonly [Key, Key])[]
