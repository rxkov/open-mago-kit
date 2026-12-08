/**
 * @file packages/server/src/handlers/form.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Form } from "@opencode/core/form"
import { Effect } from "effect"
import { HttpApiBuilder } from "effect/http-api"
import { Api } from "../api"
import { response } from "../location"

/** FormHandler — documented for Open MAGO Kit API/type reference. */
export const FormHandler = HttpApiBuilder.group(Api, "server.form", (handlers) =>
  handlers.handle(
    "form.list",
    Effect.fn(function* () {
      const form = yield* Form.Service
      return yield* response(form.list())
    }),
  ),
)
