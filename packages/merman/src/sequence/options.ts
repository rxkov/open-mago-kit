/**
 * @file packages/merman/src/sequence/options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { BorderStyle } from "@opentui/core"

/** DEFAULT_MIN_PARTICIPANT_GAP — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_MIN_PARTICIPANT_GAP = 18
/** DEFAULT_FRAGMENT_BORDER_STYLE — documented for Open MAGO Kit API/type reference. */
export const DEFAULT_FRAGMENT_BORDER_STYLE = "rounded" satisfies BorderStyle

/** normalizeSequenceMinParticipantGap — documented for Open MAGO Kit API/type reference. */
export function normalizeSequenceMinParticipantGap(value: number | undefined): number {
  return value === undefined || !Number.isFinite(value) ? DEFAULT_MIN_PARTICIPANT_GAP : Math.max(1, Math.floor(value))
}
