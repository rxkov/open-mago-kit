/**
 * @file packages/theme/src/tui/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** HueStep — documented for Open MAGO Kit API/type reference. */
export const HueStep = Schema.Literals([100, 200, 300, 400, 500, 600, 700, 800, 900])
/** HueStep — documented for Open MAGO Kit API/type reference. */
export type HueStep = Schema.Schema.Type<typeof HueStep>
/** SemanticHue — documented for Open MAGO Kit API/type reference. */
export type SemanticHue = "accent" | "interactive" | "neutral"

/** ActionVariant — documented for Open MAGO Kit API/type reference. */
export const ActionVariant = Schema.Literals(["primary", "secondary", "destructive"])
/** ActionVariant — documented for Open MAGO Kit API/type reference. */
export type ActionVariant = Schema.Schema.Type<typeof ActionVariant>

/** ActionState — documented for Open MAGO Kit API/type reference. */
export const ActionState = Schema.Literals(["disabled", "pressed", "focused", "selected", "hovered"])
/** ActionState — documented for Open MAGO Kit API/type reference. */
export type ActionState = Schema.Schema.Type<typeof ActionState>
/** ActionStateKey — documented for Open MAGO Kit API/type reference. */
export type ActionStateKey = `$${ActionState}`

/** SurfaceName — documented for Open MAGO Kit API/type reference. */
export const SurfaceName = Schema.Literals(["dialog", "dialog.footer"])
/** SurfaceName — documented for Open MAGO Kit API/type reference. */
export type SurfaceName = Schema.Schema.Type<typeof SurfaceName>

/** FormfieldState — documented for Open MAGO Kit API/type reference. */
export const FormfieldState = ActionState
/** FormfieldState — documented for Open MAGO Kit API/type reference. */
export type FormfieldState = ActionState
/** FormfieldStateKey — documented for Open MAGO Kit API/type reference. */
export type FormfieldStateKey = `$${FormfieldState}`

/** FeedbackKind — documented for Open MAGO Kit API/type reference. */
export const FeedbackKind = Schema.Literals(["error", "warning", "success", "info"])
/** FeedbackKind — documented for Open MAGO Kit API/type reference. */
export type FeedbackKind = Schema.Schema.Type<typeof FeedbackKind>

const Mode = Schema.Literals(["light", "dark"])
/** Mode — documented for Open MAGO Kit API/type reference. */
export type Mode = Schema.Schema.Type<typeof Mode>

const HexColor = Schema.String.check(Schema.isPattern(/^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i))

const ColorValue = Schema.Union([
  HexColor,
  Schema.Literal("transparent"),
  Schema.TemplateLiteral(["$", Schema.NonEmptyString]),
])

/** HueName — documented for Open MAGO Kit API/type reference. */
export const HueName = Schema.NonEmptyString
/** HueName — documented for Open MAGO Kit API/type reference. */
export type HueName = Schema.Schema.Type<typeof HueName>
/** CategoricalDefinition — documented for Open MAGO Kit API/type reference. */
export const CategoricalDefinition = Schema.Array(HueName).check(Schema.isMinLength(1))
/** CategoricalDefinition — documented for Open MAGO Kit API/type reference. */
export type CategoricalDefinition = Schema.Schema.Type<typeof CategoricalDefinition>
const HueColorValue = Schema.Union([
  HexColor,
  Schema.String.check(Schema.isPattern(/^\$hue\..+\.(?:100|200|300|400|500|600|700|800|900)$/)),
])

const HueScaleDefinition = Schema.Record(HueStep, HexColor)
const HueValueDefinition = Schema.Union([
  Schema.String.check(Schema.isPattern(/^\$hue\..+$/)),
  HueScaleDefinition,
])
type HueValueDefinition = Schema.Schema.Type<typeof HueValueDefinition>
const HueRecord = Schema.Record(HueName, HueValueDefinition)
const HueDefinition = HueRecord.check(
  Schema.makeFilter<Schema.Schema.Type<typeof HueRecord>>((hues) => {
    const missing = (["accent", "interactive", "neutral"] satisfies readonly SemanticHue[]).filter(
      (name) => hues[name] === undefined,
    )
    return missing.length ? `Missing required semantic hues: ${missing.join(", ")}` : undefined
  }),
)
/** HueDefinition — documented for Open MAGO Kit API/type reference. */
export type HueDefinition = Schema.Schema.Type<typeof HueDefinition> &
  Readonly<Record<SemanticHue, HueValueDefinition>>

