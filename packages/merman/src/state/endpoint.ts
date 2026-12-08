/**
 * @file packages/merman/src/state/endpoint.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function stateDiagramStartMarkerId(scope?: string): string {
  return scope ? `${scope}.__start` : "__start"
}

/** stateDiagramEndMarkerId — documented for Open MAGO Kit API/type reference. */
export function stateDiagramEndMarkerId(scope?: string): string {
  return scope ? `${scope}.__end` : "__end"
}

/** stateDiagramMarkerId — documented for Open MAGO Kit API/type reference. */
export function stateDiagramMarkerId(position: "from" | "to", scope?: string): string {
  return position === "from" ? stateDiagramStartMarkerId(scope) : stateDiagramEndMarkerId(scope)
}

/** normalizeStateDiagramEndpoint — documented for Open MAGO Kit API/type reference. */
export function normalizeStateDiagramEndpoint(value: string, position: "from" | "to", scope?: string): string {
  return value === "[*]" ? stateDiagramMarkerId(position, scope) : value
}
