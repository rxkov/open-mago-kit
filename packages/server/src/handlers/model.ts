/**
 * @file packages/server/src/handlers/model.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Model } from "@opencode/core/model"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Api } from "../api"
import { response } from "../location"

/** ModelHandler — documented for Open MAGO Kit API/type reference. */
export const ModelHandler = HttpApiBuilder.group(Api, "server.model", (handlers) =>
  Effect.gen(function* () {
    return handlers
      .handle(
        "model.list",
        Effect.fn(function* (ctx) {
          const models = yield* Model.Service
          return yield* response(models.available(ctx.query.types))
        }),
      )
      .handle(
        "model.default",
        Effect.fn(function* () {
          const models = yield* Model.Service
          return yield* response(models.default())
        }),
      )
  }),
)
