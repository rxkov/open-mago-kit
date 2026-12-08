/**
 * @file packages/tui/src/context/event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { OpenCodeEvent } from "@opencode/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type OpenCodeEventMap = { [Type in OpenCodeEvent["type"]]: Extract<OpenCodeEvent, { type: Type }> }

/** useEvent — documented for Open MAGO Kit API/type reference. */
export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: OpenCodeEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends OpenCodeEvent["type"]>(
    type: T,
    handler: (event: OpenCodeEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
