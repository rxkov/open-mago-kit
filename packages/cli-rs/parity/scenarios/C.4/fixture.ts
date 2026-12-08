/**
 * @file packages/cli-rs/parity/scenarios/C.4/fixture.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Shared routes for the C.4 `api` cases.
import type { Route } from "../../lib/fake-server"

/** openapi — documented for Open MAGO Kit API/type reference. */
export const openapi: Route = {
  path: "/openapi.json",
  json: {
    paths: {
      "/api/session": { parameters: [], get: { operationId: "session.list" } },
      "/api/session/{sessionID}": {
        get: { operationId: "session.get" },
        delete: { operationId: "session.remove" },
      },
    },
  },
}
