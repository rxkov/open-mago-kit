/**
 * @file packages/gui-plugins/src/open-mago-kit/identity.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { describe, expect, test } from "bun:test"
import { PRODUCT_ID, PRODUCT_NAME } from "./identity"

describe("open-mago-kit identity", () => {
  test("names the product and its plugin id", () => {
    expect(PRODUCT_ID).toBe("open-mago-kit")
    expect(PRODUCT_NAME).toBe("Open MAGO Kit")
  })
})
