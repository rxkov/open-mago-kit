import { RGBA } from "@opentui/core"
import { expect, test } from "bun:test"
import { resolveThemeDocument } from "@opencode/theme/tui"
import { getOpenCodeTheme } from "../../src/theme"

const rgb = (hex: string) => RGBA.fromHex(hex).toInts()

test("default TUI theme is MAGO phosphor on deep void", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")

  expect(theme.background.base.toInts()).toEqual(rgb("#050805"))
  expect(theme.text.base.toInts()).toEqual(rgb("#b9ffb0"))
  expect(theme.text.feedback.success.base.toInts()).toEqual(rgb("#39ff6a"))
  expect(theme.text.feedback.warning.base.toInts()).toEqual(rgb("#ffd257"))
  expect(theme.border.base.toInts()).toEqual(rgb("#1d4d2b"))
})
