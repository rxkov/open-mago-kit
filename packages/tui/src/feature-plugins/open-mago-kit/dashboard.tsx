import type { ComponentTheme } from "../../theme/component"
import { TextAttributes } from "@opentui/core"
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

function preview(items: readonly string[], limit: number) {
  const visible = items.slice(0, limit)
  const hidden = items.length - visible.length
  return hidden > 0 ? `${visible.join(" · ")} +${hidden} more` : visible.join(" · ")
}

export function MagoKitDashboard(props: { theme: ComponentTheme; data: MagoKitDashboardData }) {
  const dimensions = useTerminalDimensions()
  const width = () => Math.min(60, Math.max(32, dimensions().width - 2))
  const compact = () => dimensions().height < 18
  const limit = () => (dimensions().width < 60 ? 3 : 5)
  const connected = () => props.data.server === "connected"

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
      <text fg={props.theme.text.feedback.success.base} attributes={TextAttributes.BOLD}>
        OPEN MAGO KIT
      </text>
      <box flexDirection="row" gap={2}>
        <text fg={props.theme.text.base}>RUNTIME cli-tui</text>
        <text fg={props.theme.text.base}>PRIMARY tui</text>
      </box>
      <box flexDirection="row" gap={2}>
        <text fg={props.theme.text.muted}>SURFACES {props.data.surfaces.length}</text>
        <text fg={props.theme.text.muted}>CLI {props.data.commands.length}</text>
        <text fg={props.theme.text.muted}>TOOLS {props.data.tools.length}</text>
        <text fg={props.theme.text.muted}>KEYS {props.data.cockpitKeys.length}</text>
      </box>
      <box flexDirection="row" gap={2}>
        <text fg={props.theme.text.muted}>SCHEMA v{props.data.schemaVersion}</text>
        <text fg={props.theme.text.muted}>STABLE IDS</text>
      </box>
      <text fg={props.theme.text.muted}>ADAPTER {props.data.adapterId}</text>
      <Show when={!compact()}>
        <text fg={props.theme.text.muted}>SURFACE {preview(props.data.surfaces, limit())}</text>
        <text fg={props.theme.text.muted}>COMMAND {preview(props.data.commands, limit())}</text>
        <text fg={props.theme.text.muted}>TOOL {preview(props.data.tools, limit())}</text>
      </Show>
      <text fg={props.theme.text.muted}>REDACTION {props.data.redactionRules.join(" · ")}</text>
      <text fg={connected() ? props.theme.text.feedback.success.base : props.theme.text.feedback.error.base}>
        {`server ${props.data.server}`}
      </text>
    </box>
  )
}
