/**
 * @file packages/core/src/automation/sql.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { sql } from "drizzle-orm"
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core"
import type { Schema } from "effect"
import type { Automation } from "@opencode/schema/automation"
import type { Agent } from "@opencode/schema/agent"
import type { ProjectID } from "@opencode/schema/project-id"
import { Timestamps } from "../database/schema.sql.js"
import type { SessionMessage } from "../session/message.js"
import type { SessionSchema } from "../session/schema.js"

/** TaskStatus — documented for Open MAGO Kit API/type reference. */
export type TaskStatus = "pending" | "running" | "done" | "failed" | "paused"

/** TaskPriority — documented for Open MAGO Kit API/type reference. */
export type TaskPriority = "low" | "medium" | "high" | "critical"

/** TaskDef — documented for Open MAGO Kit API/type reference. */
export type TaskDef = Readonly<{
  id: string
  type: "shell" | "code" | "prompt" | "admin"
  payload: unknown
  status: TaskStatus
  retries: number
  maxRetries: number
  dueAt: number | null
  expiresAt: number | null
  priority: TaskPriority
  stepCount: number
  maxSteps: number | null
}>

/** AutomationTable — documented for Open MAGO Kit API/type reference. */
export const AutomationTable = sqliteTable(
  "automation",
  {
    id: text().$type<Automation.ID>().primaryKey(),
    project_id: text().$type<ProjectID>().notNull(),
    /** The Session that created it. No foreign key: deleting that Session keeps the automation. */
    session_id: text().$type<SessionSchema.ID>(),
    /** Where it runs, recorded at creation. */
    directory: text().notNull(),
    name: text().notNull(),
    trigger: text({ mode: "json" }).$type<Automation.Trigger>().notNull(),
    tz: text().notNull(),
    action: text({ mode: "json" }).$type<Automation.Action>().notNull(),
    status: text().$type<Automation.Status>().notNull().default("active"),
    next_due_at: integer(),
    expires_at: integer(),
    run_count: integer().notNull().default(0),
    failures: integer().notNull().default(0),
    last_run_at: integer(),
    last_message_id: text().$type<SessionMessage.ID>(),
    last_outcome: text().$type<Automation.Outcome>(),
    last_output: text(),
    /** The loop leaves a due row alone until then, e.g. while its location has automations turned off. */
    retry_at: integer(),
    /** Code action state persisted across runs. */
    state: text({ mode: "json" }).$type<Schema.Json>(),
    /** The authorizing agent and resume point. No cursor before the first open; null means no replay. */
    event_position: text({ mode: "json" }).$type<{
      agent: Agent.ID
      cursor?: string | null
    }>(),
    ...Timestamps,
  },
  (table) => [
    index("automation_project_idx").on(table.project_id),
    index("automation_session_idx").on(table.session_id),
    // Active watches have no due time; both they and timers belong in the scheduler's index.
    index("automation_active_idx").on(table.next_due_at).where(sql`${table.status} = 'active'`),
  ],
)

/** TasksTable — documented for Open MAGO Kit API/type reference. */
export const TasksTable = sqliteTable(
  "tasks",
  {
    id: text().primaryKey(),
    board_id: text().notNull(),
    /** Task definition (type, payload, priority, budget). */
    def: text({ mode: "json" }).$type<TaskDef>().notNull(),
    /** Current status across lifecycle. */
    status: text().$type<TaskStatus>().notNull().default("pending"),
    /** How many times this task has been retried. */
    retries: integer().notNull().default(0),
    /** Maximum retry attempts before giving up. */
    max_retries: integer().notNull().default(3),
    /** When the task is due to run (epoch millis; null = run ASAP). */
    due_at: integer(),
    /** After this time the task is considered expired (epoch millis; null = never). */
    expires_at: integer(),
    /** Steps executed so far (for maxSteps budget). */
    step_count: integer().notNull().default(0),
    /** Maximum steps before auto-completion or pause. */
    max_steps: integer(),
    /** Execution priority. */
    priority: text().$type<TaskPriority>().notNull().default("medium"),
    /** Board or project this task belongs to. */
    ...Timestamps,
  },
  (table) => [
    index("tasks_board_idx").on(table.board_id),
    index("tasks_due_idx").on(table.due_at).where(sql`${table.status} = 'pending'`),
    index("tasks_status_idx").on(table.status),
  ],
)