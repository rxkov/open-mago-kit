/**
 * @file packages/tui/src/feature-plugins/system/storybook/mago-kit-dashboard.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Plugin } from "@opencode/plugin/tui"
import { useTerminalDimensions } from "@opentui/solid"
import { createSignal, For } from "solid-js"
import { dashboardData, MagoKitDashboard } from "../../open-mago-kit/dashboard"
import { StoryFooter } from "./footer"
import type { Story } from "./index"

function MagoKitDashboardStory(props: { context: Plugin.Context }) {
  const dimensions = useTerminalDimensions()
  const theme = props.context.theme
  const [server, setServer] = createSignal<"connected" | "disconnected">("connected")
  const toggleServer = () => setServer((current) => (current === "connected" ? "disconnected" : "connected"))

  props.context.keymap.layer(() => ({
    commands: [
      { bind: "s", title: "Toggle server", group: "Storybook", run: toggleServer },
      {
        bind: "r",
        title: "Reset story",
        group: "Storybook",
        run: () => setServer("connected"),
      },
      {
        bind: "escape",
        title: "Back to storybook",
        group: "Storybook",
        run: () => props.context.ui.router.navigate({ type: "plugin", name: "storybook" }),
      },
    ],
  }))

  return (
    <box width={dimensions().width} height={dimensions().height} backgroundColor={theme.background.base}>
      <box paddingTop={1} paddingLeft={2} paddingRight={2} flexDirection="column">
        <text fg={theme.text.base}>MAGO KIT — design system story</text>
        <text fg={theme.text.muted}>Black void, phosphor accent, neutral type.</text>
        <box height={1} />
        <text fg={theme.text.muted}>DESIGN SYSTEM / palette</text>
        <text fg={theme.text.base}>void surface phosphor info warn error</text>
        <box flexDirection="row" gap={1} height={1}>
          <box width={6} height={1} backgroundColor={theme.background.base} />
          <box width={6} height={1} backgroundColor={theme.background.raised.base} />
          <box width={6} height={1} backgroundColor={theme.text.feedback.success.base} />
          <box width={6} height={1} backgroundColor={theme.text.feedback.info.base} />
          <box width={6} height={1} backgroundColor={theme.text.feedback.warning.base} />
          <box width={6} height={1} backgroundColor={theme.text.feedback.error.base} />
        </box>
        <box height={1} />
        <For each={["session / live", "session / fixture", "tool pane / replay", "editor / buffer"]}>
          {(line) => <text fg={theme.text.muted}>{line}</text>}
        </For>
      </box>
      <box flexGrow={1} />
      <MagoKitDashboard theme={theme} data={dashboardData(server())} />
      <StoryFooter
        context={props.context}
        title="storybook / mago kit dashboard"
        details={[`server: ${server()}`, `cols: ${dimensions().width}`]}
        message="Resize for narrow and wide layouts"
        controls={[
          { shortcut: "s", label: "toggle server" },
          { shortcut: "r", label: "reset" },
          { shortcut: "esc", label: "back" },
        ]}
      />
    </box>
  )
}

/** magoKitDashboardStory — documented for Open MAGO Kit API/type reference. */
export const magoKitDashboardStory: Story = {
  id: "mago-kit-dashboard",
  title: "MAGO KIT dashboard",
  render: (context) => <MagoKitDashboardStory context={context} />,
}
