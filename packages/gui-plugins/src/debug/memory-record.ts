/**
 * @file packages/gui-plugins/src/debug/memory-record.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProcessMetric } from "electron"
import { Schema } from "effect"

/** RendererMemory — documented for Open MAGO Kit API/type reference. */
export const RendererMemory = Schema.Struct({
  jsHeap: Schema.NullOr(Schema.Struct({ used: Schema.Number, total: Schema.Number, limit: Schema.Number })),
  domElements: Schema.Number,
})

/** RendererRecord — documented for Open MAGO Kit API/type reference. */
export type RendererRecord = {
  id: number
  pid: number
  type: string
  sample?: typeof RendererMemory.Type
  error?: string
}

/** memoryRecord — documented for Open MAGO Kit API/type reference. */
export function memoryRecord(metrics: ProcessMetric[], renderers: RendererRecord[], preciseJsHeap: boolean) {
  return {
    timestamp: new Date().toISOString(),
    mainPid: process.pid,
    nativeMemoryUnit: "KiB",
    jsHeapUnit: "bytes",
    preciseJsHeap,
    processes: metrics.map((metric) => ({
      type: metric.type,
      pid: metric.pid,
      workingSetSize: metric.memory.workingSetSize,
      // Electron exposes privateBytes only on Windows. Null means unavailable, not zero.
      privateBytes: metric.memory.privateBytes ?? null,
    })),
    renderers: renderers.map((renderer) => ({
      ...renderer,
      nativeMemory: metrics.find((metric) => metric.pid === renderer.pid)?.memory ?? null,
    })),
  }
}
