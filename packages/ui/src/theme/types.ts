/**
 * @file packages/ui/src/theme/types.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type HexColor = `#${string}`

/** OklchColor — documented for Open MAGO Kit API/type reference. */
export interface OklchColor {
  l: number // Lightness 0-1
  c: number // Chroma 0-0.4+
  h: number // Hue 0-360
}

/** ThemeSeedColors — documented for Open MAGO Kit API/type reference. */
export interface ThemeSeedColors {
  neutral: HexColor
  primary: HexColor
  success: HexColor
  warning: HexColor
  error: HexColor
  info: HexColor
  interactive: HexColor
  diffAdd: HexColor
  diffDelete: HexColor
}

/** ThemePaletteColors — documented for Open MAGO Kit API/type reference. */
export interface ThemePaletteColors {
  neutral: HexColor
  ink: HexColor
  primary: HexColor
  success: HexColor
  warning: HexColor
  error: HexColor
  info: HexColor
  accent?: HexColor
  interactive?: HexColor
  diffAdd?: HexColor
  diffDelete?: HexColor
}

type ThemeVariantBase = {
  overrides?: Record<string, ColorValue>
  v2Overrides?: Record<string, V2ColorValue>
}

/** ThemeVariant — documented for Open MAGO Kit API/type reference. */
export type ThemeVariant =
  | ({ seeds: ThemeSeedColors; palette?: never } & ThemeVariantBase)
  | ({ palette: ThemePaletteColors; seeds?: never } & ThemeVariantBase)

/** DesktopTheme — documented for Open MAGO Kit API/type reference. */
export interface DesktopTheme {
  $schema?: string
  name: string
  id: string
  light: ThemeVariant
  dark: ThemeVariant
}

/** TokenCategory — documented for Open MAGO Kit API/type reference. */
export type TokenCategory =
  | "background"
  | "surface"
  | "text"
  | "border"
  | "icon"
  | "input"
  | "button"
  | "syntax"
  | "markdown"
  | "diff"
  | "avatar"

/** ThemeToken — documented for Open MAGO Kit API/type reference. */
export type ThemeToken = string

/** CssVarRef — documented for Open MAGO Kit API/type reference. */
export type CssVarRef = `var(--${string})`

/** ColorValue — documented for Open MAGO Kit API/type reference. */
export type ColorValue = HexColor | CssVarRef

/** V2ColorValue — documented for Open MAGO Kit API/type reference. */
export type V2ColorValue = HexColor | CssVarRef | string

/** ResolvedTheme — documented for Open MAGO Kit API/type reference. */
export type ResolvedTheme = Record<ThemeToken, ColorValue>

/** ResolvedV2Theme — documented for Open MAGO Kit API/type reference. */
export type ResolvedV2Theme = Record<string, V2ColorValue>
