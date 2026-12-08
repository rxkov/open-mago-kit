/**
 * @file packages/desktop/src/renderer/env.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ElectronNative } from "../preload/types"

declare global {
  interface ImportMetaEnv {
    readonly OPENCODE_TEST_ONBOARDING: boolean
  }

  interface Window {
    electron: ElectronNative
  }
}
