/**
 * @file services/site/src/routes/download/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type DownloadPlatform =
  | `darwin-${"x64" | "aarch64"}-dmg`
  | `windows-${"x64" | "aarch64"}-nsis`
  | `linux-${"x64" | "aarch64"}-${"deb" | "rpm" | "appimage"}`
