/**
 * @file sdks/vscode/.vscode-test.mjs
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineConfig } from "@vscode/test-cli"

export default defineConfig({
  files: "out/test/**/*.test.js",
})
