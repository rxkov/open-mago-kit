/**
 * @file packages/session-ui/src/pierre/media.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { PresentationFileContent } from "../file-presentation"

/** MediaKind — documented for Open MAGO Kit API/type reference. */
export type MediaKind = "image" | "audio" | "svg"

const imageExtensions = new Set(["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "ico", "tif", "tiff", "heic"])

const audioExtensions = new Set(["mp3", "wav", "ogg", "m4a", "aac", "flac", "opus"])

type MediaValue = unknown

function mediaRecord(value: unknown) {
  if (!value || typeof value !== "object") return

  return value as Partial<PresentationFileContent> & {
    content?: unknown
    encoding?: unknown
    mimeType?: unknown
    type?: unknown
  }
}

/** normalizeMimeType — documented for Open MAGO Kit API/type reference. */
export function normalizeMimeType(type: string | undefined) {
  if (!type) return
  const mime = type.split(";", 1)[0]?.trim().toLowerCase()

  if (!mime) return

  if (mime === "audio/x-aac") return "audio/aac"

  if (mime === "audio/x-m4a") return "audio/mp4"

  return mime
}

/** fileExtension — documented for Open MAGO Kit API/type reference. */
export function fileExtension(path: string | undefined) {
  if (!path) return ""
  const idx = path.lastIndexOf(".")

  if (idx === -1) return ""

  return path.slice(idx + 1).toLowerCase()
}

/** mediaKindFromPath — documented for Open MAGO Kit API/type reference. */
export function mediaKindFromPath(path: string | undefined): MediaKind | undefined {
  const ext = fileExtension(path)

  if (ext === "svg") return "svg"

  if (imageExtensions.has(ext)) return "image"

  if (audioExtensions.has(ext)) return "audio"
}

/** isBinaryContent — documented for Open MAGO Kit API/type reference. */
export function isBinaryContent(value: MediaValue) {
  return mediaRecord(value)?.type === "binary"
}

function validDataUrl(value: string, kind: MediaKind) {
  if (kind === "svg") return value.startsWith("data:image/svg+xml") ? value : undefined

  if (kind === "image") return value.startsWith("data:image/") ? value : undefined

  if (value.startsWith("data:audio/x-aac;")) return value.replace("data:audio/x-aac;", "data:audio/aac;")

  if (value.startsWith("data:audio/x-m4a;")) return value.replace("data:audio/x-m4a;", "data:audio/mp4;")

  if (value.startsWith("data:audio/")) return value
}

/** dataUrlFromMediaValue — documented for Open MAGO Kit API/type reference. */
export function dataUrlFromMediaValue(value: MediaValue, kind: MediaKind) {
  if (!value) return

  if (typeof value === "string") {
    return validDataUrl(value, kind)
  }

  const record = mediaRecord(value)

  if (!record) return

  if (typeof record.content !== "string") return

  const mime = normalizeMimeType(typeof record.mimeType === "string" ? record.mimeType : undefined)

  if (!mime) return

  if (kind === "svg") {
    if (mime !== "image/svg+xml") return

    if (record.encoding === "base64") return `data:image/svg+xml;base64,${record.content}`

    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(record.content)}`
  }

  if (kind === "image" && !mime.startsWith("image/")) return

  if (kind === "audio" && !mime.startsWith("audio/")) return

  if (record.encoding !== "base64") return

  return `data:${mime};base64,${record.content}`
}

function decodeBase64Utf8(value: string) {
  if (typeof atob !== "function") return

  try {
    const raw = atob(value)
    const bytes = Uint8Array.from(raw, (x) => x.charCodeAt(0))

    if (typeof TextDecoder === "function") return new TextDecoder().decode(bytes)

    return raw
  } catch {}
}

/** svgTextFromValue — documented for Open MAGO Kit API/type reference. */
export function svgTextFromValue(value: MediaValue) {
  const record = mediaRecord(value)

  if (!record) return

  if (typeof record.content !== "string") return

  const mime = normalizeMimeType(typeof record.mimeType === "string" ? record.mimeType : undefined)

  if (mime !== "image/svg+xml") return

  if (record.encoding === "base64") return decodeBase64Utf8(record.content)

  return record.content
}

/** hasMediaValue — documented for Open MAGO Kit API/type reference. */
export function hasMediaValue(value: MediaValue) {
  if (typeof value === "string") return value.length > 0
  const record = mediaRecord(value)

  if (!record) return false

  return typeof record.content === "string" && record.content.length > 0
}
