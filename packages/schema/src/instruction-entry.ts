/**
 * @file packages/schema/src/instruction-entry.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as InstructionEntry from "./instruction-entry.js"

import { Schema } from "effect"

/**
 * Slash-free client-facing key for one API-managed instruction entry. The server
 * derives the namespaced Instructions key as `api/<key>`, keeping the
 * `api/*` namespace enforced by construction.
 */
export const Key = Schema.String.check(Schema.isPattern(/^[a-z0-9][a-z0-9._-]*$/u)).annotate({
  identifier: "InstructionEntry.Key",
  description: "Instruction entry key (lowercase alphanumerics plus . _ -)",
})
/** Key — documented for Open MAGO Kit API/type reference. */
export type Key = typeof Key.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  key: Key,
  value: Schema.Json.annotate({ description: "JSON value attached to the session's instructions" }),
}).annotate({ identifier: "InstructionEntry.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** Snapshot — documented for Open MAGO Kit API/type reference. */
export const Snapshot = Schema.Array(
  Schema.Struct({
    ...Info.fields,
    removed: Schema.Boolean,
  }),
).annotate({ identifier: "InstructionEntry.Snapshot" })
/** Snapshot — documented for Open MAGO Kit API/type reference. */
export type Snapshot = typeof Snapshot.Type

/** MaxValueBytes — documented for Open MAGO Kit API/type reference. */
export const MaxValueBytes = 256 * 1024

/** ValueTooLargeError — documented for Open MAGO Kit API/type reference. */
export class ValueTooLargeError extends Schema.TaggedError<ValueTooLargeError>()(
  "InstructionEntryValueTooLargeError",
  {
    actualBytes: Schema.Int,
    maxBytes: Schema.Int,
    message: Schema.String,
  },
  { httpApiStatus: 413 },
) {}
