/**
 * @file packages/desktop/src/main/ipc-handlers/events.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Stream } from "effect"
import { EventRpcs } from "../../shared/ipc-rpc"
import { IpcPortHandoff } from "../ipc-transport"

/** eventHandlers — documented for Open MAGO Kit API/type reference. */
export const eventHandlers = EventRpcs.toLayer(
  Effect.gen(function* () {
    const handoff = yield* IpcPortHandoff

    return EventRpcs.of({
      DesktopEvents: (_request, context) => {
        const events = handoff.events(context.client.id)

        return events ? Stream.fromQueue(events) : Stream.empty
      },
    })
  }),
)
