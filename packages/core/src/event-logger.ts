/**
 * @file packages/core/src/event-logger.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as EventLogger from "./event-logger.js"

import { Effect, Layer } from "effect"
import { makeGlobalNode } from "@opencode/util/effect/app-node"
import { Bus } from "./bus.js"

const EVENT_TYPES = new Set(["agent.updated", "provider.updated", "model.updated", "command.updated", "config.updated"])

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = Layer.effectDiscard(
  Effect.gen(function* () {
    const bus = yield* Bus.Service
    const unsubscribe = yield* bus.listen((event) =>
      EVENT_TYPES.has(event.type) ? Effect.logInfo("event", { event }) : Effect.void,
    )
    yield* Effect.addFinalizer(() => unsubscribe)
  }),
)

/** node — documented for Open MAGO Kit API/type reference. */
export const node = makeGlobalNode({ name: "event-logger", layer, deps: [Bus.node] })
