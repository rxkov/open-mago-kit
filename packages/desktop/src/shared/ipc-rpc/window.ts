/**
 * @file packages/desktop/src/shared/ipc-rpc/window.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { desktopZoomLevels } from "@opencode/app/desktop-menu"
import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"

/** WindowThemeReady — documented for Open MAGO Kit API/type reference. */
export const WindowThemeReady = Rpc.make("WindowThemeReady")

/** WindowRequestMicrophone — documented for Open MAGO Kit API/type reference. */
export const WindowRequestMicrophone = Rpc.make("WindowRequestMicrophone", { success: Schema.Boolean })

/** WindowSetVoiceCallActive — documented for Open MAGO Kit API/type reference. */
export const WindowSetVoiceCallActive = Rpc.make("WindowSetVoiceCallActive", { payload: { active: Schema.Boolean } })

/** WindowGetFocused — documented for Open MAGO Kit API/type reference. */
export const WindowGetFocused = Rpc.make("WindowGetFocused", { success: Schema.Boolean })

/** WindowGetFullscreen — documented for Open MAGO Kit API/type reference. */
export const WindowGetFullscreen = Rpc.make("WindowGetFullscreen", { success: Schema.Boolean })

/** WindowSetFocus — documented for Open MAGO Kit API/type reference. */
export const WindowSetFocus = Rpc.make("WindowSetFocus")

/** WindowShow — documented for Open MAGO Kit API/type reference. */
export const WindowShow = Rpc.make("WindowShow")

/** WindowGetZoomFactor — documented for Open MAGO Kit API/type reference. */
export const WindowGetZoomFactor = Rpc.make("WindowGetZoomFactor", { success: Schema.Number })

/** WindowSetZoomFactor — documented for Open MAGO Kit API/type reference. */
export const WindowSetZoomFactor = Rpc.make("WindowSetZoomFactor", {
  payload: { factor: Schema.Number },
})

/** WindowGetZoomLevel — documented for Open MAGO Kit API/type reference. */
export const WindowGetZoomLevel = Rpc.make("WindowGetZoomLevel", { success: Schema.Literals(desktopZoomLevels) })

/** WindowSetZoomLevel — documented for Open MAGO Kit API/type reference. */
export const WindowSetZoomLevel = Rpc.make("WindowSetZoomLevel", {
  payload: { level: Schema.Literals(desktopZoomLevels) },
})

/** WindowGetPinchZoomEnabled — documented for Open MAGO Kit API/type reference. */
export const WindowGetPinchZoomEnabled = Rpc.make("WindowGetPinchZoomEnabled", {
  success: Schema.Boolean,
})

/** WindowSetPinchZoomEnabled — documented for Open MAGO Kit API/type reference. */
export const WindowSetPinchZoomEnabled = Rpc.make("WindowSetPinchZoomEnabled", {
  payload: { enabled: Schema.Boolean },
})

/** WindowSetTitlebar — documented for Open MAGO Kit API/type reference. */
export const WindowSetTitlebar = Rpc.make("WindowSetTitlebar", {
  payload: {
    theme: Schema.Struct({
      mode: Schema.Literals(["light", "dark"]),
      scheme: Schema.optionalKey(Schema.Literals(["system", "light", "dark"])),
    }),
  },
})

/** WindowSetTrafficLightsPosition — documented for Open MAGO Kit API/type reference. */
export const WindowSetTrafficLightsPosition = Rpc.make("WindowSetTrafficLightsPosition", {
  payload: { x: Schema.Number, y: Schema.Number },
})

/** WindowSetTaskbarBadge — documented for Open MAGO Kit API/type reference. */
export const WindowSetTaskbarBadge = Rpc.make("WindowSetTaskbarBadge", {
  payload: { count: Schema.Int, description: Schema.String },
})

/** WindowRequestAttention — documented for Open MAGO Kit API/type reference. */
export const WindowRequestAttention = Rpc.make("WindowRequestAttention")

/** WindowSetTaskbarProgress — documented for Open MAGO Kit API/type reference. */
export const WindowSetTaskbarProgress = Rpc.make("WindowSetTaskbarProgress", {
  payload: { mode: Schema.Literals(["none", "indeterminate", "paused", "error"]) },
})

/** WindowShowToast — documented for Open MAGO Kit API/type reference. */
export const WindowShowToast = Rpc.make("WindowShowToast", {
  payload: { tag: Schema.String, title: Schema.String, body: Schema.String },
})

/** WindowDismissToast — documented for Open MAGO Kit API/type reference. */
export const WindowDismissToast = Rpc.make("WindowDismissToast", { payload: { tag: Schema.String } })

/** WindowRpcs — documented for Open MAGO Kit API/type reference. */
export const WindowRpcs = RpcGroup.make(
  WindowRequestAttention,
  WindowRequestMicrophone,
  WindowSetVoiceCallActive,
  WindowThemeReady,
  WindowGetFocused,
  WindowGetFullscreen,
  WindowSetFocus,
  WindowShow,
  WindowGetZoomFactor,
  WindowSetZoomFactor,
  WindowGetZoomLevel,
  WindowSetZoomLevel,
  WindowGetPinchZoomEnabled,
  WindowSetPinchZoomEnabled,
  WindowSetTitlebar,
  WindowSetTrafficLightsPosition,
  WindowSetTaskbarBadge,
  WindowSetTaskbarProgress,
  WindowShowToast,
  WindowDismissToast,
)
