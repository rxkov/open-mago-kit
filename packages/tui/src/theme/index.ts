/**
 * @file packages/tui/src/theme/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import {
  migrateV1,
  migrateV1NewDesigns,
  parseThemeDocument,
  type ThemeDocument,
  type ModeDefinition,
} from "@opencode/theme/tui"
import { resolveThemeColors } from "./resolve"
import { DEFAULT_THEMES, type Theme, type ThemeV1Json } from "./v1"
import opencodeClassic from "./assets/v2/opencode-classic.json" with { type: "json" }
import opencode from "./assets/v2/opencode.json" with { type: "json" }

/** Theme — documented for Open MAGO Kit API/type reference. */
export { DEFAULT_THEMES, type Theme, type ThemeV1Json } from "./v1"

/** ThemeDocumentSource — documented for Open MAGO Kit API/type reference. */
export type ThemeDocumentSource = Record<string, unknown>

let customThemes: Record<string, ThemeDocumentSource> = {}
let systemTheme: ThemeDocumentSource | undefined
const listeners = new Set<(themes: Record<string, ThemeDocumentSource>) => void>()
const parsed = { current: new WeakMap<object, ThemeDocument>(), newDesigns: new WeakMap<object, ThemeDocument>() }
type BothModes = ThemeDocument & {
  readonly light: ModeDefinition
  readonly dark: ModeDefinition
}
let opencodeTheme: BothModes | undefined
let opencodeClassicTheme: BothModes | undefined

/** The default "opencode" theme. */
export function getOpenCodeTheme() {
  opencodeTheme ??= parseThemeDocument(opencode, "opencode") as BothModes
  return opencodeTheme
}

/** The previous "opencode" theme, offered as "opencode-classic". */
export function getOpenCodeClassicTheme() {
  opencodeClassicTheme ??= parseThemeDocument(opencodeClassic, "opencode-classic") as BothModes
  return opencodeClassicTheme
}

function listThemes(): Record<string, ThemeDocumentSource> {
  // Priority: defaults < custom files < generated system.
  const themes: Record<string, ThemeDocumentSource> = {
    ...DEFAULT_THEMES,
    opencode: getOpenCodeTheme(),
    "opencode-classic": getOpenCodeClassicTheme(),
    ...customThemes,
  }
  return {
    ...themes,
    system: systemTheme ?? themes.system ?? themes.opencode,
  }
}

function syncThemes() {
  const themes = listThemes()
  for (const listener of listeners) listener(themes)
}

/** allThemes — documented for Open MAGO Kit API/type reference. */
export function allThemes() {
  return listThemes()
}

/** isThemeSource — documented for Open MAGO Kit API/type reference. */
export function isThemeSource(source: unknown): source is ThemeDocumentSource {
  if (typeof source !== "object" || source === null || Array.isArray(source)) return false
  return "theme" in source || "base" in source
}

/** parseTheme — documented for Open MAGO Kit API/type reference. */
export function parseTheme(source: ThemeDocumentSource, name = "theme", options: { newDesigns?: boolean } = {}) {
  const cache = options.newDesigns ? parsed.newDesigns : parsed.current
  const cached = cache.get(source)
  if (cached) return cached

  const migrate = options.newDesigns ? migrateV1NewDesigns : migrateV1
  const document = "theme" in source ? migrate(source as ThemeV1Json) : parseThemeDocument(source, name)

  cache.set(source, document)
  return document
}

/** subscribeThemes — documented for Open MAGO Kit API/type reference. */
export function subscribeThemes(listener: (themes: Record<string, ThemeDocumentSource>) => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** setCustomThemes — documented for Open MAGO Kit API/type reference. */
export function setCustomThemes(themes: Record<string, unknown>) {
  customThemes = Object.fromEntries(
    Object.entries(themes).filter((entry): entry is [string, ThemeDocumentSource] => isThemeSource(entry[1])),
  )
  syncThemes()
}

/** setSystemTheme — documented for Open MAGO Kit API/type reference. */
export function setSystemTheme(theme: ThemeDocumentSource | undefined) {
  systemTheme = theme
  syncThemes()
}

/** hasTheme — documented for Open MAGO Kit API/type reference. */
export function hasTheme(name: string) {
  if (!name) return false
  return allThemes()[name] !== undefined
}

/** resolveTheme — documented for Open MAGO Kit API/type reference. */
export function resolveTheme(theme: ThemeV1Json, mode: "dark" | "light"): Theme {
  const resolved = resolveThemeColors(theme, mode)
  return {
    ...resolved.theme,
    _hasSelectedListItemText: resolved.hasSelectedListItemText,
    thinkingOpacity: resolved.thinkingOpacity,
  }
}
