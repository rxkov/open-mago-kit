/**
 * @file packages/desktop/src/main/constants.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { app } from "electron"
import { resolveIdentity, type Channel } from "./identity"

const raw = import.meta.env.OPENCODE_CHANNEL

/** CHANNEL — documented for Open MAGO Kit API/type reference. */
export const CHANNEL: Channel = raw === "local" || raw === "dev" || raw === "beta" || raw === "prod" ? raw : "dev"

/** VERSION — documented for Open MAGO Kit API/type reference. */
export const VERSION = app.isPackaged ? app.getVersion() : (process.env.OPENCODE_VERSION ?? app.getVersion())

const identity = resolveIdentity(CHANNEL, app.isPackaged)

/** APP_NAME — documented for Open MAGO Kit API/type reference. */
export const APP_NAME = identity.appName

/** APP_ID — documented for Open MAGO Kit API/type reference. */
export const APP_ID = identity.appID

/** APP_USER_MODEL_ID — documented for Open MAGO Kit API/type reference. */
export const APP_USER_MODEL_ID = identity.appUserModelID
