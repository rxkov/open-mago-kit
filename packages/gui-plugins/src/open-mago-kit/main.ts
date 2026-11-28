import { Plugin } from "@opencode/plugin/gui"
import { ToolPaneIpc } from "./contract"

const setup: Plugin.MainSetup = (ctx) => {
  ctx.provide(ToolPaneIpc, {
    state: () => ({ events: [] }),
    reload: async () => {},
  })
}

export default setup
