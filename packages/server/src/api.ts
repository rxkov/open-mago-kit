/**
 * @file packages/server/src/api.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { makeDefaultApi } from "@opencode/protocol/api"
import { LocationMiddleware } from "./location"
import { FormLocationMiddleware } from "./middleware/form-location"
import { SessionLocationMiddleware } from "./middleware/session-location"

/** Api — documented for Open MAGO Kit API/type reference. */
export const Api = makeDefaultApi({
  locationMiddleware: LocationMiddleware,
  // FormLocationMiddleware contains the temporary `sessionID === "global"` MCP elicitation hack.
  // Do not use that sentinel with general session APIs.
  formLocationMiddleware: FormLocationMiddleware,
  sessionLocationMiddleware: SessionLocationMiddleware,
})
