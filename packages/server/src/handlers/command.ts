/**
 * @file packages/server/src/handlers/command.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Command } from "@opencode/core/command"
import { HttpApiBuilder } from "effect/http-api"
import { Api } from "../api"
import { response } from "../location"

/** CommandHandler — documented for Open MAGO Kit API/type reference. */
export const CommandHandler = HttpApiBuilder.group(Api, "server.command", (handlers) =>
  handlers.handle("command.list", () => response(Command.Service.use((command) => command.list()))),
)
