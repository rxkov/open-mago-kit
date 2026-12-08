/**
 * @file packages/session-ui/playwright.components.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { fileURLToPath } from "node:url"
import { componentConfig } from "../stories/playwright/config"

export default componentConfig(fileURLToPath(new URL(".", import.meta.url)))
