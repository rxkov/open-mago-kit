/**
 * @file packages/core/test/lib/permission.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Permission } from "@opencode/core/permission"
import { Effect, Layer } from "effect"

/** permissionLayer — documented for Open MAGO Kit API/type reference. */
export const permissionLayer = (overrides: Partial<Permission.Interface> = {}) =>
  Layer.mock(Permission.Service, { close: Effect.void, nested: () => Effect.void, ...overrides })

/** permissionService — documented for Open MAGO Kit API/type reference. */
export const permissionService = (overrides: Partial<Permission.Interface> = {}) =>
  Effect.runSync(
    Effect.gen(function* () {
      return yield* Permission.Service
    }).pipe(Effect.provide(permissionLayer(overrides))),
  )
