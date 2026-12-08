/**
 * @file packages/tui/test/mini/fixture/tool-part.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionMessageAssistantTool } from "@opencode/client/promise"

/** canonicalToolPart — documented for Open MAGO Kit API/type reference. */
export function canonicalToolPart(
  name: string,
  state: SessionMessageAssistantTool["state"],
  id = `${name}-1`,
): SessionMessageAssistantTool {
  return {
    type: "tool",
    id,
    name,
    state,
    time:
      state.status === "streaming"
        ? { created: 1 }
        : state.status === "completed" || state.status === "error"
          ? { created: 1, ran: 1, completed: 2 }
          : { created: 1, ran: 1 },
  }
}