const StatefulColorDefinition = Schema.Struct({
  base: Schema.optional(ColorValue),
  $hovered: Schema.optional(ColorValue),
  $focused: Schema.optional(ColorValue),
  $pressed: Schema.optional(ColorValue),
  $selected: Schema.optional(ColorValue),
  $disabled: Schema.optional(ColorValue),
})
/** StatefulColorDefinition — documented for Open MAGO Kit API/type reference. */
export type StatefulColorDefinition = Schema.Schema.Type<typeof StatefulColorDefinition>

/** FormfieldColorDefinition — documented for Open MAGO Kit API/type reference. */
export type FormfieldColorDefinition = StatefulColorDefinition

const ActionColorDefinition = Schema.Struct({
  primary: Schema.optional(StatefulColorDefinition),
  secondary: Schema.optional(StatefulColorDefinition),
  destructive: Schema.optional(StatefulColorDefinition),
})

const TextFeedbackDefinition = Schema.Struct({
  base: Schema.optional(ColorValue),
  muted: Schema.optional(ColorValue),
})

const BackgroundFeedbackDefinition = Schema.Struct({
  base: Schema.optional(ColorValue),
})

const TextDefinition = Schema.Struct({
  base: Schema.optional(ColorValue),
  muted: Schema.optional(ColorValue),
  faint: Schema.optional(ColorValue),
  selection: Schema.optional(ColorValue),
  action: Schema.optional(ActionColorDefinition),
  formfield: Schema.optional(StatefulColorDefinition),
  feedback: Schema.optional(
    Schema.Struct({
      error: Schema.optional(TextFeedbackDefinition),
      warning: Schema.optional(TextFeedbackDefinition),
      success: Schema.optional(TextFeedbackDefinition),
      info: Schema.optional(TextFeedbackDefinition),
    }),
  ),
})
/** TextDefinition — documented for Open MAGO Kit API/type reference. */
export type TextDefinition = Schema.Schema.Type<typeof TextDefinition>

const BackgroundDefinition = Schema.Struct({
  base: Schema.optional(ColorValue),
  selection: Schema.optional(ColorValue),
  raised: Schema.optional(
    Schema.Struct({
      base: Schema.optional(ColorValue),
      high: Schema.optional(ColorValue),
      max: Schema.optional(ColorValue),
    }),
  ),
  action: Schema.optional(ActionColorDefinition),
  formfield: Schema.optional(StatefulColorDefinition),
  feedback: Schema.optional(
    Schema.Struct({
      error: Schema.optional(BackgroundFeedbackDefinition),
      warning: Schema.optional(BackgroundFeedbackDefinition),
      success: Schema.optional(BackgroundFeedbackDefinition),
      info: Schema.optional(BackgroundFeedbackDefinition),
    }),
  ),
})
/** BackgroundDefinition — documented for Open MAGO Kit API/type reference. */
export type BackgroundDefinition = Schema.Schema.Type<typeof BackgroundDefinition>

/** SyntaxToken — documented for Open MAGO Kit API/type reference. */
export const SyntaxToken = Schema.Literals([
  "comment",
  "keyword",
  "function",
  "variable",
  "string",
  "number",
  "type",
  "operator",
  "punctuation",
])
/** SyntaxToken — documented for Open MAGO Kit API/type reference. */
export type SyntaxToken = Schema.Schema.Type<typeof SyntaxToken>
/** SyntaxDefinition — documented for Open MAGO Kit API/type reference. */
export const SyntaxDefinition = Schema.Record(SyntaxToken, Schema.optionalKey(HueColorValue))
/** SyntaxDefinition — documented for Open MAGO Kit API/type reference. */
export type SyntaxDefinition = Schema.Schema.Type<typeof SyntaxDefinition>

