/**
 * @file packages/theme/src/tui/select.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { mergeTheme } from "./expand.js"
import type { Mode, ThemeDefinition, ThemeDocument } from "./index.js"

/** selectTheme — documented for Open MAGO Kit API/type reference. */
export function selectTheme(document: ThemeDocument, mode?: Mode): ThemeDefinition {
  return selectThemeMode(document, mode).theme
}

/** selectThemeMode — documented for Open MAGO Kit API/type reference. */
export function selectThemeMode(
  document: ThemeDocument,
  mode: Mode = "light",
): { theme: ThemeDefinition; mode: Mode } {
  const modes = themeModes(document)
  const selectedMode = modes.includes(mode) ? mode : modes[0]
  const selected = document[selectedMode]
  if (!selected) throw new Error("Theme must provide at least one mode")
  return { theme: mergeTheme(document.base, selected) as ThemeDefinition, mode: selectedMode }
}

/** themeModes — documented for Open MAGO Kit API/type reference. */
export function themeModes(document: ThemeDocument): readonly Mode[] {
  return (["light", "dark"] as const).filter((mode) => document[mode] !== undefined)
}

/** supportsThemeMode — documented for Open MAGO Kit API/type reference. */
export function supportsThemeMode(document: ThemeDocument, mode: Mode) {
  return themeModes(document).includes(mode)
}
