/**
 * @file packages/core/src/kv/sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { sqliteTable, text } from "drizzle-orm/sqlite-core"
import { Timestamps } from "../database/schema.sql.js"
import type { KV } from "../kv.js"

/** KVTable — documented for Open MAGO Kit API/type reference. */
export const KVTable = sqliteTable("kv", {
  key: text().primaryKey(),
  value: text({ mode: "json" }).$type<KV.Value>().notNull(),
  ...Timestamps,
})
