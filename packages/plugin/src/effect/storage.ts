/**
 * @file packages/plugin/src/effect/storage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Effect, Schema } from "effect"
import type { StorageScanOptions, StorageScanResult } from "../storage.js"

/** StorageDomain — documented for Open MAGO Kit API/type reference. */
export interface StorageDomain {
  readonly get: (key: string) => Effect.Effect<Schema.Json | undefined>
  readonly set: (key: string, value: Schema.Json) => Effect.Effect<void>
  readonly remove: (key: string) => Effect.Effect<void>
  readonly scan: (options: StorageScanOptions) => Effect.Effect<StorageScanResult>
}
