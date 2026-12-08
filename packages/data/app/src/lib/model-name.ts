/**
 * @file packages/data/app/src/lib/model-name.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { statModel } from "@opencode/data-core/domain/model-normalization"

const glmFlashModel = "glm-5.3-flash"

// The stealth name a model was served under before its release, shown on its page as "Formerly …".
const formerNames: Record<string, string> = {
  [glmFlashModel]: "ox-alpha",
  "muse-ember-1.0": "crouton-alpha",
}

// The public name of a model that has stats but no catalog entry, such as a stealth model.
/** publicModelName — documented for Open MAGO Kit API/type reference. */
export function publicModelName(model: string) {
  if (model === "unknown") return undefined
  if (model === glmFlashModel) return "GLM-5.3-Flash"
  return model
}

/** formerModelName — documented for Open MAGO Kit API/type reference. */
export function formerModelName(model: string) {
  return formerNames[statModel(model, undefined)]
}
