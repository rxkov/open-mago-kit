/**
 * @file packages/tui/src/simulation/semantics.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Renderable } from "@opentui/core"
import type { SimulationProtocol } from "@opencode/simulation/protocol"

type Definition = Omit<SimulationProtocol.Frontend.SemanticNode, "id" | "element" | "parent">

const key = Symbol.for("opencode.simulation.semantics")

const bind = (definition: () => Definition) => (renderable: Renderable) => {
  Object.defineProperty(renderable, key, { value: definition, configurable: true })
}

/** SimulationSemantics — documented for Open MAGO Kit API/type reference. */
export const SimulationSemantics = { bind }
