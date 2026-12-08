/**
 * @file packages/util/src/bom.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Bom from "./bom.js"

import { Effect } from "effect"
import type { FSUtil } from "./fs-util.js"

const code = 0xfeff
const value = String.fromCharCode(code)

/** split — documented for Open MAGO Kit API/type reference. */
export function split(text: string) {
  const stripped = text.replace(/^\uFEFF+/, "")
  return { bom: stripped.length !== text.length, text: stripped }
}

/** join — documented for Open MAGO Kit API/type reference. */
export function join(text: string, bom: boolean) {
  const stripped = split(text).text
  return bom ? value + stripped : stripped
}

/** has — documented for Open MAGO Kit API/type reference. */
export function has(content: Uint8Array) {
  return content[0] === 0xef && content[1] === 0xbb && content[2] === 0xbf
}

/** decodeBytes — documented for Open MAGO Kit API/type reference. */
export function decodeBytes(content: Uint8Array) {
  return split(decode(content))
}

/** syncBytes — documented for Open MAGO Kit API/type reference. */
export function syncBytes(content: Uint8Array, bom: boolean) {
  const decoded = decode(content)
  const current = split(decoded)
  const canonical = bom ? value + current.text : current.text
  return { text: current.text, bytes: decoded === canonical ? undefined : new TextEncoder().encode(canonical) }
}

/** readFile — documented for Open MAGO Kit API/type reference. */
export const readFile = Effect.fn("Bom.readFile")(function* (fs: FSUtil.Interface, filepath: string) {
  return decodeBytes(yield* fs.readFile(filepath))
})

/** syncFile — documented for Open MAGO Kit API/type reference. */
export const syncFile = Effect.fn("Bom.syncFile")(function* (fs: FSUtil.Interface, filepath: string, bom: boolean) {
  const synced = syncBytes(yield* fs.readFile(filepath), bom)
  if (synced.bytes) yield* fs.writeWithDirs(filepath, synced.bytes)
  return synced.text
})

function decode(content: Uint8Array) {
  return new TextDecoder("utf-8", { ignoreBOM: true }).decode(content)
}
