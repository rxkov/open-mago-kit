/**
 * @file packages/data/app/src/global.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

/// <reference types="@solidjs/start/env" />

interface ImportMetaEnv {
  /** The data site feature flags on in this build, comma-separated (src/lib/flags.ts). */
  readonly DATA_FLAGS: string
}
