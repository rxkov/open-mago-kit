/**
 * @file packages/tui/test/feature-plugins/system/storybook/mago-kit-dashboard.test.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { expect, test } from "bun:test"
import { resolveThemeDocument } from "@opencode/theme/tui"
import { testRender } from "@opentui/solid"
import { magoKitDashboardStory } from "../../../../src/feature-plugins/system/storybook/mago-kit-dashboard"
import { stories } from "../../../../src/feature-plugins/system/storybook/index"
import { getOpenCodeTheme, parseTheme } from "../../../../src/theme"
import { createComponentTheme } from "../../../../src/theme/component"

function theme() {
  return createComponentTheme(() => resolveThemeDocument(parseTheme(getOpenCodeTheme()), "dark"))
}

test("mago kit dashboard story is registered", () => {
  expect(magoKitDashboardStory.id).toBe("mago-kit-dashboard")
  expect(magoKitDashboardStory.title).toBe("MAGO KIT dashboard")
  expect(typeof magoKitDashboardStory.render).toBe("function")
  expect(stories.some((story) => story.id === magoKitDashboardStory.id)).toBe(true)
})

test("mago kit dashboard story renders at narrow and wide widths", async () => {
  const context = {
    theme: theme(),
    data: { on: () => () => {} },
    ui: { router: { navigate: () => {} } },
    keymap: { layer: () => {} },
  } as never

  for (const [width, height] of [
    [100, 30],
    [46, 12],
  ] as const) {
    const app = await testRender(() => magoKitDashboardStory.render(context), { width, height })
    try {
      await app.renderOnce()
      const frame = app.captureCharFrame()
      expect(frame).toContain("[M] MAGO KIT")
      expect(frame).toContain("SERVER — Сервер подключён")
      expect(frame).toContain("s toggle server")
      if (width === 100) {
        expect(frame).toContain("DESIGN SYSTEM / palette")
        expect(frame).toContain("void surface phosphor info warn error")
        expect(frame).toContain("storybook / mago kit dashboard")
        expect(frame).toContain("server: connected")
      }
    } finally {
      app.renderer.destroy()
    }
  }
})
