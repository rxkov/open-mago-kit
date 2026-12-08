/**
 * @file packages/gui-plugins/src/file/apps.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

const OPEN_APPS = [
  "vscode",
  "cursor",
  "zed",
  "textmate",
  "antigravity",
  "finder",
  "terminal",
  "iterm2",
  "ghostty",
  "warp",
  "xcode",
  "android-studio",
  "powershell",
  "windows-terminal",
  "sublime-text",
] as const

/** OpenApp — documented for Open MAGO Kit API/type reference. */
export type OpenApp = (typeof OPEN_APPS)[number]

/** OpenAppPreferences — documented for Open MAGO Kit API/type reference. */
export const OpenAppPreferences = Schema.Struct({
  app: Schema.Literals(OPEN_APPS),
})
