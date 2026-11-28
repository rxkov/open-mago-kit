import { Plugin } from "@opencode/plugin/gui"
import { ToolPaneIpc } from "./contract"

const setup: Plugin.MainSetup = (ctx) => {
  ctx.provide(ToolPaneIpc, {
    reload: async () => {},
  })
}

export default setup
