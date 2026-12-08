/**
 * @file packages/desktop/src/preload/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { StorageSnapshot, WindowSnapshot } from "../shared/ipc-transport"
import type { WindowBootstrap } from "../shared/window-bootstrap"

/** ElectronNative — documented for Open MAGO Kit API/type reference. */
export type ElectronNative = {
  windowID: string
  bootstrap: WindowBootstrap
  storageSnapshot: Promise<StorageSnapshot>
  plugins: Promise<WindowSnapshot["plugins"]>
  getPathForFile(file: File): string
}
