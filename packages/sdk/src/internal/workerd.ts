/**
 * @file packages/sdk/src/internal/workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WorkerdProfile from "./workerd"

import type { Config } from "@opencode/schema/config"
import { ServerWorkerd } from "@opencode/server/workerd"

/** Configuration — documented for Open MAGO Kit API/type reference. */
export type Configuration = Omit<typeof Config.Info.Encoded, "plugins">

/** Options — documented for Open MAGO Kit API/type reference. */
export interface Options extends Omit<ServerWorkerd.Options, "password" | "config"> {
  readonly config?: Configuration
}

/** make — documented for Open MAGO Kit API/type reference. */
export function make({ config, ...options }: Options) {
  const server = {
    ...options,
    config: config === undefined ? undefined : { content: JSON.stringify(config) },
  }
  return {
    options: ServerWorkerd.serverOptions(server),
    replacements: ServerWorkerd.replacements(server),
  }
}
