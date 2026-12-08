/**
 * @file packages/desktop/src/shared/ipc-contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// The sidecar password never crosses into the renderer; the main process adds it to sidecar requests.
/** ServerReadyData — documented for Open MAGO Kit API/type reference. */
export type ServerReadyData = {
  url: string
}

/** TitlebarTheme — documented for Open MAGO Kit API/type reference. */
export type TitlebarTheme = {
  mode: "light" | "dark"
  scheme?: "system" | "light" | "dark"
}

/** TaskbarProgressMode — documented for Open MAGO Kit API/type reference. */
export type TaskbarProgressMode = "none" | "indeterminate" | "paused" | "error"

/** TaskbarProgressSummary — documented for Open MAGO Kit API/type reference. */
export type TaskbarProgressSummary = {
  readonly waiting: number
  readonly failed: boolean
  readonly busy: boolean
}

/** Maps a window's open-tab summary to the Windows taskbar progress bar mode. */
export function selectTaskbarProgressMode(summary: TaskbarProgressSummary): TaskbarProgressMode {
  if (summary.waiting > 0) return "paused"

  if (summary.failed) return "error"

  if (summary.busy) return "indeterminate"

  return "none"
}

/** FatalRendererError — documented for Open MAGO Kit API/type reference. */
export type FatalRendererError = {
  error: string
  url: string
  version?: string
  platform: string
  os?: string
}

/** DirectoryPickerOptions — documented for Open MAGO Kit API/type reference. */
export type DirectoryPickerOptions = {
  multiple?: boolean
  title?: string
  defaultPath?: string
}

/** FilePickerOptions — documented for Open MAGO Kit API/type reference. */
export type FilePickerOptions = DirectoryPickerOptions & {
  extensions?: string[]
}

/** PickedFiles — documented for Open MAGO Kit API/type reference. */
export type PickedFiles = {
  token: string
  files: { path: string; name: string; size: number }[]
}

/** SaveFilePickerOptions — documented for Open MAGO Kit API/type reference. */
export type SaveFilePickerOptions = {
  title?: string
  defaultPath?: string
}

/** ClipboardImage — documented for Open MAGO Kit API/type reference. */
export type ClipboardImage = {
  buffer: ArrayBuffer
  width: number
  height: number
}
