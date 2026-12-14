/**
 * @file packages/gui-plugins/src/open-mago-kit/panels.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { PanelTab } from "@opencode/plugin/gui"

/** magoPanelIds — documented for Open MAGO Kit API/type reference. */
export const magoPanelIds = ["interfaces", "tools", "traffic", "websec", "osint", "loop", "activity"] as const

/** MagoPanelId — documented for Open MAGO Kit API/type reference. */
export type MagoPanelId = (typeof magoPanelIds)[number]

/** magoTabs — documented for Open MAGO Kit API/type reference. */
export function magoTabs(title: (id: MagoPanelId) => string): readonly PanelTab[] {
  return magoPanelIds.map((id) => ({
    id,
    get title() {
      return title(id)
    },
    closable: id === "websec" || id === "osint" || id === "loop" ? "compact" : false,
    pinned: false,
    fallback: id === "websec",
  }))
}
