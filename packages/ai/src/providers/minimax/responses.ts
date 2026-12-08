/**
 * @file packages/ai/src/providers/minimax/responses.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../../provider-package.js"
import { MiniMax } from "../minimax.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = MiniMax.Settings<MiniMax.ResponsesOptionsInput>

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, MiniMax.ResponsesOptionsInput> = (modelID, settings) =>
  MiniMax.configure(toConfig(settings)).responses(modelID)
