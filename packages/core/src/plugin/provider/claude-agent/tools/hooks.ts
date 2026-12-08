/**
 * @file packages/core/src/plugin/provider/claude-agent/tools/hooks.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ToolHooks from "./hooks.js"

import type { HookCallback, Options } from "@anthropic-ai/claude-agent-sdk"
import type { PendingTools } from "./pending.js"

/** make — documented for Open MAGO Kit API/type reference. */
export function make(pending: PendingTools.Interface): Options["hooks"] {
  const before: HookCallback = async (input) => {
    if (input.hook_event_name === "PreToolUse") pending.before(input.tool_use_id, input.tool_name)
    return {}
  }

  const after: HookCallback = async (input) => {
    if (input.hook_event_name !== "PostToolUse") return {}
    const replacement = pending.after(input.tool_use_id)
    if (!replacement) return {}
    return { hookSpecificOutput: { hookEventName: "PostToolUse", updatedMCPToolOutput: replacement } }
  }

  return {
    PreToolUse: [{ hooks: [before] }],
    PostToolUse: [{ hooks: [after] }],
  }
}
