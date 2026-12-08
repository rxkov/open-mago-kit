/**
 * @file packages/session-ui/playwright.local.config.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import base from "./playwright.components.config"

export default { ...base, projects: base.projects?.map((p) => ({ ...p, use: { ...p.use, channel: "chrome" } })) }
