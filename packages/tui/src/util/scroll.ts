/**
 * @file packages/tui/src/util/scroll.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { MacOSScrollAccel, type ScrollAcceleration } from "@opentui/core"

/** ScrollConfig — documented for Open MAGO Kit API/type reference. */
export type ScrollConfig = {
  scroll?: {
    acceleration?: boolean
    speed?: number
  }
}

/** CustomSpeedScroll — documented for Open MAGO Kit API/type reference. */
export class CustomSpeedScroll implements ScrollAcceleration {
  constructor(private speed: number) {}

  tick(_now?: number): number {
    return this.speed
  }

  reset(): void {}
}

/** getScrollAcceleration — documented for Open MAGO Kit API/type reference. */
export function getScrollAcceleration(config?: ScrollConfig): ScrollAcceleration {
  if (config?.scroll?.acceleration) {
    return new MacOSScrollAccel()
  }
  if (config?.scroll?.speed !== undefined) {
    return new CustomSpeedScroll(config.scroll.speed)
  }

  return new CustomSpeedScroll(3)
}
