/**
 * @file packages/desktop/src/main/paths.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as DesktopPaths from "./paths"

import { Effect, Path } from "effect"

/** Resolved — documented for Open MAGO Kit API/type reference. */
export interface Resolved {
  readonly developmentResourcesRoot: string
  readonly preloadPath: string
  readonly rendererRoot: string
}

/** resolve — documented for Open MAGO Kit API/type reference. */
export const resolve = Effect.gen(function* () {
  const path = yield* Path.Path
  const root = path.dirname(yield* path.fromFileUrl(new URL(import.meta.url)))

  return {
    developmentResourcesRoot: path.join(root, "../../resources"),
    preloadPath: path.join(root, "../preload/index.cjs"),
    rendererRoot: path.join(root, "../renderer"),
  } satisfies Resolved
}).pipe(Effect.orDie)
