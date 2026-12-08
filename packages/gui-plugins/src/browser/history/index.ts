/**
 * @file packages/gui-plugins/src/browser/history/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

// What the profile's side of an import uses of the history. Main process only: the store opens SQLite. The window
// imports the modules it needs by name.
/** PageVisit — documented for Open MAGO Kit API/type reference. */
export { MAX_PAGES, MAX_URL_LENGTH, webPage, type PageVisit } from "./page"

/** export — documented for Open MAGO Kit API/type reference. */
export { createHistoryStore } from "./store"
