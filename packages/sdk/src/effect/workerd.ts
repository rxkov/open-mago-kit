/**
 * @file packages/sdk/src/effect/workerd.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as OpenCodeWorkerd from "./workerd"

import { Effect, Layer } from "effect"
import type { Config, Scope } from "effect"
import { WorkerdProfile } from "../internal/workerd"
import { OpenCode } from "./opencode"

/** Configuration — documented for Open MAGO Kit API/type reference. */
export type Configuration = WorkerdProfile.Configuration

/** CreateOptions — documented for Open MAGO Kit API/type reference. */
export interface CreateOptions<R = never> extends WorkerdProfile.Options {
  readonly log?: OpenCode.CreateOptions["log"]
  readonly plugins?: OpenCode.CreateOptions["plugins"]
  readonly workspaceProviders?: OpenCode.CreateOptions["workspaceProviders"]
  readonly instances?: OpenCode.CreateOptions<R>["instances"]
}

/** Interface — documented for Open MAGO Kit API/type reference. */
export type Interface = OpenCode.Interface & {
  /** Suspends any workspaces past their idle threshold; run from the Durable Object's `alarm()` method. */
  readonly alarm: Effect.Effect<void>
}

/** create — documented for Open MAGO Kit API/type reference. */
export const create = <R = never>(
  options: CreateOptions<R>,
): Effect.Effect<Interface, Config.ConfigError | Error, Scope.Scope | R> => {
  const profile = WorkerdProfile.make(options)
  return OpenCode.create(
    {
      ...profile.options,
      log: options.log,
      plugins: options.plugins,
      workspaceProviders: options.workspaceProviders,
      instances: options.instances,
    },
    { overrides: profile.replacements },
  ).pipe(
    Effect.map((opencode) => ({
      ...opencode,
      alarm: Effect.asVoid(opencode.workspace.suspendIdle()),
    })),
  )
}

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = <R = never>(
  options: CreateOptions<R>,
): Layer.Layer<OpenCode.Service, Config.ConfigError | Error, Exclude<R, Scope.Scope>> =>
  Layer.effect(OpenCode.Service, create(options))

/** Requirements — documented for Open MAGO Kit API/type reference. */
export type Requirements = Scope.Scope
