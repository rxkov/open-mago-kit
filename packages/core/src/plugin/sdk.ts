/**
 * @file packages/core/src/plugin/sdk.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SdkPlugins from "./sdk.js"

import type { Plugin } from "@opencode/plugin/effect/plugin"
import { Context, Effect, Layer } from "effect"
import { makeGlobalNode } from "@opencode/util/effect/app-node"
import { Bus } from "../bus.js"
import type { Generation } from "../plugin.js"

/** Updated — documented for Open MAGO Kit API/type reference. */
export const Updated = Bus.ephemeral({ type: "sdk.plugin.updated", schema: {} })

/**
 * Holds the plugins an embedder (the `@opencode/sdk` host) contributes,
 * so the application loader can add them on every Location boot through its
 * ordinary generation path. Registration publishes an unlocated update so every booted Location
 * reloads its plugin generation from the shared store.
 *
 * Each host-global layer owns one private store. Location graphs reuse that
 * layer through Effect's memoization, so separate hosts remain isolated while
 * every Location in one host sees the same registrations.
 */
export interface Interface {
  readonly register: (plugin: Plugin) => Effect.Effect<void>
  readonly all: () => readonly Generation[]
}

/** Service — documented for Open MAGO Kit API/type reference. */
export class Service extends Context.Service<Service, Interface>()("@opencode/SdkPlugins") {}

/** layer — documented for Open MAGO Kit API/type reference. */
export const layer = Layer.effect(
  Service,
  Effect.gen(function* () {
    const bus = yield* Bus.Service
    const plugins = new Map<string, Generation>()
    let revision = 0
    return Service.of({
      register: (plugin) =>
        Effect.sync(() => {
          plugins.set(plugin.id, { ...plugin, revision: String(++revision), source: { type: "sdk" } })
        }).pipe(Effect.andThen(bus.publish(Updated, {}, { global: true })), Effect.asVoid),
      all: () => [...plugins.values()],
    })
  }),
)

/** node — documented for Open MAGO Kit API/type reference. */
export const node = makeGlobalNode({ service: Service, layer, deps: [Bus.node] })
