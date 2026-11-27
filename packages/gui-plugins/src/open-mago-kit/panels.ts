export const magoPanelIds = ["interfaces", "tools", "traffic", "activity"] as const

export type MagoPanelId = (typeof magoPanelIds)[number]

export function magoTabs(title: (id: MagoPanelId) => string) {
  return magoPanelIds.map((id) => ({
    id,
    get title() {
      return title(id)
    },
    closable: false as const,
    fallback: id === "interfaces",
  }))
}
