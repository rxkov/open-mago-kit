/**
 * @file services/site/src/lib/docs.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// Where the current docs live: the V2 docs (src/docs), which this app serves under /docs.
/** docsBase — documented for Open MAGO Kit API/type reference. */
export const docsBase = "/docs"

/** The V1 docs, which this app also serves (src/docs), for example `v1DocsUrl("/ide/")`. */
export function v1DocsUrl(path = "") {
  return `/v1/docs${path}`
}

/** A site-relative link into the docs, for example `docsUrl("/models/")`. */
export function docsUrl(path = "") {
  return `${docsBase}${path}`
}
