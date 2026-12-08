/**
 * @file packages/plugin/src/effect/event.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { EventSubscribeInput, EventSubscribeOutput, SelectedEvent } from "@opencode/client/effect/api"
import type { Stream } from "effect"

type EventType = NonNullable<EventSubscribeInput["types"]>[number]

/** EventDomain — documented for Open MAGO Kit API/type reference. */
export interface EventDomain {
  readonly subscribe: <Type extends EventType = EventType>(input?: {
    readonly types?: ReadonlyArray<Type>
  }) => Stream.Stream<SelectedEvent<EventSubscribeOutput, Type>, unknown>
}
