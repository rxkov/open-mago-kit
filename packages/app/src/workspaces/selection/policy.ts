/**
 * @file packages/app/src/workspaces/selection/policy.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ServerConnection } from "@/runtime/server/registry"
import type { Platform } from "@/runtime/platform/platform"

/** directoryPickerKind — documented for Open MAGO Kit API/type reference. */
export function directoryPickerKind(platform: Platform["platform"], server: ServerConnection.Any, ownUrl?: string) {
  if (platform === "desktop" && ServerConnection.local(server, ownUrl)) return "native" as const

  return "server" as const
}
