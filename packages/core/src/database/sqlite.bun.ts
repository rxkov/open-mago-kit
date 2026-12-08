/**
 * @file packages/core/src/database/sqlite.bun.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { SQLiteError } from "bun:sqlite"
import { SqliteClient } from "@effect/sql-sqlite-bun"
import { Layer } from "effect"
import type { SqlClient } from "effect/sql"

/** supportsTuningPragmas — documented for Open MAGO Kit API/type reference. */
export const supportsTuningPragmas = true

// Foreign keys default OFF and can be toggled per connection.
/** supportsForeignKeyToggle — documented for Open MAGO Kit API/type reference. */
export const supportsForeignKeyToggle = true

// Opening the database can only fail on a broken file or a lock held past
// busyTimeout; Database.layer treats both as fatal.
/** sqliteLayer — documented for Open MAGO Kit API/type reference. */
export const sqliteLayer = (config: SqliteClient.SqliteClientConfig): Layer.Layer<SqlClient.SqlClient> =>
  Layer.orDie(SqliteClient.layer(config))

// bun:sqlite throws SQLiteError, whose errno is SQLite's extended result code.
/** resultCode — documented for Open MAGO Kit API/type reference. */
export const resultCode = (cause: unknown) => (cause instanceof SQLiteError ? cause.errno : undefined)
