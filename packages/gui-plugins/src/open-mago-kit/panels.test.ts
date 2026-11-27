import { describe, expect, test } from "bun:test"
import { magoPanelIds, magoTabs } from "./panels"

describe("Open MAGO Kit panel inventory", () => {
  test("lists the interfaces tab, tool workbench, traffic console and activity lanes", () => {
    expect(magoPanelIds).toEqual(["interfaces", "tools", "traffic", "activity"])

    const titles = {
      interfaces: "Interfaces",
      tools: "Tools",
      traffic: "Traffic",
      activity: "Activity",
    }

    const tabs = magoTabs((id) => titles[id])

    expect(tabs.map((tab) => tab.id)).toEqual(["interfaces", "tools", "traffic", "activity"])
    expect(tabs.map((tab) => tab.title)).toEqual(["Interfaces", "Tools", "Traffic", "Activity"])
    expect(tabs[0]?.fallback).toBe(true)
  })
})
