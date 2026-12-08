/**
 * @file packages/httpapi-codegen/test/generated/client-error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** ClientError — documented for Open MAGO Kit API/type reference. */
export class ClientError extends Schema.TaggedError<ClientError>()("ClientError", {
  cause: Schema.Defect(),
}) {}
