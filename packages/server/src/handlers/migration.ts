/**
 * @file packages/server/src/handlers/migration.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { V1Migration } from "@opencode/core/database/v1-migration"
import { HttpApiBuilder } from "effect/http-api"
import { Effect } from "effect"
import { Api } from "../api"

/** MigrationHandler — documented for Open MAGO Kit API/type reference. */
export const MigrationHandler = HttpApiBuilder.group(Api, "server.migration", (handlers) =>
  handlers.handle(
    "migration.v1.status",
    Effect.fn(function* () {
      return yield* V1Migration.status()
    }),
  ),
)
