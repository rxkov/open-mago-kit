/**
 * @file packages/core/src/plugin/instance.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as InstancePlugins from "./instance.js"

import type { Plugin } from "@opencode/plugin/effect/plugin"
import { Context, Layer } from "effect"
import { makeLocationNode } from "@opencode/util/effect/app-node"
import type { Generation } from "../plugin.js"

/**
 * Holds the plugins one instance is born with. Unlike the host-global
 * `SdkPlugins` store, this list is a birth argument of a single instance:
 * `Instance.layer` binds it through the replacement mechanism, so two
 * instances in one process can carry different plugins. The list is immutable
 * for the instance's lifetime; runtime dynamism lives inside plugins through
 * the container transform/reload APIs.
 *
 * Config plugin operations may disable instance plugins by id, matching
 * `SdkPlugins` behavior.
 */
export type List = readonly Plugin[]

/** Interface — documented for Open MAGO Kit API/type reference. */
export interface Interface {
  readonly all: () => readonly Generation[]
}

/** Service — documented for Open MAGO Kit API/type reference. */
export class Service extends Context.Service<Service, Interface>()("@opencode/InstancePlugins") {}

/** node — documented for Open MAGO Kit API/type reference. */
export const node = makeLocationNode({
  service: Service,
  layer: bound([]),
  deps: [],
})

// The constant revision is load-bearing: the plugin registry treats an
// unchanged (id, revision) pair as the same plugin across activations, which
// is only correct because a bound list never changes after creation.
// `source: "sdk"` means host-contributed; an instance list is the
// per-instance form of the same channel.
/** bound — documented for Open MAGO Kit API/type reference. */
export function bound(plugins: List) {
  const duplicates = plugins.filter((plugin, index) => plugins.findIndex((other) => other.id === plugin.id) !== index)
  if (duplicates.length > 0) {
    throw new Error(`duplicate instance plugin ids: ${duplicates.map((plugin) => plugin.id).join(", ")}`)
  }
  const stamped = plugins.map((plugin): Generation => ({ ...plugin, revision: "instance", source: { type: "sdk" } }))
  return Layer.succeed(Service, Service.of({ all: () => stamped }))
}
