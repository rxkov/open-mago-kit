/**
 * @file packages/gui-plugins/src/open-mago-kit/panels.test.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { magoPanelIds, magoTabs } from "./panels"

const { describe, expect, test } = await import("bun:test")

describe("Open MAGO Kit panel inventory", () => {
  test("lists all lanes with WebSec as default and OSINT closable", () => {
    expect(magoPanelIds).toEqual(["interfaces", "tools", "traffic", "websec", "osint", "loop", "activity"])

    const titles = {
      interfaces: "Interfaces",
      tools: "Tools",
      traffic: "Traffic",
      websec: "WebSec",
      osint: "OSINT",
      loop: "Loop",
      activity: "Activity",
    }

    const tabs = magoTabs((id) => titles[id])

    expect(tabs.map((tab) => tab.id)).toEqual(["interfaces", "tools", "traffic", "websec", "osint", "loop", "activity"])
    expect(tabs.map((tab) => tab.title)).toEqual(["Interfaces", "Tools", "Traffic", "WebSec", "OSINT", "Loop", "Activity"])
    expect(tabs.map((tab) => tab.closable)).toEqual([false, false, false, "compact", "compact", "compact", false])
    expect(tabs.map((tab) => tab.pinned)).toEqual([false, false, false, false, false, false, false])
    expect(tabs.map((tab) => tab.fallback)).toEqual([false, false, false, true, false, false, false])
  })
})
