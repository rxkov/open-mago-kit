/**
 * @file packages/core/src/database/migration/20260511000411_data_migration_state.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20260511000411_data_migration_state",
  up(tx) {
    return Effect.gen(function* () {
      yield* tx.run(`
        CREATE TABLE \`data_migration\` (
          \`name\` text PRIMARY KEY,
          \`time_completed\` integer NOT NULL
        );
      `)
    })
  },
}

export default migration
