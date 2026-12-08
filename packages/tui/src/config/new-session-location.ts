/**
 * @file packages/tui/src/config/new-session-location.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { LocationRef } from "@opencode/client/promise"

/** newSessionLocation — documented for Open MAGO Kit API/type reference. */
export function newSessionLocation(
  mode: "launch" | "inherit",
  launchDirectory: string,
  current?: LocationRef,
  unavailable?: LocationRef,
): LocationRef {
  if (
    mode === "inherit" &&
    current &&
    (current.directory !== unavailable?.directory || current.workspaceID !== unavailable.workspaceID)
  )
    return current
  return { directory: launchDirectory }
}
