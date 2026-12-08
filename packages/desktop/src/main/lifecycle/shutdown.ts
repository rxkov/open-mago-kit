/**
 * @file packages/desktop/src/main/lifecycle/shutdown.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Shutdown from "./shutdown"

import { Context, Effect, Layer } from "effect"

/** Something the app stops before it exits, and starts again when a restart handoff fails. */
export interface Participant {
  readonly stop: Effect.Effect<void>
  readonly resume: Effect.Effect<void>
}

/** Interface — documented for Open MAGO Kit API/type reference. */
export interface Interface {
  readonly add: (participant: Participant) => Effect.Effect<() => void>
  readonly stop: Effect.Effect<void>
  readonly resume: Effect.Effect<void>
}

/** Service — documented for Open MAGO Kit API/type reference. */
export class Service extends Context.Service<Service, Interface>()("opencode/desktop/Shutdown") {}

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const participants = new Set<Participant>()

    const each = (step: (participant: Participant) => Effect.Effect<void>) =>
      Effect.suspend(() => Effect.forEach(participants, step, { concurrency: "unbounded", discard: true }))

    return Service.of({
      add: (participant) =>
        Effect.sync(() => {
          participants.add(participant)

          return () => participants.delete(participant)
        }),
      stop: each((participant) => participant.stop),
      resume: each((participant) => participant.resume),
    })
  }),
)
