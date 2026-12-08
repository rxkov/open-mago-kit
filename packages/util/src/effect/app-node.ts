/**
 * @file packages/util/src/effect/app-node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { LayerNode } from "./layer-node.js"

/** tags — documented for Open MAGO Kit API/type reference. */
export const tags = LayerNode.tags({
  location: ["global"],
  global: [],
})

/** GlobalGraph — documented for Open MAGO Kit API/type reference. */
export type GlobalGraph<A, E = never> = LayerNode.Graph<A, E, (typeof tags.values)["global"]>
/** LocationGraph — documented for Open MAGO Kit API/type reference. */
export type LocationGraph<A, E = never> = LayerNode.Graph<A, E, (typeof tags.values)["location" | "global"]>

/** makeGlobalNode — documented for Open MAGO Kit API/type reference. */
export const makeGlobalNode = tags.make("global")
/** makeLocationNode — documented for Open MAGO Kit API/type reference. */
export const makeLocationNode = tags.make("location")

export * as Node from "./app-node.js"
