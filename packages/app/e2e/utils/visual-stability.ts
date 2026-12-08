/**
 * @file packages/app/e2e/utils/visual-stability.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Page, TestInfo } from "@playwright/test"
import { analyzeVisualObservations, analyzeVisualTraceByMarker } from "./visual-stability/analyzer"
import { stabilityPlan, type VisualStabilityOptions } from "./visual-stability/invariant"
import type { CapturedFrame, VisualStabilityTrace } from "./visual-stability/model"
import { markVisualProbe, startVisualProbe, stopVisualProbe } from "./visual-stability/probe"
import type { VisualRegionDefinition } from "./visual-stability/regions"
import { reportVisualStability } from "./visual-stability/reporter"

export * from "./visual-stability/index"

const capturedFrames = Symbol("capturedFrames")

/** startVisualStabilityProbe — documented for Open MAGO Kit API/type reference. */
export async function startVisualStabilityProbe(page: Page, regions: Record<string, VisualRegionDefinition>) {
  await startVisualProbe(page, regions)
}

/** stopVisualStabilityProbe — documented for Open MAGO Kit API/type reference. */
export async function stopVisualStabilityProbe(page: Page) {
  const result = await stopVisualProbe(page)
  const trace: VisualStabilityTrace = { markers: result.markers, samples: result.samples }
  Object.defineProperty(trace, capturedFrames, { value: result.frames })

  return trace
}

/** markVisualStability — documented for Open MAGO Kit API/type reference. */
export async function markVisualStability(page: Page, label: string) {
  await markVisualProbe(page, label)
}

/** analyzeVisualStability — documented for Open MAGO Kit API/type reference. */
export function analyzeVisualStability(trace: VisualStabilityTrace, options: VisualStabilityOptions = {}) {
  return analyzeVisualObservations(trace.samples, stabilityPlan(options))
}

/** analyzeVisualStabilityByMarker — documented for Open MAGO Kit API/type reference. */
export function analyzeVisualStabilityByMarker(trace: VisualStabilityTrace, options: VisualStabilityOptions = {}) {
  return analyzeVisualTraceByMarker(trace, stabilityPlan(options))
}

/** expectVisualStability — documented for Open MAGO Kit API/type reference. */
export async function expectVisualStability(
  testInfo: TestInfo,
  name: string,
  trace: VisualStabilityTrace,
  options: VisualStabilityOptions = {},
) {
  await reportVisualStability(
    testInfo,
    name,
    {
      ...trace,
      frames: (trace as VisualStabilityTrace & { [capturedFrames]?: CapturedFrame[] })[capturedFrames] ?? [],
    },
    stabilityPlan(options),
  )
}
