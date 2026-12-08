/**
 * @file packages/tui/test/theme/mago-kit.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { RGBA } from "@opentui/core"
import { expect, test } from "bun:test"
import { resolveThemeDocument } from "@opencode/theme/tui"
import { getOpenCodeTheme } from "../../src/theme"

const rgb = (hex: string) => RGBA.fromHex(hex).toInts()

test("default TUI theme keeps MAGO phosphor on a black void", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")

  expect(theme.background.base.toInts()).toEqual(rgb("#000000"))
  expect(theme.background.raised.base.toInts()).toEqual(rgb("#101010"))
  expect(theme.text.base.toInts()).toEqual(rgb("#e8f2ea"))
  expect(theme.text.muted.toInts()).toEqual(rgb("#a8b8ac"))
  expect(theme.text.feedback.success.base.toInts()).toEqual(rgb("#39ff88"))
  expect(theme.text.feedback.info.base.toInts()).toEqual(rgb("#c792ff"))
  expect(theme.text.feedback.warning.base.toInts()).toEqual(rgb("#ffd257"))
  expect(theme.text.feedback.error.base.toInts()).toEqual(rgb("#ff6b6b"))
  expect(theme.border.base.toInts()).toEqual(rgb("#2a2a2a"))
  expect(theme.scrollbar.base.toInts()).toEqual(rgb("#39ff88"))
  expect(theme.syntax.comment.toInts()).toEqual(rgb("#74857a"))
  expect(theme.markdown.text.toInts()).toEqual(rgb("#c9d6cc"))
})

test("feedback roles stay visually distinct", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")
  const colors = [
    theme.text.feedback.success.base,
    theme.text.feedback.info.base,
    theme.text.feedback.warning.base,
    theme.text.feedback.error.base,
  ].map((color) => color.toInts().join(","))

  expect(new Set(colors).size).toBe(colors.length)
})

test("form fields keep a black surface with phosphor text", () => {
  const theme = resolveThemeDocument(getOpenCodeTheme(), "dark")

  expect(theme.background.formfield.base.toInts()).toEqual(rgb("#000000"))
  expect(theme.background.formfield.focused.toInts()).toEqual(rgb("#000000"))
  expect(theme.text.formfield.base.toInts()).toEqual(rgb("#e8f2ea"))
  expect(theme.text.formfield.focused.toInts()).toEqual(rgb("#39ff88"))
})
