/**
 * @file packages/core/src/database/schema.sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { integer } from "drizzle-orm/sqlite-core"

/** Timestamps — documented for Open MAGO Kit API/type reference. */
export const Timestamps = {
  time_created: integer()
    .notNull()
    .$default(() => Date.now()),
  time_updated: integer()
    .notNull()
    .$onUpdate(() => Date.now()),
}
