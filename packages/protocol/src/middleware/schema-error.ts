/**
 * @file packages/protocol/src/middleware/schema-error.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { HttpApiMiddleware } from "effect/http-api"
import { InvalidRequestError } from "../errors.js"

/** SchemaErrorMiddleware — documented for Open MAGO Kit API/type reference. */
export class SchemaErrorMiddleware extends HttpApiMiddleware.Service<SchemaErrorMiddleware>()(
  "@opencode/HttpApiSchemaError",
  { error: InvalidRequestError },
) {}
