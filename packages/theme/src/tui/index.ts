/**
 * @file packages/theme/src/tui/index.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export {
  ActionState,
  type ActionStateKey,
  ActionVariant,
  BaseThemeDefinition,
  CategoricalDefinition,
  FeedbackKind,
  FormfieldState,
  type FormfieldStateKey,
  HueName,
  HueStep,
  MarkdownDefinition,
  MarkdownToken,
  ModeDefinition,
  SurfaceName,
  SyntaxDefinition,
  SyntaxToken,
  ThemeDefinition,
  ThemeDocument,
  type BackgroundDefinition,
  type DialogTokensDefinition,
  type DiffDefinition,
  type FormfieldColorDefinition,
  type HueDefinition,
  type Mode,
  type SemanticHue,
  type StatefulColorDefinition,
  type TextDefinition,
  type ThemeTokensDefinition,
} from "./schema.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type {
  ActionStates,
  Categorical,
  FormfieldColor,
  Hue,
  HueSource,
  HueScale,
  ResolvedActionState,
  ResolvedFormfieldState,
  ResolvedTheme,
  ResolvedThemeTokens,
  StatefulColor,
} from "./types.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { rgbToOklch } from "./color.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { expandTheme } from "./expand.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { migrateV1 } from "./v1-migrate.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { migrateV1NewDesigns } from "./v1-migrate-new-designs.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { parseThemeDocument, resolveTheme, resolveThemeDocument, themeDecodeError } from "./resolve.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "./select.js"
/** export — documented for Open MAGO Kit API/type reference. */
export { generateSyntax } from "./syntax.js"
