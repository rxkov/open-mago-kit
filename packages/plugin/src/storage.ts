/**
 * @file packages/plugin/src/storage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Schema } from "effect"

/** StorageEntry — documented for Open MAGO Kit API/type reference. */
export interface StorageEntry {
  readonly key: string
  readonly value: Schema.Json
}

/** StorageScanOptions — documented for Open MAGO Kit API/type reference. */
export interface StorageScanOptions {
  readonly prefix: string
  readonly after?: string
  readonly limit?: number
}

/** StorageScanResult — documented for Open MAGO Kit API/type reference. */
export interface StorageScanResult {
  readonly entries: readonly StorageEntry[]
  readonly next?: string
}
