/**
 * @file packages/core/src/worktree/sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core"
import type { Worktree } from "@opencode/schema/worktree"
import { absoluteColumn } from "../database/path.js"
import { ProjectSchema } from "../project/schema.js"
import { ProjectTable } from "../project/sql.js"

/** WorktreeTable — documented for Open MAGO Kit API/type reference. */
export const WorktreeTable = sqliteTable(
  "worktree",
  {
    project_id: text()
      .$type<ProjectSchema.ID>()
      .notNull()
      .references(() => ProjectTable.id, { onDelete: "cascade" }),
    directory: absoluteColumn().notNull(),
    strategy: text().$type<Worktree.StrategyID>(),
    time_created: integer()
      .notNull()
      .$default(() => Date.now()),
  },
  (table) => [primaryKey({ columns: [table.project_id, table.directory] })],
)
