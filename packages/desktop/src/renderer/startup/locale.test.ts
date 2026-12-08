/**
 * @file packages/desktop/src/renderer/startup/locale.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { storedLocaleValue } from "./locale-value"

describe("desktop stored locale", () => {
  test("extracts the current locale field and ignores missing locale data", () => {
    expect(storedLocaleValue('{"locale":"fr"}')).toBe("fr")
    expect(storedLocaleValue('{"other":true,"locale" : "zht"}')).toBe("zht")
    expect(storedLocaleValue(null)).toBeUndefined()
    expect(storedLocaleValue("{}")).toBeUndefined()
  })
})
