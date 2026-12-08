/**
 * @file packages/cli/dev/host.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Effect, Fiber, FileSystem } from "effect"
import type { TuiInput } from "@opencode/tui"
import type { Global } from "@opencode/util/global"
import type { Route } from "../../tui/src/context/route"

/** Run — documented for Open MAGO Kit API/type reference. */
export type Run = (input: TuiInput) => Effect.Effect<void, unknown, Global.Service | FileSystem.FileSystem>

export declare const host: {
  active?: Fiber.Fiber<void, unknown>
  mount?: (app: Run) => Promise<void>
  stop?: () => Promise<void>
  reset?: () => void
  recover?: () => boolean
  settle?: () => void
  route?: Route
}
