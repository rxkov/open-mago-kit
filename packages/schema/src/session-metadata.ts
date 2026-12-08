/**
 * @file packages/schema/src/session-metadata.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/**
 * Host-supplied session annotations, durable and opaque to core. Keys are
 * arbitrary; values must be JSON-serializable. Children and forks inherit
 * the parent's current metadata unless the creator supplies its own.
 */
export const SessionMetadata = Schema.Record(Schema.String, Schema.Json).annotate({
  identifier: "Session.Metadata",
})
/** SessionMetadata — documented for Open MAGO Kit API/type reference. */
export type SessionMetadata = typeof SessionMetadata.Type
