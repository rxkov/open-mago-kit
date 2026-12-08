/**
 * @file packages/core/src/environment/unavailable.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Layer, PlatformError } from "effect"
import { ChildProcessSpawner, make } from "effect/process/ChildProcessSpawner"

/** spawner — documented for Open MAGO Kit API/type reference. */
export const spawner = make(() =>
  Effect.fail(
    PlatformError.systemError({
      _tag: "Unknown",
      module: "Environment",
      method: "spawn",
      description: "This location has no execution plane: no workspace is attached and the host cannot spawn processes",
    }),
  ),
)

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = Layer.succeed(ChildProcessSpawner, spawner)

export * as EnvironmentUnavailable from "./unavailable.js"
