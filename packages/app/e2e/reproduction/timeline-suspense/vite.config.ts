/**
 * @file packages/app/e2e/reproduction/timeline-suspense/vite.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { defineConfig } from "vite"
import solid from "vite-plugin-solid"

export default defineConfig({
  root: import.meta.dirname,
  plugins: [solid()],
})
