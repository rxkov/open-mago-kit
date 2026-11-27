import { Plugin } from "@opencode/plugin/tui"
import { createSignal, Show } from "solid-js"
import { MagoKitDashboard, dashboardData } from "./dashboard"

export function dashboardEnabled(value = Bun.env.OPEN_MAGO_KIT_DASHBOARD) {
  return value === "1"
}

export default Plugin.define({
  id: "open-mago-kit.dashboard",
  setup(context) {
    const [server, setServer] = createSignal("connecting")
    const stop = context.data.on("server.connected", () => setServer("connected"))
    context.ui.slot({
      append: "app",
      render: () => (
        <Show when={dashboardEnabled()}>
          <MagoKitDashboard theme={context.theme} data={dashboardData(server())} />
        </Show>
      ),
    })
    return stop
  },
})
