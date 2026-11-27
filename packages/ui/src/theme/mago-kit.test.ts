import { describe, expect, test } from "bun:test"
import theme from "./themes/oc-2.json"

describe("Open MAGO Kit desktop theme", () => {
  test("ships phosphor green on deep void in both schemes", () => {
    expect(theme.name).toBe("Open MAGO Kit")
    expect(theme.id).toBe("oc-2")

    for (const mode of ["light", "dark"] as const) {
      expect(theme[mode].palette.neutral).toBe("#050805")
      expect(theme[mode].palette.ink).toBe("#b9ffb0")
      expect(theme[mode].palette.primary).toBe("#39ff6a")
      expect(theme[mode].v2Overrides["v2-background-bg-base"]).toBe("var(--v2-grey-1200)")
      expect(theme[mode].v2Overrides["v2-text-text-base"]).toBe("var(--v2-grey-100)")
      expect(theme[mode].v2Overrides["v2-text-text-accent"]).toBe("var(--v2-green-400)")
    }
  })
})
