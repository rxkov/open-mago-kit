/**
 * @file packages/desktop/src/main/service/registration-file.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import path from "node:path"
import type { Channel } from "../identity"

/** registrationFile — documented for Open MAGO Kit API/type reference. */
export function registrationFile(channel: Channel, home: string, stateHome?: string) {
  const service = serviceChannel(channel)

  const name =
    service === "local"
      ? "service-local.json"
      : service === "dev" || service === "beta"
        ? "service.json"
        : `service-${service}.json`

  return path.join(stateHome ?? path.join(home, ".local", "state"), "opencode", name)
}

/** serviceChannel — documented for Open MAGO Kit API/type reference. */
export function serviceChannel(channel: Channel) {
  return process.env.OPENCODE_DESKTOP_SERVER_CHANNEL === "local" ? "local" : channel
}
