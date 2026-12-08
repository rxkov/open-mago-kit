/**
 * @file packages/schema/src/integration-id.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** IntegrationID — documented for Open MAGO Kit API/type reference. */
export const IntegrationID = Schema.String.pipe(
  Schema.brand("Integration.ID"),
  Schema.annotate({ identifier: "Integration.ID" }),
)
/** IntegrationID — documented for Open MAGO Kit API/type reference. */
export type IntegrationID = typeof IntegrationID.Type

/** IntegrationMethodID — documented for Open MAGO Kit API/type reference. */
export const IntegrationMethodID = Schema.String.pipe(
  Schema.brand("Integration.MethodID"),
  Schema.annotate({ identifier: "Integration.MethodID" }),
)
/** IntegrationMethodID — documented for Open MAGO Kit API/type reference. */
export type IntegrationMethodID = typeof IntegrationMethodID.Type
