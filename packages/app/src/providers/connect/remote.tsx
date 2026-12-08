/**
 * @file packages/app/src/providers/connect/remote.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ServerConnection, serverName } from "@/runtime/server/registry"

/** authServerName — documented for Open MAGO Kit API/type reference. */
export function authServerName(server: ServerConnection.Any) {
  if (ServerConnection.builtin(server)) return undefined

  if (server.type === "http" && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(server.http.url).hostname))
    return undefined

  return serverName(server)
}
