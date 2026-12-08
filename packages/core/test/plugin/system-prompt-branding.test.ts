/**
 * @file packages/core/test/plugin/system-prompt-branding.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { ClaudeSystemPrompt } from "../../src/plugin/provider/claude-agent/language-model/system-prompt"
import PROMPT_ASTRA from "../../src/plugin/system-prompt/gpt-astra.txt"
import PROMPT_GPT from "../../src/plugin/system-prompt/gpt.txt"
import PROMPT_GPT_6_2 from "../../src/plugin/system-prompt/gpt-6.2.txt"
import PROMPT_META from "../../src/plugin/system-prompt/meta.txt"
import PROMPT_TRINITY from "../../src/plugin/system-prompt/trinity.txt"
import PROMPT_SYSTEM from "../../src/session/runner/prompt/system.txt"

const prompts = {
  "gpt-astra": PROMPT_ASTRA,
  gpt: PROMPT_GPT,
  "gpt-6.2": PROMPT_GPT_6_2,
  meta: PROMPT_META,
  runner: PROMPT_SYSTEM,
  trinity: PROMPT_TRINITY,
}

for (const [name, text] of Object.entries(prompts)) {
  test(`${name} identifies as MAGO KIT`, () => {
    expect(text).toContain("MAGO KIT")
    expect(text).not.toMatch(/\b(?:opencode|OpenCode)\b/)
  })
}

test("claude agent prompt identifies MAGO KIT", () => {
  const append = ClaudeSystemPrompt.make("review").append
  expect(append).toContain("You are running in MAGO KIT through the Claude Code harness")
  expect(append).toContain("# Agent role (from MAGO KIT)")
  expect(append).not.toMatch(/\b(?:opencode|OpenCode)\b/)
})
