/**
 * @file packages/core/src/workspace/sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Workspace } from "@opencode/schema/workspace"
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core"
import type { WorkspaceDriver } from "./driver.js"

/** WorkspaceTable — documented for Open MAGO Kit API/type reference. */
export const WorkspaceTable = sqliteTable("workspace", {
  id: text().$type<Workspace.ID>().primaryKey(),
  provider: text().notNull(),
  binding: text({ mode: "json" }).$type<WorkspaceDriver.Binding>(),
  created_at: integer().notNull(),
  last_used_at: integer().notNull(),
})
