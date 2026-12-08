/**
 * @file packages/core/drizzle.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "sqlite",
  schema: ["./src/**/*.sql.ts", "./src/**/sql.ts"],
  out: "./migration",
  dbCredentials: {
    url: "/home/thdxr/.local/share/opencode/opencode.db",
  },
})
