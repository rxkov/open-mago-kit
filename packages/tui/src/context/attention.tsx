/**
 * @file packages/tui/src/context/attention.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Attention } from "@opencode/plugin/tui/context"
import { useRenderer } from "@opentui/solid"
import { createContext, onCleanup, useContext, type ParentProps } from "solid-js"
import { createTuiAttention } from "../attention"
import { useConfig } from "../config"

const AttentionContext = createContext<Attention>()

/** AttentionProvider — documented for Open MAGO Kit API/type reference. */
export function AttentionProvider(props: ParentProps) {
  const config = useConfig()
  const attention = createTuiAttention({
    renderer: useRenderer(),
    config: config.data,
  })
  onCleanup(() => attention.dispose())
  return <AttentionContext.Provider value={attention}>{props.children}</AttentionContext.Provider>
}

/** useAttention — documented for Open MAGO Kit API/type reference. */
export function useAttention() {
  const attention = useContext(AttentionContext)
  if (!attention) throw new Error("AttentionProvider is missing")
  return attention
}
