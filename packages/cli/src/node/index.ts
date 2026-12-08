/**
 * @file packages/cli/src/node/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import "./plugin-runtime.promise"
import "./plugin-runtime.effect"

process.stdout.on("error", (error) => {
  if ("code" in error && error.code === "EPIPE") return
  throw error
})

await import("../index")
