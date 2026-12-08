/**
 * @file packages/desktop/drizzle.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/main/storage/schema.ts",
  out: "./src/main/storage/migration",
})
