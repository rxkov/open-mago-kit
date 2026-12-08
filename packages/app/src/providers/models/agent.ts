/**
 * @file packages/app/src/providers/models/agent.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export function hasCustomAgent(items: Array<{ native?: boolean }>) {
  return items.some((item) => item.native === false)
}

/** resolveAgent — documented for Open MAGO Kit API/type reference. */
export function resolveAgent<T extends { name: string }>(items: T[], name?: string) {
  return items.find((item) => item.name === name) ?? items.find((item) => item.name === "build") ?? items[0]
}
