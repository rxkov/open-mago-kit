import path from "node:path"
import type { Channel } from "../identity"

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

export function serviceChannel(channel: Channel) {
  return process.env.OPENCODE_DESKTOP_SERVER_CHANNEL === "local" ? "local" : channel
}
