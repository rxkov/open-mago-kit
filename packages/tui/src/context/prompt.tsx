/**
 * @file packages/tui/src/context/prompt.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createSimpleContext } from "./helper"
import type { PromptRef } from "../component/prompt"

/** export — documented for Open MAGO Kit API/type reference. */
export const { use: usePromptRef, provider: PromptRefProvider } = createSimpleContext({
  name: "PromptRef",
  init: () => {
    let current: PromptRef | undefined

    return {
      get current() {
        return current
      },
      set(ref: PromptRef | undefined) {
        current = ref
      },
    }
  },
})
