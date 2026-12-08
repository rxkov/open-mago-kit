/**
 * @file packages/app/src/servers/registry/management.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ServerConnection } from "@/runtime/server/registry"

/** replaceServerConnection — documented for Open MAGO Kit API/type reference. */
export function replaceServerConnection(
  originalKey: ServerConnection.Key,
  next: ServerConnection.Http,
  operations: {
    removeTabs: (key: ServerConnection.Key) => void
    add: (server: ServerConnection.Http) => ServerConnection.Any | undefined
    remove: (key: ServerConnection.Key) => void
  },
) {
  operations.removeTabs(originalKey)
  const added = operations.add(next)

  if (!added) return
  operations.remove(originalKey)
}
