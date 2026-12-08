/**
 * @file packages/ai/src/providers/google/interactions.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { configure } from "../google.js"
import type { ProviderPackage } from "../../provider-package.js"
import type { GoogleInteractions } from "../../protocols/google-interactions.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  GoogleInteractions.ProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, GoogleInteractions.ProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).interactions(modelID)
