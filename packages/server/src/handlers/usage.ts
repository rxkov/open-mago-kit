/**
 * @file packages/server/src/handlers/usage.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { UsageLimits } from "@opencode/core/usage-limits"
import { ServiceUnavailableError } from "@opencode/protocol/errors"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Api } from "../api"
import { response } from "../location"

/** UsageHandler — documented for Open MAGO Kit API/type reference. */
export const UsageHandler = HttpApiBuilder.group(Api, "server.usage", (handlers) =>
  Effect.gen(function* () {
    return handlers.handle(
      "usage.limits",
      Effect.fn("server.usage.limits")(function* () {
        const limits = yield* UsageLimits.Service
        return yield* response(
          limits.get().pipe(
            Effect.map((info) => info ?? null),
            Effect.mapError((error) => new ServiceUnavailableError({ message: error.message, service: "opencode" })),
          ),
        )
      }),
    )
  }),
)
