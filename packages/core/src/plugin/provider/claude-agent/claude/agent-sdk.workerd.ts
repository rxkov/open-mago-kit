/**
 * @file packages/core/src/plugin/provider/claude-agent/claude/agent-sdk.workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type * from "@anthropic-ai/claude-agent-sdk"

// workerd cannot spawn the claude process, and the Claude Agent plugin skips itself there.
throw new Error("The Claude Agent SDK is unavailable on the workerd runtime")
