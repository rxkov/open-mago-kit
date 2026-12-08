/**
 * @file packages/ai/src/providers/cohere/chat.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../../provider-package.js"
import { Cohere } from "../cohere.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = Cohere.Settings<Cohere.ChatOptionsInput>

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, Cohere.ChatOptionsInput> = (modelID, settings) =>
  Cohere.configure(toConfig(settings)).chat(modelID)
