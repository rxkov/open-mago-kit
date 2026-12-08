/**
 * @file packages/cli/src/commands/handlers/service/unset.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Option } from "effect"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { ServiceConfig } from "../../../services/service-config"

export default Runtime.handler(
  Commands.commands.service.commands.unset,
  Effect.fn("cli.service.unset")(function* (input) {
    yield* ServiceConfig.unset(input.key, Option.getOrUndefined(input.name))
  }),
)