/** MarkdownToken — documented for Open MAGO Kit API/type reference. */
export const MarkdownToken = Schema.Literals([
  "text",
  "heading",
  "link",
  "linkText",
  "code",
  "blockQuote",
  "emphasis",
  "strong",
  "horizontalRule",
  "listItem",
  "listEnumeration",
  "image",
  "imageText",
  "codeBlock",
])
/** MarkdownToken — documented for Open MAGO Kit API/type reference. */
export type MarkdownToken = Schema.Schema.Type<typeof MarkdownToken>
/** MarkdownDefinition — documented for Open MAGO Kit API/type reference. */
export const MarkdownDefinition = Schema.Record(MarkdownToken, Schema.optionalKey(HueColorValue))
/** MarkdownDefinition — documented for Open MAGO Kit API/type reference. */
export type MarkdownDefinition = Schema.Schema.Type<typeof MarkdownDefinition>

const DiffDefinition = Schema.Struct({
  text: Schema.optional(
    Schema.Struct({
      added: Schema.optional(ColorValue),
      removed: Schema.optional(ColorValue),
      context: Schema.optional(ColorValue),
      hunkHeader: Schema.optional(ColorValue),
    }),
  ),
  background: Schema.optional(
    Schema.Struct({
      added: Schema.optional(ColorValue),
      removed: Schema.optional(ColorValue),
      context: Schema.optional(ColorValue),
    }),
  ),
  highlight: Schema.optional(
    Schema.Struct({ added: Schema.optional(ColorValue), removed: Schema.optional(ColorValue) }),
  ),
  lineNumber: Schema.optional(
    Schema.Struct({
      text: Schema.optional(ColorValue),
      background: Schema.optional(
        Schema.Struct({ added: Schema.optional(ColorValue), removed: Schema.optional(ColorValue) }),
      ),
    }),
  ),
})
/** DiffDefinition — documented for Open MAGO Kit API/type reference. */
export type DiffDefinition = Schema.Schema.Type<typeof DiffDefinition>

const ThemeTokensDefinition = Schema.Struct({
  text: Schema.optional(TextDefinition),
  background: Schema.optional(BackgroundDefinition),
  border: Schema.optional(Schema.Struct({ base: Schema.optional(ColorValue) })),
  scrollbar: Schema.optional(Schema.Struct({ base: Schema.optional(ColorValue) })),
  diff: Schema.optional(DiffDefinition),
  syntax: Schema.optional(SyntaxDefinition),
  markdown: Schema.optional(MarkdownDefinition),
})
/** ThemeTokensDefinition — documented for Open MAGO Kit API/type reference. */
export type ThemeTokensDefinition = Schema.Schema.Type<typeof ThemeTokensDefinition>

const DialogTokensDefinition = Schema.Struct({
  ...ThemeTokensDefinition.fields,
  "@footer": Schema.optional(ThemeTokensDefinition),
})
/** DialogTokensDefinition — documented for Open MAGO Kit API/type reference. */
export type DialogTokensDefinition = Schema.Schema.Type<typeof DialogTokensDefinition>

const CompleteStatefulColorDefinition = Schema.Struct({
  base: ColorValue,
  $hovered: Schema.optional(ColorValue),
  $focused: Schema.optional(ColorValue),
  $pressed: Schema.optional(ColorValue),
  $selected: Schema.optional(ColorValue),
  $disabled: Schema.optional(ColorValue),
})

const CompleteActionColorDefinition = Schema.Struct({
  primary: CompleteStatefulColorDefinition,
  secondary: CompleteStatefulColorDefinition,
  destructive: CompleteStatefulColorDefinition,
})

const CompleteTextFeedbackDefinition = Schema.Struct({ base: ColorValue, muted: Schema.optional(ColorValue) })
const CompleteBackgroundFeedbackDefinition = Schema.Struct({ base: ColorValue })

