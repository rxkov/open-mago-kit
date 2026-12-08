/**
 * @file packages/tui/src/component/use-connected.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { createMemo } from "solid-js"
import { useData } from "../context/data"
import { useLocation } from "../context/location"
import { hasConnectedProvider } from "../util/connected-provider"

/** useConnected — documented for Open MAGO Kit API/type reference. */
export function useConnected() {
  const data = useData()
  const location = useLocation()
  return createMemo(() =>
    hasConnectedProvider({
      integrations: data.location.integration.list(location.ref) ?? [],
      providers: data.location.provider.list(location.ref) ?? [],
      models: data.location.model.list(location.ref) ?? [],
    }),
  )
}
