/**
 * @file packages/tui/test/feature-plugins/open-mago-kit/dashboard.test.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

/** @jsxImportSource @opentui/solid */
import { expect, test } from "bun:test"
import { resolveThemeDocument } from "@opencode/theme/tui"
import { testRender } from "@opentui/solid"
import {
  magoCliCommands as guiCommands,
  magoCockpitKeys as guiKeys,
  magoSurfaceSlugs as guiSurfaces,
  magoToolIds as guiTools,
} from "../../../../gui-plugins/src/open-mago-kit/interfaces"
import { MAGO_SCHEMA_VERSION } from "../../../../gui-plugins/src/open-mago-kit/contract"
import { getOpenCodeTheme, parseTheme } from "../../../src/theme"
import { createComponentTheme } from "../../../src/theme/component"
import { MagoKitDashboard, dashboardData } from "../../../src/feature-plugins/open-mago-kit/dashboard"
import MagoKitDashboardPlugin from "../../../src/feature-plugins/open-mago-kit"
import { builtins } from "../../../src/plugin/builtins"

function theme() {
  return createComponentTheme(() => resolveThemeDocument(parseTheme(getOpenCodeTheme()), "dark"))
}

test("dashboard data matches the real GUI catalogs and contract", () => {
  const data = dashboardData("offline")

  expect([...data.surfaces]).toEqual([...guiSurfaces])
  expect([...data.commands]).toEqual([...guiCommands])
  expect([...data.cockpitKeys]).toEqual([...guiKeys])
  expect([...data.tools]).toEqual([...guiTools])
  expect(data.schemaVersion).toBe(String(MAGO_SCHEMA_VERSION))
  expect(data.redactionRules.length).toBeGreaterThan(0)
})

test("dashboard renders real counts and honest server state", async () => {
  const data = dashboardData("offline")
  const app = await testRender(() => <MagoKitDashboard theme={theme()} data={data} />, {
    width: 100,
    height: 30,
  })

  try {
    await app.renderOnce()
    const frame = app.captureCharFrame()
    expect(frame).toContain("[M] MAGO KIT")
    expect(frame).toContain("RUNTIME — Среда cli-tui")
    expect(frame).toContain("PRIMARY — Основной tui")
    expect(frame).toContain(`SURFACES — Поверхности ${data.surfaces.length}`)
    expect(frame).toContain(`CLI — Команды ${data.commands.length}`)
    expect(frame).toContain(`KEY CAPS — Клавиши ${data.cockpitKeys.length}`)
    expect(frame).toContain(`TOOLS — Инструменты ${data.tools.length}`)
    expect(frame).toContain(`SCHEMA — Схема v${data.schemaVersion}`)
    expect(frame).toContain("REDACTION — Маскирование")
    expect(frame).toContain("SERVER — Сервер не подключён")
    expect(frame).not.toContain("#00ff00")
  } finally {
    app.renderer.destroy()
  }
})

test("dashboard keeps identity and real counts in a narrow terminal", async () => {
  const data = dashboardData("connected")
  const app = await testRender(() => <MagoKitDashboard theme={theme()} data={data} />, {
    width: 46,
    height: 12,
  })

  try {
    await app.renderOnce()
    const frame = app.captureCharFrame()
    expect(frame).toContain("[M] MAGO KIT")
    expect(frame).toContain("RUNTIME — Среда cli-tui")
    expect(frame).toContain(`SURFACES — Поверхности ${data.surfaces.length}`)
    expect(frame).toContain(`CLI — Команды ${data.commands.length}`)
    expect(frame).toContain("SERVER — Сервер подключён")
  } finally {
    app.renderer.destroy()
  }
})

test("dashboard plugin is a built-in", () => {
  expect(builtins).toContain(MagoKitDashboardPlugin)
})

test("dashboard plugin renders by default without an environment flag", async () => {
  let render: (() => ReturnType<typeof MagoKitDashboard>) | undefined
  const app = await testRender(
    () => {
      const context = {
        app: { version: "test", channel: "open-mago-kit" },
        theme: theme(),
        data: { on: () => () => {} },
        ui: {
          slot(claim: { render: () => ReturnType<typeof MagoKitDashboard> }) {
            render = claim.render
            return () => {}
          },
        },
      }
      void MagoKitDashboardPlugin.setup(context as never)
      return render?.()
    },
    { width: 100, height: 30 },
  )

  try {
    await app.renderOnce()
    const frame = app.captureCharFrame()
    expect(frame).toContain("[M] MAGO KIT")
    expect(frame).toContain("RUNTIME — Среда cli-tui")
    expect(frame).toContain("PRIMARY — Основной tui")
  } finally {
    app.renderer.destroy()
  }
})
