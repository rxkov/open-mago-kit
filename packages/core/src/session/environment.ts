/**
 * @file packages/core/src/session/environment.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionEnvironment from "./environment.js"

import { Context, Effect, Layer } from "effect"
import { makeGlobalNode } from "@opencode/util/effect/app-node"
import { SessionSchema } from "./schema.js"

/** Variables — documented for Open MAGO Kit API/type reference. */
export type Variables = Readonly<Record<string, string>>

/** Interface — documented for Open MAGO Kit API/type reference. */
export interface Interface {
  readonly get: (sessionID: SessionSchema.ID) => Effect.Effect<Variables | undefined>
  readonly set: (sessionID: SessionSchema.ID, variables: Variables) => Effect.Effect<void>
  readonly clear: (sessionID: SessionSchema.ID) => Effect.Effect<void>
}

/** Service — documented for Open MAGO Kit API/type reference. */
export class Service extends Context.Service<Service, Interface>()("@opencode/SessionEnvironment") {}

const layer = Layer.sync(Service, () => {
  const environments = new Map<SessionSchema.ID, Variables>()

  return Service.of({
    get: (sessionID) => Effect.sync(() => environments.get(sessionID)),
    set: (sessionID, variables) =>
      Effect.sync(() => {
        environments.set(sessionID, { ...variables })
      }),
    clear: (sessionID) =>
      Effect.sync(() => {
        environments.delete(sessionID)
      }),
  })
})

/** node — documented for Open MAGO Kit API/type reference. */
export const node = makeGlobalNode({ service: Service, layer, deps: [] })
