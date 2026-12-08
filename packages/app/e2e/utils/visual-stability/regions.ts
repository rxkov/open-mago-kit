/**
 * @file packages/app/e2e/utils/visual-stability/regions.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type VisualRegionDefinition = {
  selector: string
  closest?: string
  opacitySelectors?: readonly string[]
}

/** defineVisualRegions — documented for Open MAGO Kit API/type reference. */
export function defineVisualRegions<const Regions extends Record<string, VisualRegionDefinition>>(regions: Regions) {
  return regions
}

/** mapVisualRegions — documented for Open MAGO Kit API/type reference. */
export function mapVisualRegions<const Regions extends Record<string, VisualRegionDefinition>, Result>(
  regions: Regions,
  map: (region: Regions[keyof Regions], name: keyof Regions) => Result,
) {
  return Object.fromEntries(
    Object.entries(regions).map(([name, region]) => [name, map(region as Regions[keyof Regions], name)]),
  ) as { [Name in keyof Regions]: Result }
}
