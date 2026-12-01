import { describe, expect, test } from "bun:test"
import { dict } from "./en"

describe("MAGO KIT branding", () => {
  test("names the app MAGO KIT", () => {
    expect(dict["app.name"]).toBe("MAGO KIT")
  })
})
