/**
 * @file packages/app/src/runtime/plugin/attachment.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createContext, useContext } from "solid-js"
import type { createPluginAttachment } from "./host-apis"

// Apart from `host-apis.tsx`, so session code such as the side panels reads the attachment without loading the HostApis.
const AttachmentContext = createContext<ReturnType<typeof createPluginAttachment>>()

/** usePluginAttachment — documented for Open MAGO Kit API/type reference. */
export function usePluginAttachment() {
  const value = useContext(AttachmentContext)

  if (!value) throw new Error("Plugin attachment is unavailable")

  return value
}

/** PluginAttachmentProvider — documented for Open MAGO Kit API/type reference. */
export const PluginAttachmentProvider = AttachmentContext.Provider
