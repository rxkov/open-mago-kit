/**
 * @file packages/cli/src/virtual.d.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

declare module "virtual:opencode-app-assets" {
  /** Reads the embedded web UI archive (see `app-archive.ts`); each build supplies it from its own embedded files. */
  const read: () => Uint8Array
  export default read
}
