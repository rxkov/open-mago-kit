/**
 * @file packages/data/app/src/routes/stats-cache.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { LOCALE_HEADER } from "../lib/language"

// Stats change throughout the day; expired snapshots must refresh before reuse.
/** statsPageCacheControl — documented for Open MAGO Kit API/type reference. */
export const statsPageCacheControl = "public, max-age=60, s-maxage=300, must-revalidate"

/** setStatsPageCacheHeaders — documented for Open MAGO Kit API/type reference. */
export function setStatsPageCacheHeaders(headers: Headers | undefined) {
  if (!headers) return

  headers.set("Cache-Control", statsPageCacheControl)
  // The same URL serves Markdown to clients that ask for it.
  appendVary(headers, "Accept", LOCALE_HEADER)
}

function appendVary(headers: Headers, ...values: string[]) {
  const existing = headers
    .get("vary")
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean)

  headers.set(
    "vary",
    values
      .reduce(
        (result, value) =>
          result.some((item) => item.toLowerCase() === value.toLowerCase()) ? result : [...result, value],
        existing ?? [],
      )
      .join(", "),
  )
}
