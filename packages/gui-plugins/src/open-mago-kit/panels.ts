import type { PanelTab } from "@opencode/plugin/gui"

export const magoPanelIds = ["interfaces", "tools", "traffic", "websec", "osint", "activity"] as const

export type MagoPanelId = (typeof magoPanelIds)[number]

export function magoTabs(title: (id: MagoPanelId) => string): readonly PanelTab[] {
  return magoPanelIds.map((id) => ({
    id,
    get title() {
      return title(id)
    },
    closable: id === "websec" || id === "osint" ? "compact" : false,
    pinned: false,
    fallback: id === "websec",
  }))
}
