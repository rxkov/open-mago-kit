/**
 * @file packages/http-recorder/src/replay/comparison.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Option, Schema } from "effect"
import { REDACTED } from "../redaction/redactor.js"
import { secretFindings } from "../redaction/secrets.js"

/** decodeJson — documented for Open MAGO Kit API/type reference. */
export const decodeJson = Schema.decodeUnknownOption(Schema.fromJsonString(Schema.Unknown))
const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)

/** canonicalizeJson — documented for Open MAGO Kit API/type reference. */
export const canonicalizeJson = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(canonicalizeJson)
  if (isRecord(value))
    return Object.fromEntries(
      Object.keys(value)
        .toSorted()
        .map((key) => [key, canonicalizeJson(value[key])]),
    )
  return value
}

/** safeText — documented for Open MAGO Kit API/type reference. */
export const safeText = (value: unknown) => {
  if (value === undefined) return "undefined"
  if (secretFindings(value).length > 0) return JSON.stringify(REDACTED)
  const text = JSON.stringify(value)
  if (!text) return typeof value
  return text.length > 300 ? `${text.slice(0, 300)}...` : text
}

/** jsonBody — documented for Open MAGO Kit API/type reference. */
export const jsonBody = (body: string) => Option.getOrUndefined(decodeJson(body))
/** isJsonRecord — documented for Open MAGO Kit API/type reference. */
export const isJsonRecord = isRecord
