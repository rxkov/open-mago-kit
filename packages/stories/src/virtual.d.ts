/**
 * @file packages/stories/src/virtual.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "virtual:story-index" {
  /** findStory — documented for Open MAGO Kit API/type reference. */
  export function findStory(
    id: string,
  ): { load: () => Promise<{ [name: string]: unknown }>; name: string; file: string } | undefined
}
