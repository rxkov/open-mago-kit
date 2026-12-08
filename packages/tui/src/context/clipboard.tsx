/**
 * @file packages/tui/src/context/clipboard.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createContext, type JSX, useContext } from "solid-js"

/** ClipboardContent — documented for Open MAGO Kit API/type reference. */
export type ClipboardContent = Readonly<{ data: string; mime: string }>
/** ClipboardService — documented for Open MAGO Kit API/type reference. */
export type ClipboardService = Readonly<{
  read(): Promise<ClipboardContent | undefined>
  write(text: string): Promise<void>
}>

const ClipboardContext = createContext<ClipboardService>()

/** ClipboardProvider — documented for Open MAGO Kit API/type reference. */
export function ClipboardProvider(props: { value: ClipboardService; children: JSX.Element }) {
  return <ClipboardContext.Provider value={props.value}>{props.children}</ClipboardContext.Provider>
}

/** useClipboard — documented for Open MAGO Kit API/type reference. */
export function useClipboard() {
  const value = useContext(ClipboardContext)
  if (!value) throw new Error("useClipboard must be used within a ClipboardProvider")
  return value
}
