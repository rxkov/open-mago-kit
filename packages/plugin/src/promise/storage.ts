/**
 * @file packages/plugin/src/promise/storage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Schema } from "effect"
import type { StorageScanOptions, StorageScanResult } from "../storage.js"

/** StorageDomain — documented for Open MAGO Kit API/type reference. */
export interface StorageDomain {
  readonly get: (key: string) => Promise<Schema.Json | undefined>
  readonly set: (key: string, value: Schema.Json) => Promise<void>
  readonly remove: (key: string) => Promise<void>
  readonly scan: (options: StorageScanOptions) => Promise<StorageScanResult>
}
