/**
 * @file packages/desktop/src/main/service/registration-file.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { afterEach, describe, expect, test } from "bun:test"
import path from "node:path"
import { registrationFile } from "./registration-file"

describe("service registration file", () => {
  const scenarios = [
    ["local", "service-local.json"],
    ["dev", "service.json"],
    ["beta", "service.json"],
    ["prod", "service-prod.json"],
  ] as const

  test.each(scenarios)("uses the CLI registration name for the %s channel", (channel, name) => {
    expect(registrationFile(channel, "/Users/tester")).toBe(
      path.join("/Users/tester", ".local", "state", "opencode", name),
    )
  })

  test("honors XDG_STATE_HOME", () => {
    expect(registrationFile("prod", "/Users/tester", "/custom/state")).toBe(
      path.join("/custom/state", "opencode", "service-prod.json"),
    )
  })

  test("uses the local registration when the desktop server channel is local", () => {
    const previous = process.env.OPENCODE_DESKTOP_SERVER_CHANNEL
    process.env.OPENCODE_DESKTOP_SERVER_CHANNEL = "local"

    try {
      expect(registrationFile("prod", "/Users/tester")).toBe(
        path.join("/Users/tester", ".local", "state", "opencode", "service-local.json"),
      )
    } finally {
      if (previous === undefined) delete process.env.OPENCODE_DESKTOP_SERVER_CHANNEL
      else process.env.OPENCODE_DESKTOP_SERVER_CHANNEL = previous
    }
  })

  afterEach(() => {
    delete process.env.OPENCODE_DESKTOP_SERVER_CHANNEL
  })
})
