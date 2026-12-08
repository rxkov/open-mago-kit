/**
 * @file packages/data/core/src/domain/model-normalization.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export const MODEL_AUTHOR_RULES = [
  { match: "beam", author: "reflection" },
  { match: "claude", author: "anthropic" },
  { match: "gemini", author: "google" },
  { match: "deepseek", author: "deepseek" },
  { match: "flint", author: "recursive" },
  { match: "glm", author: "zhipu" },
  { match: "gpt", author: "openai" },
  { match: "grok", author: "xai" },
  { match: "hy3", author: "tencent" },
  { match: "hy4", author: "tencent" },
  { match: "inkling", author: "thinkingmachines" },
  { match: "kimi", author: "moonshot" },
  { match: "longcat", author: "meituan" },
  { match: "mimo", author: "xiaomi" },
  { match: "minimax", author: "minimax" },
  { match: "muse", author: "meta" },
  { match: "nemotron", author: "nvidia" },
  { match: "qwen", author: "qwen" },
] as const
/** EXCLUDED_MODELS — documented for Open MAGO Kit API/type reference. */
export const EXCLUDED_MODELS = new Set(["alpha-gpt-next"])
/** STEALTH_MODELS — documented for Open MAGO Kit API/type reference. */
export const STEALTH_MODELS = new Set(["exo", "frantic-ferret", "hungerg", "iceman", "iceman-contributor", "omen-alpha", "pulse-alpha", "seaglass-alpha", "tidepool-alpha", "union-alpha"])
/** FREE_MODELS — documented for Open MAGO Kit API/type reference. */
export const FREE_MODELS = new Set(["gpt-5-nano", "grok-code", "big-pickle"])
/** MODEL_NAME_MAX_LENGTH — documented for Open MAGO Kit API/type reference. */
export const MODEL_NAME_MAX_LENGTH = 256
/** MODEL_NAME_ALIASES — documented for Open MAGO Kit API/type reference. */
export const MODEL_NAME_ALIASES: Record<string, string> = {
  beam: "beam-1.0-501b-a23b",
  "cat-jam": "beam-1.0-501b-a23b",
  "crouton-alpha": "muse-ember-1.0",
  "deepseek-flash": "deepseek-v4.1-flash",
  "deepseek-v4-1-flash-opencode-bo44an": "deepseek-v4.1-flash",
  "deepseek-v4-flash-0731": "deepseek-v4-flash",
  "deepseek-v4-flash-dsv4-flash-final-rnaovd": "deepseek-v4-flash",
  "ll-alpha": "flint-40b",
  "opencode-go/hungerg": "hungerg",
  "opencode/hungerg": "hungerg",
  "opencode-go/union-alpha": "union-alpha",
  "opencode/union-alpha": "union-alpha",
  "ox-alpha": "glm-5.3-flash",
  "x-preview-f": "glm-5.3-flash",
  "space-bunny": "minimax-m3.1-flash",
  "xiaomi/mimo-v2.5": "mimo-v2.5",
}
/** RETIRED_STAT_MODELS — documented for Open MAGO Kit API/type reference. */
export const RETIRED_STAT_MODELS = ["big-pickle", ...Object.keys(MODEL_NAME_ALIASES)]
/** RETIRED_STAT_PROVIDERS — documented for Open MAGO Kit API/type reference. */
export const RETIRED_STAT_PROVIDERS = ["opencode"]

/** normalizeInferenceModel — documented for Open MAGO Kit API/type reference. */
export function normalizeInferenceModel(value: string | undefined) {
  return (value || "unknown").toLowerCase().replace(/(-free|:free|:global)+$/, "") || "unknown"
}

/** modelAuthor — documented for Open MAGO Kit API/type reference. */
export function modelAuthor(value: string | undefined) {
  const model = normalizeInferenceModel(value).toLowerCase()
  if (EXCLUDED_MODELS.has(model)) return undefined

  return MODEL_AUTHOR_RULES.find((item) => model.includes(item.match))?.author ?? "unknown"
}

/** statModel — documented for Open MAGO Kit API/type reference. */
export function statModel(model: string | undefined, providerModel: string | undefined) {
  const normalized = normalizeInferenceModel(model)
  const resolved = normalized === "big-pickle" ? normalizeInferenceModel(providerModel?.split("/").at(-1)) : normalized
  const value = MODEL_NAME_ALIASES[resolved.toLowerCase()] ?? resolved
  return value.length > MODEL_NAME_MAX_LENGTH ? "unknown" : value
}

/** statProvider — documented for Open MAGO Kit API/type reference. */
export function statProvider(
  model: string | undefined,
  providerModel: string | undefined,
  provider: string | undefined,
) {
  const normalized = statModel(model, providerModel)
  if (STEALTH_MODELS.has(normalized)) return "unknown"

  const modelAuthorValue = modelAuthor(normalized)
  if (!modelAuthorValue) return undefined

  const providerModelAuthor = modelAuthor(providerModel)
  if (providerModelAuthor && providerModelAuthor !== "unknown") return providerModelAuthor
  if (modelAuthorValue !== "unknown") return modelAuthorValue
  if (provider && !RETIRED_STAT_PROVIDERS.includes(provider.toLowerCase())) return provider
  return modelAuthorValue
}
