/**
 * @file packages/tui/src/feature-plugins/open-mago-kit/index.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Plugin } from "@opencode/plugin/tui"
import { createSignal, Show } from "solid-js"
import { MagoKitDashboard, dashboardData } from "./dashboard"

export default Plugin.define({
  id: "open-mago-kit.dashboard",
  setup(context) {
    const [server, setServer] = createSignal("connecting")
    const stop = context.data.on("server.connected", () => setServer("connected"))
    context.ui.slot({
      append: "app",
      render: () => (
        <Show when={context.app.channel !== "test"}>
          <MagoKitDashboard theme={context.theme} data={dashboardData(server())} />
        </Show>
      ),
    })
    return stop
  },
})
