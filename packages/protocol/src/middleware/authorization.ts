/**
 * @file packages/protocol/src/middleware/authorization.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { HttpApiMiddleware } from "effect/http-api"
import { UnauthorizedError } from "../errors.js"

/** Authorization — documented for Open MAGO Kit API/type reference. */
export class Authorization extends HttpApiMiddleware.Service<Authorization>()("@opencode/HttpApiAuthorization", {
  error: UnauthorizedError,
}) {}
