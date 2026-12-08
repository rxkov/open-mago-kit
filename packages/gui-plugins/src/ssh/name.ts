/**
 * @file packages/gui-plugins/src/ssh/name.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ServerState } from "@opencode/plugin/gui"
import type { SshConfig, SshItem } from "./contract"

/** sshHostname — documented for Open MAGO Kit API/type reference. */
export function sshHostname(target: string) {
  // Accepted SSH targets end with a hostname or user@hostname, never a remote
  // command. Strip shell quoting for display only; keep the saved target intact.
  return (
    (target.trim().split(/\s+/).at(-1) ?? "")
      .replace(/["'\\]/g, "")
      .split("@")
      .at(-1) ?? ""
  )
}

/** sshName — documented for Open MAGO Kit API/type reference. */
export function sshName(config: Pick<SshConfig, "name" | "target">) {
  return config.name || sshHostname(config.target)
}

/** Another window answering the challenge reads as connecting here, not as a prompt of its own. */
export function sshServerState(item: SshItem): ServerState {
  if (item.stage === "connecting" || item.authenticatingElsewhere) return "starting"

  if (item.stage === "authentication") return "auth"

  if (item.stage === "ready" || item.stage === "failed" || item.stage === "incompatible") return item.stage

  return "stopped"
}
