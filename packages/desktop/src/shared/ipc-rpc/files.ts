/**
 * @file packages/desktop/src/shared/ipc-rpc/files.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"
import { Transferable } from "effect/workers"

const OptionalString = Schema.optional(Schema.String)

const PickerOptions = Schema.Struct({
  multiple: Schema.optional(Schema.Boolean),
  title: OptionalString,
  defaultPath: OptionalString,
})

const FilePickerOptions = Schema.Struct({
  multiple: Schema.optional(Schema.Boolean),
  title: OptionalString,
  defaultPath: OptionalString,
  extensions: Schema.optional(Schema.Array(Schema.String)),
})

const SavePickerOptions = Schema.Struct({ title: OptionalString, defaultPath: OptionalString })

const PickedFiles = Schema.Struct({
  token: Schema.String,
  files: Schema.Array(Schema.Struct({ path: Schema.String, name: Schema.String, size: Schema.Number })),
})

const ClipboardImage = Schema.Struct({ buffer: Transferable.Uint8Array, width: Schema.Number, height: Schema.Number })

/** FilesOpenDirectoryPicker — documented for Open MAGO Kit API/type reference. */
export const FilesOpenDirectoryPicker = Rpc.make("FilesOpenDirectoryPicker", {
  payload: { options: Schema.optional(PickerOptions) },
  success: Schema.NullOr(Schema.Union([Schema.String, Schema.Array(Schema.String)])),
})

/** FilesOpenFilePicker — documented for Open MAGO Kit API/type reference. */
export const FilesOpenFilePicker = Rpc.make("FilesOpenFilePicker", {
  payload: { options: Schema.optional(FilePickerOptions) },
  success: Schema.NullOr(PickedFiles),
})

/** FilesReadPickedFile — documented for Open MAGO Kit API/type reference. */
export const FilesReadPickedFile = Rpc.make("FilesReadPickedFile", {
  payload: { token: Schema.String, path: Schema.String },
  success: Transferable.Uint8Array,
})

/** FilesReleasePickedFiles — documented for Open MAGO Kit API/type reference. */
export const FilesReleasePickedFiles = Rpc.make("FilesReleasePickedFiles", {
  payload: { token: Schema.String },
})

/** FilesSaveFile — documented for Open MAGO Kit API/type reference. */
export const FilesSaveFile = Rpc.make("FilesSaveFile", {
  payload: { options: SavePickerOptions, content: Schema.String },
  success: Schema.Boolean,
})

/** FilesOpenExternal — documented for Open MAGO Kit API/type reference. */
export const FilesOpenExternal = Rpc.make("FilesOpenExternal", {
  payload: { url: Schema.String },
})

/** FilesOpenBrowser — documented for Open MAGO Kit API/type reference. */
export const FilesOpenBrowser = Rpc.make("FilesOpenBrowser", {
  payload: { url: Schema.String },
  success: Schema.Boolean,
})

/** FilesOpenPath — documented for Open MAGO Kit API/type reference. */
export const FilesOpenPath = Rpc.make("FilesOpenPath", {
  payload: { path: Schema.String, application: Schema.optional(Schema.String) },
  success: Schema.NullOr(Schema.String),
})

/** FilesRevealPath — documented for Open MAGO Kit API/type reference. */
export const FilesRevealPath = Rpc.make("FilesRevealPath", {
  payload: { path: Schema.String },
  success: Schema.Boolean,
})

// Starts a Windows system drag of a local file for a renderer that cancelled its own `dragstart`. Answers once the drag
// ends; false when none started.
/** FilesStartDrag — documented for Open MAGO Kit API/type reference. */
export const FilesStartDrag = Rpc.make("FilesStartDrag", {
  payload: { path: Schema.String },
  success: Schema.Boolean,
})

/** FilesReadClipboardImage — documented for Open MAGO Kit API/type reference. */
export const FilesReadClipboardImage = Rpc.make("FilesReadClipboardImage", {
  success: Schema.NullOr(ClipboardImage),
})

/** FilesWriteClipboardText — documented for Open MAGO Kit API/type reference. */
export const FilesWriteClipboardText = Rpc.make("FilesWriteClipboardText", {
  payload: { text: Schema.String },
})

/** FileRpcs — documented for Open MAGO Kit API/type reference. */
export const FileRpcs = RpcGroup.make(
  FilesOpenDirectoryPicker,
  FilesOpenFilePicker,
  FilesReadPickedFile,
  FilesReleasePickedFiles,
  FilesSaveFile,
  FilesOpenExternal,
  FilesOpenBrowser,
  FilesOpenPath,
  FilesRevealPath,
  FilesStartDrag,
  FilesReadClipboardImage,
  FilesWriteClipboardText,
)
