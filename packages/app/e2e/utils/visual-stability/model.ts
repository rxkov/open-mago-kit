/**
 * @file packages/app/e2e/utils/visual-stability/model.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type VisualRegionSample = {
  present: boolean
  visible: boolean
  inViewport: boolean
  cssHidden?: boolean
  top: number
  bottom: number
  layoutTop?: number
  layoutBottom?: number
  width: number
  height: number
  opacity: number
  count: number
  node: number
  label: string
  text: string
}

/** VisualViewportSample — documented for Open MAGO Kit API/type reference. */
export type VisualViewportSample = {
  top: number
  bottom: number
  scrollTop: number
  scrollHeight: number
  clientHeight: number
  distanceFromBottom: number
}

/** VisualObservation — documented for Open MAGO Kit API/type reference. */
export type VisualObservation<RegionName extends string = string> = {
  at: number
  regions: string extends RegionName
    ? Record<string, VisualRegionSample>
    : Partial<Record<RegionName, VisualRegionSample>>
  viewport?: VisualViewportSample
}

/** VisualMarker — documented for Open MAGO Kit API/type reference. */
export type VisualMarker = { at: number; label: string }

/** VisualStabilityTrace — documented for Open MAGO Kit API/type reference. */
export type VisualStabilityTrace<RegionName extends string = string> = {
  markers: VisualMarker[]
  samples: VisualObservation<RegionName>[]
}

/** CapturedFrame — documented for Open MAGO Kit API/type reference. */
export type CapturedFrame = { at: number; data: string }

/** VisualProbeResult — documented for Open MAGO Kit API/type reference. */
export type VisualProbeResult<RegionName extends string = string> = VisualStabilityTrace<RegionName> & {
  frames: CapturedFrame[]
}
