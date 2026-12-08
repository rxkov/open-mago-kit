/**
 * @file packages/desktop/src/shared/ipc-rpc/app.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Rpc, RpcGroup } from "effect/rpc"

const ServerReadyData = Schema.Struct({
  url: Schema.String,
})

/** AppAwaitInitialization — documented for Open MAGO Kit API/type reference. */
export const AppAwaitInitialization = Rpc.make("AppAwaitInitialization", { success: ServerReadyData })

/** AppReconnectService — documented for Open MAGO Kit API/type reference. */
export const AppReconnectService = Rpc.make("AppReconnectService", { success: ServerReadyData })

// The renderer listens for DeepLinksOpened before it reports ready, and acknowledges each delivery once handled.
/** AppReadyDeepLinks — documented for Open MAGO Kit API/type reference. */
export const AppReadyDeepLinks = Rpc.make("AppReadyDeepLinks")

/** AppAcknowledgeDeepLinks — documented for Open MAGO Kit API/type reference. */
export const AppAcknowledgeDeepLinks = Rpc.make("AppAcknowledgeDeepLinks", {
  payload: { attempt: Schema.Number },
})

/** AppIsFirstLaunchOnboardingPending — documented for Open MAGO Kit API/type reference. */
export const AppIsFirstLaunchOnboardingPending = Rpc.make("AppIsFirstLaunchOnboardingPending", {
  success: Schema.Boolean,
})

/** AppFinishFirstLaunchOnboarding — documented for Open MAGO Kit API/type reference. */
export const AppFinishFirstLaunchOnboarding = Rpc.make("AppFinishFirstLaunchOnboarding", {
  payload: { createDefaultProject: Schema.Boolean },
  success: Schema.NullOr(Schema.String),
})

/** AppCheckAppExists — documented for Open MAGO Kit API/type reference. */
export const AppCheckAppExists = Rpc.make("AppCheckAppExists", {
  payload: { appName: Schema.String },
  success: Schema.Boolean,
})

/** AppResolveAppPath — documented for Open MAGO Kit API/type reference. */
export const AppResolveAppPath = Rpc.make("AppResolveAppPath", {
  payload: { appName: Schema.String },
  success: Schema.NullOr(Schema.String),
})

/** AppSetBackgroundColor — documented for Open MAGO Kit API/type reference. */
export const AppSetBackgroundColor = Rpc.make("AppSetBackgroundColor", {
  payload: { color: Schema.String },
})

/** AppExportDebugLogs — documented for Open MAGO Kit API/type reference. */
export const AppExportDebugLogs = Rpc.make("AppExportDebugLogs", { success: Schema.String })

/** AppSetForceFocus — documented for Open MAGO Kit API/type reference. */
export const AppSetForceFocus = Rpc.make("AppSetForceFocus", {
  payload: { enabled: Schema.Boolean },
})

/** AppRecordFatalRendererError — documented for Open MAGO Kit API/type reference. */
export const AppRecordFatalRendererError = Rpc.make("AppRecordFatalRendererError", {
  payload: {
    error: Schema.Struct({
      error: Schema.String,
      url: Schema.String,
      version: Schema.optionalKey(Schema.String),
      platform: Schema.String,
      os: Schema.optionalKey(Schema.String),
    }),
  },
})

/** AppGetSpellcheckEnabled — documented for Open MAGO Kit API/type reference. */
export const AppGetSpellcheckEnabled = Rpc.make("AppGetSpellcheckEnabled", { success: Schema.Boolean })

/** AppSetSpellcheckEnabled — documented for Open MAGO Kit API/type reference. */
export const AppSetSpellcheckEnabled = Rpc.make("AppSetSpellcheckEnabled", {
  payload: { enabled: Schema.Boolean },
})

/** AppGetSmoothScrollingEnabled — documented for Open MAGO Kit API/type reference. */
export const AppGetSmoothScrollingEnabled = Rpc.make("AppGetSmoothScrollingEnabled", { success: Schema.Boolean })

/** AppSetSmoothScrollingEnabled — documented for Open MAGO Kit API/type reference. */
export const AppSetSmoothScrollingEnabled = Rpc.make("AppSetSmoothScrollingEnabled", {
  payload: { enabled: Schema.Boolean },
})

/** AppSetNativeTranslations — documented for Open MAGO Kit API/type reference. */
export const AppSetNativeTranslations = Rpc.make("AppSetNativeTranslations", {
  payload: { value: Schema.Unknown },
})

/** AppRelaunch — documented for Open MAGO Kit API/type reference. */
export const AppRelaunch = Rpc.make("AppRelaunch")

/** AppRpcs — documented for Open MAGO Kit API/type reference. */
export const AppRpcs = RpcGroup.make(
  AppAwaitInitialization,
  AppReconnectService,
  AppReadyDeepLinks,
  AppAcknowledgeDeepLinks,
  AppIsFirstLaunchOnboardingPending,
  AppFinishFirstLaunchOnboarding,
  AppCheckAppExists,
  AppResolveAppPath,
  AppSetBackgroundColor,
  AppExportDebugLogs,
  AppSetForceFocus,
  AppGetSpellcheckEnabled,
  AppSetSpellcheckEnabled,
  AppGetSmoothScrollingEnabled,
  AppSetSmoothScrollingEnabled,
  AppRecordFatalRendererError,
  AppSetNativeTranslations,
  AppRelaunch,
)
