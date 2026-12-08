/**
 * @file packages/gui-plugins/src/open-mago-kit/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Plugin, Store } from "@opencode/plugin/gui"
import en from "./i18n/en"

const ToolPanePreferences = Schema.Struct({
  enabled: Schema.Boolean,
})

const ToolPaneSessions = Schema.Struct({
  paneIds: Schema.Array(Schema.String),
})

export default Plugin.define({
  i18n: { en },
  stores: {
    toolPanePreferences: Store.global(ToolPanePreferences, { enabled: true }),
    toolPaneSessions: Store.session(ToolPaneSessions, { paneIds: [] }),
  },
})
