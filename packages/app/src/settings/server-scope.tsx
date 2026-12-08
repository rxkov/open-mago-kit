/**
 * @file packages/app/src/settings/server-scope.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ParentProps } from "solid-js"
import { ModelsProvider } from "@/providers/models/models"
import { ServerProvider } from "@/runtime/server/current"
import { ServerConnection } from "@/runtime/server/registry"

/** SettingsServerDataScope — documented for Open MAGO Kit API/type reference. */
export function SettingsServerDataScope(props: ParentProps<{ server: ServerConnection.Any; directory?: string }>) {
  return (
    <ServerProvider conn={props.server}>
      <ModelsProvider directory={props.directory}>{props.children}</ModelsProvider>
    </ServerProvider>
  )
}
