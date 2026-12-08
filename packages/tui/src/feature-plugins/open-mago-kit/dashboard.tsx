/**
 * @file packages/tui/src/feature-plugins/open-mago-kit/dashboard.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ComponentTheme } from "../../theme/component"
import { TextAttributes, type RGBA } from "@opentui/core"
import { useTerminalDimensions } from "@opentui/solid"
import { Show } from "solid-js"
import { MAGO_ADAPTER_ID, MAGO_SCHEMA_VERSION } from "../../../../gui-plugins/src/open-mago-kit/contract"
import { TOOL_PANE_REDACTION_RULES } from "../../../../gui-plugins/src/open-mago-kit/tool-pane/contract"
import {
  magoCliCommands,
  magoCockpitKeys,
  magoSurfaceSlugs,
  magoToolIds,
} from "./catalog"

/** MagoKitDashboardData — documented for Open MAGO Kit API/type reference. */
export type MagoKitDashboardData = {
  readonly surfaces: readonly string[]
  readonly commands: readonly string[]
  readonly cockpitKeys: readonly string[]
  readonly tools: readonly string[]
  readonly schemaVersion: string
  readonly adapterId: string
  readonly redactionRules: readonly string[]
  readonly server: string
}

/** dashboardData — documented for Open MAGO Kit API/type reference. */
export function dashboardData(server: string): MagoKitDashboardData {
  return {
    surfaces: magoSurfaceSlugs,
    commands: magoCliCommands,
    cockpitKeys: magoCockpitKeys,
    tools: magoToolIds,
    schemaVersion: String(MAGO_SCHEMA_VERSION),
    adapterId: MAGO_ADAPTER_ID,
    redactionRules: TOOL_PANE_REDACTION_RULES,
    server,
  }
}

function BilingualLabel(props: {
  readonly en: string
  readonly ru: string
  readonly value?: string
  readonly fg: RGBA
  readonly muted: RGBA
}) {
  return (
    <>
      <span style={{ fg: props.fg, attributes: TextAttributes.BOLD }}>{props.en}</span>
      <span style={{ fg: props.muted }}>{` — ${props.ru}`}</span>
      <Show when={props.value}>{(value) => <span style={{ fg: props.fg }}>{` ${value()}`}</span>}</Show>
    </>
  )
}

function preview(items: readonly string[], limit: number) {
  const visible = items.slice(0, limit)
  const hidden = items.length - visible.length
  return hidden > 0 ? `${visible.join(" · ")} +${hidden} ещё` : visible.join(" · ")
}

/** MagoKitDashboard — documented for Open MAGO Kit API/type reference. */
export function MagoKitDashboard(props: { theme: ComponentTheme; data: MagoKitDashboardData }) {
  const dimensions = useTerminalDimensions()
  const width = () => Math.min(60, Math.max(32, dimensions().width - 2))
  const compact = () => dimensions().height < 18
  const narrow = () => dimensions().width < 60
  const limit = () => (narrow() ? 3 : 5)
  const connected = () => props.data.server === "connected"
  const label = () => ({ fg: props.theme.text.base, muted: props.theme.text.muted })
  const count = (en: string, ru: string, value: number) => (
    <text>
      <BilingualLabel en={en} ru={ru} value={String(value)} fg={label().fg} muted={label().muted} />
    </text>
  )

  return (
    <box
      position="absolute"
      top={1}
      right={1}
      width={width()}
      zIndex={1500}
      backgroundColor={props.theme.background.base}
      border={["left", "right"]}
      borderColor={props.theme.border.base}
      paddingLeft={1}
      paddingRight={1}
      flexDirection="column"
      flexShrink={0}
    >
      <text fg={label().fg} attributes={TextAttributes.BOLD}>
        [M] MAGO KIT
      </text>
      <text>
        <BilingualLabel en="RUNTIME" ru="Среда" value="cli-tui" fg={label().fg} muted={label().muted} />
      </text>
      <text>
        <BilingualLabel en="PRIMARY" ru="Основной" value="tui" fg={label().fg} muted={label().muted} />
      </text>
      <Show
        when={narrow()}
        fallback={
          <>
            <box flexDirection="row" gap={2}>
              {count("SURFACES", "Поверхности", props.data.surfaces.length)}
              {count("CLI", "Команды", props.data.commands.length)}
            </box>
            <box flexDirection="row" gap={2}>
              {count("TOOLS", "Инструменты", props.data.tools.length)}
              {count("KEY CAPS", "Клавиши", props.data.cockpitKeys.length)}
            </box>
          </>
        }
      >
        {count("SURFACES", "Поверхности", props.data.surfaces.length)}
        {count("CLI", "Команды", props.data.commands.length)}
        {count("TOOLS", "Инструменты", props.data.tools.length)}
        {count("KEY CAPS", "Клавиши", props.data.cockpitKeys.length)}
      </Show>
      <Show when={!compact()}>
        <box flexDirection="row" gap={2}>
          <text>
            <BilingualLabel
              en="SCHEMA"
              ru="Схема"
              value={`v${props.data.schemaVersion}`}
              fg={label().fg}
              muted={label().muted}
            />
          </text>
          <text>
            <BilingualLabel en="STABLE IDS" ru="Стабильные идентификаторы" fg={label().fg} muted={label().muted} />
          </text>
        </box>
        <text>
          <BilingualLabel en="ADAPTER" ru="Адаптер" value={props.data.adapterId} fg={label().fg} muted={label().muted} />
        </text>
        <text>
          <BilingualLabel
            en="SURFACE"
            ru="Поверхность"
            value={preview(props.data.surfaces, limit())}
            fg={label().fg}
            muted={label().muted}
          />
        </text>
        <text>
          <BilingualLabel
            en="COMMAND"
            ru="Команда"
            value={preview(props.data.commands, limit())}
            fg={label().fg}
            muted={label().muted}
          />
        </text>
        <text>
          <BilingualLabel
            en="TOOL"
            ru="Инструмент"
            value={preview(props.data.tools, limit())}
            fg={label().fg}
            muted={label().muted}
          />
        </text>
        <text>
          <BilingualLabel
            en="REDACTION"
            ru="Маскирование"
            value={props.data.redactionRules.join(" · ")}
            fg={label().fg}
            muted={label().muted}
          />
        </text>
      </Show>
      <text>
        <BilingualLabel
          en="SERVER"
          ru="Сервер"
          value={connected() ? "подключён" : "не подключён"}
          fg={connected() ? props.theme.text.feedback.success.base : props.theme.text.feedback.error.base}
          muted={label().muted}
        />
      </text>
    </box>
  )
}
