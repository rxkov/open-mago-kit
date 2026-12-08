/**
 * @file packages/cli/src/commands/handlers/service/set.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Option } from "effect"
import { Commands } from "../../commands"
import { Runtime } from "../../../framework/runtime"
import { ServiceConfig } from "../../../services/service-config"

export default Runtime.handler(
  Commands.commands.service.commands.set,
  Effect.fn("cli.service.set")(function* (input) {
    yield* ServiceConfig.set(input.key, input.value, Option.getOrUndefined(input.nestedValue))
  }),
)
