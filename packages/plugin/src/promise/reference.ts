/**
 * @file packages/plugin/src/promise/reference.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ReferenceApi } from "@opencode/client/promise/api"
import type { ReferenceGitSource, ReferenceLocalSource } from "@opencode/client"
import type { Transform } from "./registration.js"

/** ReferenceEditor — documented for Open MAGO Kit API/type reference. */
export interface ReferenceEditor {
  add(name: string, source: ReferenceLocalSource | ReferenceGitSource): void
  remove(name: string): void
  list(): readonly (readonly [string, ReferenceLocalSource | ReferenceGitSource])[]
  get(name: string): ReferenceLocalSource | ReferenceGitSource | undefined
}

/** ReferenceDomain — documented for Open MAGO Kit API/type reference. */
export interface ReferenceDomain extends ReferenceApi {
  readonly transform: Transform<ReferenceEditor>
  readonly reload: () => Promise<void>
}
