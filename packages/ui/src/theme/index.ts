/**
 * @file packages/ui/src/theme/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export type {
  DesktopTheme,
  ThemePaletteColors,
  ThemeSeedColors,
  ThemeVariant,
  HexColor,
  OklchColor,
  ResolvedTheme,
  ColorValue,
  CssVarRef,
  V2ColorValue,
  ResolvedV2Theme,
} from "./types"

/** export — documented for Open MAGO Kit API/type reference. */
export {
  hexToRgb,
  rgbToHex,
  hexToOklch,
  oklchToHex,
  rgbToOklch,
  oklchToRgb,
  generateScale,
  generateNeutralScale,
  fitOklch,
  blend,
  mixColors,
  shift,
  withAlpha,
} from "./color"

/** export — documented for Open MAGO Kit API/type reference. */
export { resolveThemeVariant, themeToCss } from "./resolve"

/** export — documented for Open MAGO Kit API/type reference. */
export { resolveThemeVariantV2, resolveThemeV2, themeV2ToCss, generateV2Primitives } from "./v2/resolve"

/** ColorScheme — documented for Open MAGO Kit API/type reference. */
export { ThemeProvider, useTheme, type ColorScheme } from "./context"
