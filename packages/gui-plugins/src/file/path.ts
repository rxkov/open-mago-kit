/**
 * @file packages/gui-plugins/src/file/path.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { encodeFilePath } from "@opencode/util/path"
import type { Files } from "@opencode/plugin/gui"

/** pathToFileUrl — documented for Open MAGO Kit API/type reference. */
export function pathToFileUrl(filepath: string): string {
  return `file://${encodeFilePath(filepath)}`
}

/** A file tab id is "//" and the encoded path, so its stored key stays the `file://<path>` it was before plugins. */
export const fileTabId = (file: Files, path: string) => `//${encodeFilePath(file.resolve(path))}`

/** fileTabPath — documented for Open MAGO Kit API/type reference. */
export const fileTabPath = (file: Files, id: string) => file.resolve(`file:${id}`)

/** isFileTab — documented for Open MAGO Kit API/type reference. */
export const isFileTab = (id: string) => id.startsWith("//")

/** resolveOpenInAppPath — documented for Open MAGO Kit API/type reference. */
export function resolveOpenInAppPath(root: string, path: string) {
  if (!path) return root

  if (path.startsWith("skill://")) return path

  const windowsRoot = root.startsWith("\\\\") || /^[A-Za-z]:[\\/]/.test(root)

  if (path.startsWith("/") || (windowsRoot && path.startsWith("\\")) || /^[A-Za-z]:[\\/]/.test(path)) return path

  if (!root) return path

  const separator = root.includes("\\") ? "\\" : "/"
  const relative = windowsRoot ? path.replace(/^[\\/]+/, "") : path

  return `${root.replace(/[\\/]+$/, "")}${separator}${windowsRoot ? relative.replaceAll(separator === "\\" ? "/" : "\\", separator) : relative}`
}

/** openInAppParentPath — documented for Open MAGO Kit API/type reference. */
export function openInAppParentPath(path: string) {
  const value = path.replace(/[\\/]+$/, "")
  const index = Math.max(value.lastIndexOf("/"), value.lastIndexOf("\\"))

  if (index < 0) return path

  if (index === 0) return value.slice(0, 1)

  if (index === 2 && /^[A-Za-z]:/.test(value)) return value.slice(0, 3)

  return value.slice(0, index)
}
