/**
 * @file packages/ai/src/providers/zai-coding-plan/messages.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../../provider-package.js"
import { ZAICodingPlan } from "../zai-coding-plan.js"
import { toConfig } from "../settings.js"

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ZAICodingPlan.Settings<ZAICodingPlan.MessagesOptionsInput>

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ZAICodingPlan.MessagesOptionsInput> = (modelID, settings) =>
  ZAICodingPlan.configure(toConfig(settings)).messages(modelID)
