/**
 * @file packages/desktop/src/shared/ipc-rpc/menu.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"

const DesktopMenuAction = Schema.Literals([
  "app.installCli",
  "app.relaunch",
  "edit.undo",
  "edit.redo",
  "edit.cut",
  "edit.copy",
  "edit.paste",
  "edit.delete",
  "edit.selectAll",
  "view.reload",
  "view.toggleDevTools",
  "view.resetZoom",
  "view.zoomIn",
  "view.zoomOut",
  "view.toggleFullscreen",
  "window.new",
  "window.close",
  "window.minimize",
  "window.toggleMaximize",
])

/** MenuRunAction — documented for Open MAGO Kit API/type reference. */
export const MenuRunAction = Rpc.make("MenuRunAction", {
  payload: { action: DesktopMenuAction },
})

/** MenuRpcs — documented for Open MAGO Kit API/type reference. */
export const MenuRpcs = RpcGroup.make(MenuRunAction)
