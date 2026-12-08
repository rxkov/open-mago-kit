/**
 * @file packages/tui/src/editor-zed-sqlite.node.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { DatabaseSync, type SQLInputValue } from "node:sqlite"

/** Database — documented for Open MAGO Kit API/type reference. */
export class Database {
  readonly #database: DatabaseSync

  constructor(file: string, options?: { readonly?: boolean }) {
    this.#database = new DatabaseSync(file, { readOnly: options?.readonly })
  }

  query(sql: string) {
    const statement = this.#database.prepare(sql)
    return {
      all: (parameters?: Record<string, SQLInputValue>) => (parameters ? statement.all(parameters) : statement.all()),
      get: (parameters?: Record<string, SQLInputValue>) => (parameters ? statement.get(parameters) : statement.get()),
    }
  }

  close() {
    this.#database.close()
  }
}
