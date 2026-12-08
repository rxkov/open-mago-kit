/**
 * @file packages/ui/src/theme/mago-kit.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import theme from "./themes/oc-2.json"
import type { ThemeVariant } from "./types"
import { resolveThemeVariantV2 } from "./v2/resolve"

describe("Open MAGO Kit desktop theme", () => {
  test("ships phosphor green on deep void in both schemes", () => {
    expect(theme.name).toBe("Open MAGO Kit")
    expect(theme.id).toBe("oc-2")

    for (const mode of ["light", "dark"] as const) {
      expect(theme[mode].palette.neutral).toBe("#000000")
      expect(theme[mode].palette.ink).toBe("#00ff66")
      expect(theme[mode].palette.primary).toBe("#00ff66")
      expect(theme[mode].v2Overrides["v2-background-bg-base"]).toBe("var(--v2-grey-1200)")
      expect(theme[mode].v2Overrides["v2-text-text-base"]).toBe("var(--v2-green-400)")
      expect(theme[mode].v2Overrides["v2-text-text-accent"]).toBe("var(--v2-green-100)")

      // SAFETY: test fixture is a known ThemeVariant shape for the selected mode.
      const tokens = resolveThemeVariantV2(theme[mode] as ThemeVariant, mode === "dark")

      expect(tokens["v2-grey-1200"]).toBe("#000000")
      expect(tokens["v2-green-100"]).toBe("#a8ffd8")
      expect(tokens["v2-green-200"]).toBe("#6fffc4")
      expect(tokens["v2-green-300"]).toBe("#2dbd7c")
      expect(tokens["v2-green-400"]).toBe("#00ff66")
      expect(tokens["v2-green-500"]).toBe("#00c050")
      expect(tokens["v2-green-600"]).toBe("#00874f")
      expect(tokens["v2-green-700"]).toBe("#00802f")
      expect(tokens["v2-green-800"]).toBe("#003d17")
      expect(tokens["v2-green-900"]).toBe("#00330f")
      expect(tokens["v2-green-1000"]).toBe("#002a0c")
      expect(tokens["v2-green-1100"]).toBe("#002108")
      expect(tokens["v2-green-1200"]).toBe("#001705")
    }
  })
})
