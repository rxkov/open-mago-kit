/**
 * @file packages/app/playwright.components.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { fileURLToPath } from "node:url"
import type { PlaywrightTestConfig } from "@playwright/test"
import { componentConfig } from "../stories/playwright/config"

const config: PlaywrightTestConfig = componentConfig(fileURLToPath(new URL(".", import.meta.url)))

export default config
