/**
 * @file packages/cli/src/acp/capabilities.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ClientCapabilities } from "@agentclientprotocol/sdk"

/** ChildSessionUpdates — documented for Open MAGO Kit API/type reference. */
export const ChildSessionUpdates = "opencode/child-session-updates"

/** Capabilities — documented for Open MAGO Kit API/type reference. */
export type Capabilities = ReturnType<typeof parse>

/** parse — documented for Open MAGO Kit API/type reference. */
export function parse(client: ClientCapabilities | undefined) {
  const elicitation = client?.elicitation
  const compaction = client?.session?.compaction
  return {
    childSessionUpdates: client?._meta?.[ChildSessionUpdates] === true,
    formElicitation: elicitation?.form !== undefined && elicitation.form !== null,
    compaction: compaction !== undefined && compaction !== null,
  }
}

export * as ACPCapabilities from "./capabilities"
