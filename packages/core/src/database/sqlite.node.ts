/**
 * @file packages/core/src/database/sqlite.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { SqliteClient } from "@effect/sql-sqlite-node"
import { Layer, Option, Schema } from "effect"
import type { SqlClient } from "effect/sql"

/** supportsTuningPragmas — documented for Open MAGO Kit API/type reference. */
export const supportsTuningPragmas = true

// Foreign keys default ON in node:sqlite and can be toggled per connection.
/** supportsForeignKeyToggle — documented for Open MAGO Kit API/type reference. */
export const supportsForeignKeyToggle = true

// Opening the database can only fail on a broken file or a lock held past
// busyTimeout; Database.layer treats both as fatal.
/** sqliteLayer — documented for Open MAGO Kit API/type reference. */
export const sqliteLayer = (config: SqliteClient.SqliteClientConfig): Layer.Layer<SqlClient.SqlClient> =>
  Layer.orDie(SqliteClient.layer(config))

// node:sqlite has no error class: SQLite failures are an Error marked ERR_SQLITE_ERROR that carries SQLite's extended
// result code in errcode.
const decodeDriverError = Schema.decodeUnknownOption(
  Schema.Struct({ code: Schema.Literal("ERR_SQLITE_ERROR"), errcode: Schema.Number }),
)

/** resultCode — documented for Open MAGO Kit API/type reference. */
export const resultCode = (cause: unknown) =>
  decodeDriverError(cause).pipe(
    Option.map((error) => error.errcode),
    Option.getOrUndefined,
  )
