/**
 * @file packages/util/src/open.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import open from "open"

/** openUrl — documented for Open MAGO Kit API/type reference. */
export function openUrl(input: string) {
  const url = URL.canParse(input) ? new URL(input) : undefined
  if (!url || (url.protocol !== "http:" && url.protocol !== "https:"))
    return Promise.reject(new Error(`Only http and https links can be opened in the browser: ${input}`))
  return open(url.href)
}

/** openPath — documented for Open MAGO Kit API/type reference. */
export function openPath(path: string) {
  return open(path)
}
