/**
 * @file packages/tui/src/prompt/traits.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { EditorTraits } from "@opentui/core"

/** PromptMode — documented for Open MAGO Kit API/type reference. */
export type PromptMode = "normal" | "shell"

/** PromptTraitsInput — documented for Open MAGO Kit API/type reference. */
export interface PromptTraitsInput {
  mode: PromptMode
  autocompleteVisible: boolean
}

/** PromptTraits — documented for Open MAGO Kit API/type reference. */
export type PromptTraits = EditorTraits & {
  owner: "opencode"
  role: "prompt"
}

/** The managed textarea keymap owns `suspend`; these traits only describe capture and status. */
export function computePromptTraits(input: PromptTraitsInput): PromptTraits {
  const capture =
    input.mode === "normal"
      ? input.autocompleteVisible
        ? (["escape", "navigate", "submit", "tab"] as const)
        : (["tab"] as const)
      : undefined
  return {
    capture,
    status: input.mode === "shell" ? "SHELL" : undefined,
    owner: "opencode",
    role: "prompt",
  }
}
