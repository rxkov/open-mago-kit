/**
 * @file packages/core/src/account/sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core"

import { Timestamps } from "../database/schema.sql.js"

/** AccountTable — documented for Open MAGO Kit API/type reference. */
export const AccountTable = sqliteTable("account", {
  id: text().primaryKey(),
  email: text().notNull(),
  url: text().notNull(),
  access_token: text().notNull(),
  refresh_token: text().notNull(),
  token_expiry: integer(),
  ...Timestamps,
})

/** AccountStateTable — documented for Open MAGO Kit API/type reference. */
export const AccountStateTable = sqliteTable("account_state", {
  id: integer().primaryKey(),
  active_account_id: text().references(() => AccountTable.id, { onDelete: "set null" }),
  active_org_id: text(),
})

// LEGACY
/** ControlAccountTable — documented for Open MAGO Kit API/type reference. */
export const ControlAccountTable = sqliteTable(
  "control_account",
  {
    email: text().notNull(),
    url: text().notNull(),
    access_token: text().notNull(),
    refresh_token: text().notNull(),
    token_expiry: integer(),
    active: integer({ mode: "boolean" })
      .notNull()
      .$default(() => false),
    ...Timestamps,
  },
  (table) => [primaryKey({ columns: [table.email, table.url] })],
)
