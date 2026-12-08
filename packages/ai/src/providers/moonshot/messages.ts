/**
 * @file packages/ai/src/providers/moonshot/messages.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../../provider-package.js"
import { Moonshot } from "../moonshot.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = Moonshot.Settings<Moonshot.MessagesOptionsInput>

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, Moonshot.MessagesOptionsInput> = (modelID, settings) =>
  Moonshot.configure(toConfig(settings)).messages(modelID)
