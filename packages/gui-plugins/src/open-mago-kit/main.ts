import { createToolPaneReplayClient, type ToolPaneReplayRequest } from "@open-mago-kit/mago-kit/tool-pane/replay"
import { createSidecarToolPaneReplayGate } from "@open-mago-kit/mago-kit/tool-pane/sidecar-replay-gate"
import { Plugin } from "@opencode/plugin/gui"
import { ToolPaneIpc } from "./contract"

export function createMainIpc() {
  const gate = createSidecarToolPaneReplayGate()
  const replayClient = createToolPaneReplayClient(gate)

  return {
    state: () => ({ events: [] }),
    reload: async () => {},
    replay: (input: ToolPaneReplayRequest, caller: { readonly signal: AbortSignal }) => replayClient.replay(input, caller),
  }
}

const setup: Plugin.MainSetup = (ctx) => {
  ctx.provide(ToolPaneIpc, createMainIpc())
}

export default setup
