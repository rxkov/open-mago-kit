/**
 * @file packages/desktop/src/main/env.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

interface ImportMetaEnv {
  readonly OPENCODE_CHANNEL: string
  readonly OPENCODE_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
