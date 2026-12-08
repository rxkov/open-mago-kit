/**
 * @file packages/core/test/plugin/provider/claude-agent/lib/fake-io.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as FakeIO from "./fake-io"

import type { ClaudeIO } from "@opencode/core/plugin/provider/claude-agent/claude/io"
import type { FakeClaude } from "./fake-claude"

/** EXECUTABLE — documented for Open MAGO Kit API/type reference. */
export const EXECUTABLE = "/fake/bin/claude"

/** make — documented for Open MAGO Kit API/type reference. */
export function make(input: {
  readonly claude: FakeClaude.Fake
  readonly env?: Record<string, string | undefined>
}): ClaudeIO.Interface {
  return {
    spawn: input.claude.spawn,
    which: () => EXECUTABLE,
    env: () => input.env ?? {},
    sessionExists: async () => true,
    fork: input.claude.fork,
    remove: input.claude.remove,
  }
}