const CompleteThemeTokensDefinition = Schema.Struct({
  text: Schema.Struct({
    base: ColorValue,
    muted: ColorValue,
    faint: Schema.optional(ColorValue),
    selection: Schema.optional(ColorValue),
    action: CompleteActionColorDefinition,
    formfield: CompleteStatefulColorDefinition,
    feedback: Schema.Struct({
      error: CompleteTextFeedbackDefinition,
      warning: CompleteTextFeedbackDefinition,
      success: CompleteTextFeedbackDefinition,
      info: CompleteTextFeedbackDefinition,
    }),
  }),
  background: Schema.Struct({
    base: ColorValue,
    selection: Schema.optional(ColorValue),
    raised: Schema.Struct({ base: ColorValue, high: ColorValue, max: ColorValue }),
    action: CompleteActionColorDefinition,
    formfield: CompleteStatefulColorDefinition,
    feedback: Schema.Struct({
      error: CompleteBackgroundFeedbackDefinition,
      warning: CompleteBackgroundFeedbackDefinition,
      success: CompleteBackgroundFeedbackDefinition,
      info: CompleteBackgroundFeedbackDefinition,
    }),
  }),
  border: Schema.Struct({ base: ColorValue }),
  scrollbar: Schema.Struct({ base: ColorValue }),
  diff: Schema.Struct({
    text: Schema.Struct({ added: ColorValue, removed: ColorValue, context: ColorValue, hunkHeader: ColorValue }),
    background: Schema.Struct({ added: ColorValue, removed: ColorValue, context: ColorValue }),
    highlight: Schema.Struct({ added: ColorValue, removed: ColorValue }),
    lineNumber: Schema.Struct({
      text: ColorValue,
      background: Schema.Struct({ added: ColorValue, removed: ColorValue }),
    }),
  }),
  syntax: Schema.Record(SyntaxToken, HueColorValue),
  markdown: Schema.Record(MarkdownToken, HueColorValue),
})

const ThemeDefinitionFields = Schema.Struct({
  hue: HueDefinition,
  categorical: CategoricalDefinition,
  ...CompleteThemeTokensDefinition.fields,
  "@dialog": Schema.optional(DialogTokensDefinition),
})
/** ThemeDefinition — documented for Open MAGO Kit API/type reference. */
export const ThemeDefinition = ThemeDefinitionFields
/** ThemeDefinition — documented for Open MAGO Kit API/type reference. */
export type ThemeDefinition = Schema.Schema.Type<typeof ThemeDefinition>

/** BaseThemeDefinition — documented for Open MAGO Kit API/type reference. */
export const BaseThemeDefinition = Schema.Struct({
  categorical: CategoricalDefinition,
  ...CompleteThemeTokensDefinition.fields,
  "@dialog": Schema.optional(DialogTokensDefinition),
})
/** BaseThemeDefinition — documented for Open MAGO Kit API/type reference. */
export type BaseThemeDefinition = Schema.Schema.Type<typeof BaseThemeDefinition>

/** ModeDefinition — documented for Open MAGO Kit API/type reference. */
export const ModeDefinition = Schema.Struct({
  hue: HueDefinition,
  categorical: Schema.optional(CategoricalDefinition),
  ...ThemeTokensDefinition.fields,
  "@dialog": Schema.optional(DialogTokensDefinition),
})
/** ModeDefinition — documented for Open MAGO Kit API/type reference. */
export type ModeDefinition = Schema.Schema.Type<typeof ModeDefinition>

const FileMetadata = {
  $schema: Schema.optional(Schema.String),
}
/** ThemeDocument — documented for Open MAGO Kit API/type reference. */
export const ThemeDocument = Schema.Union([
  Schema.Struct({
    ...FileMetadata,
    base: BaseThemeDefinition,
    light: ModeDefinition,
    dark: Schema.optional(ModeDefinition),
  }),
  Schema.Struct({
    ...FileMetadata,
    base: BaseThemeDefinition,
    light: Schema.optional(ModeDefinition),
    dark: ModeDefinition,
  }),
])
/** ThemeDocument — documented for Open MAGO Kit API/type reference. */
export type ThemeDocument = Schema.Schema.Type<typeof ThemeDocument>
