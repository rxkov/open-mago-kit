/**
 * @file packages/ai/src/providers/minimax/chat.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../../provider-package.js"
import { MiniMax } from "../minimax.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = MiniMax.Settings<MiniMax.ChatOptionsInput>

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, MiniMax.ChatOptionsInput> = (modelID, settings) =>
  MiniMax.configure(toConfig(settings)).chat(modelID)
