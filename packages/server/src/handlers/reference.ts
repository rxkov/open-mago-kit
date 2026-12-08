/**
 * @file packages/server/src/handlers/reference.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Reference } from "@opencode/core/reference"
import { HttpApiBuilder } from "effect/http-api"
import { Api } from "../api"
import { response } from "../location"

/** ReferenceHandler — documented for Open MAGO Kit API/type reference. */
export const ReferenceHandler = HttpApiBuilder.group(Api, "server.reference", (handlers) =>
  handlers.handle("reference.list", () => response(Reference.Service.use((reference) => reference.list()))),
)
