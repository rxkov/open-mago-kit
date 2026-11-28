import { RGBA } from "@opentui/core"
import { expect, test } from "bun:test"
import { resolveThemeDocument } from "@opencode/theme/tui"
import { getOpenCodeTheme } from "../../src/theme"

const rgb = (hex: string) => RGBA.fromHex(hex).toInts()

test("default TUI theme follows the Tesseract phosphor ramp", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")

  expect(theme.background.base.toInts()).toEqual(rgb("#000000"))
  expect(theme.background.raised.base.toInts()).toEqual(rgb("#003d17"))
  expect(theme.text.base.toInts()).toEqual(rgb("#00ff66"))
  expect(theme.text.muted.toInts()).toEqual(rgb("#2dbd7c"))
  expect(theme.text.faint.toInts()).toEqual(rgb("#00c050"))
  expect(theme.text.feedback.success.base.toInts()).toEqual(rgb("#a8ffd8"))
  expect(theme.text.feedback.info.base.toInts()).toEqual(rgb("#00ff66"))
  expect(theme.text.feedback.warning.base.toInts()).toEqual(rgb("#00802f"))
  expect(theme.text.feedback.error.base.toInts()).toEqual(rgb("#a8ffd8"))
  expect(theme.border.base.toInts()).toEqual(rgb("#00874f"))
  expect(theme.scrollbar.base.toInts()).toEqual(rgb("#00ff66"))
})

test("default TUI theme has no yellow, cyan or red outside the ramp", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")
  const colors = [
    theme.text.action.primary.base,
    theme.text.action.secondary.focused,
    theme.text.formfield.selected,
    theme.diff.text.added,
    theme.diff.text.removed,
    theme.syntax.keyword,
    theme.syntax.variable,
    theme.syntax.number,
    theme.markdown.heading,
    theme.markdown.strong,
  ].map((color) => color.toInts())
  const ramp = ["#000000", "#003d17", "#00802f", "#00874f", "#00c050", "#00ff66", "#2dbd7c", "#6fffc4", "#a8ffd8"].map(
    rgb,
  )

  for (const color of colors) expect(ramp).toContainEqual(color)
})
