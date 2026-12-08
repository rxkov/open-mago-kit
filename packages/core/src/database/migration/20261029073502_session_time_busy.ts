/**
 * @file packages/core/src/database/migration/20261029073502_session_time_busy.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import type { DatabaseMigration } from "../migration.js"

const migration: DatabaseMigration.Migration = {
  id: "20261029073502_session_time_busy",
  up(tx) {
    return Effect.gen(function* () {
      yield* tx.run(`ALTER TABLE \`session_v2\` ADD \`time_busy\` integer;`)
    })
  },
}

export default migration
