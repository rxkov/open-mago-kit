/**
 * @file packages/ai/src/protocols/utils/open-responses-options.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { ReasoningEffort, ReasoningEfforts, type LLMRequest } from "../../schema/index.js"
import { lenient, ProviderShared } from "../shared.js"

/** export — documented for Open MAGO Kit API/type reference. */
export { ReasoningEffort, ReasoningEfforts }

/** TextVerbosities — documented for Open MAGO Kit API/type reference. */
export const TextVerbosities = ["low", "medium", "high"] as const
/** TextVerbosity — documented for Open MAGO Kit API/type reference. */
export type TextVerbosity = (typeof TextVerbosities)[number] | (string & {})
/** TextVerbosity — documented for Open MAGO Kit API/type reference. */
export const TextVerbosity = ProviderShared.knownString<(typeof TextVerbosities)[number]>()

/** ResponseIncludables — documented for Open MAGO Kit API/type reference. */
export const ResponseIncludables = [
  "file_search_call.results",
  "web_search_call.results",
  "web_search_call.action.sources",
  "message.input_image.image_url",
  "computer_call_output.output.image_url",
  "code_interpreter_call.outputs",
  "reasoning.encrypted_content",
  "message.output_text.logprobs",
] as const
/** ResponseIncludable — documented for Open MAGO Kit API/type reference. */
export type ResponseIncludable = (typeof ResponseIncludables)[number] | (string & {})

/** ServiceTiers — documented for Open MAGO Kit API/type reference. */
export const ServiceTiers = ["auto", "default", "flex", "priority"] as const
/** ServiceTier — documented for Open MAGO Kit API/type reference. */
export type ServiceTier = (typeof ServiceTiers)[number] | (string & {})
/** ServiceTier — documented for Open MAGO Kit API/type reference. */
export const ServiceTier = ProviderShared.knownString<(typeof ServiceTiers)[number]>()

/** Truncations — documented for Open MAGO Kit API/type reference. */
export const Truncations = ["auto", "disabled"] as const
/** Truncation — documented for Open MAGO Kit API/type reference. */
export type Truncation = (typeof Truncations)[number]

/** TextVerbositySchema — documented for Open MAGO Kit API/type reference. */
export const TextVerbositySchema = TextVerbosity
/** ResponseIncludableSchema — documented for Open MAGO Kit API/type reference. */
export const ResponseIncludableSchema = ProviderShared.knownString<(typeof ResponseIncludables)[number]>()
/** ServiceTierSchema — documented for Open MAGO Kit API/type reference. */
export const ServiceTierSchema = ServiceTier
/** TruncationSchema — documented for Open MAGO Kit API/type reference. */
export const TruncationSchema = Schema.Literals(Truncations)

/** AllowedTools — documented for Open MAGO Kit API/type reference. */
export const AllowedTools = Schema.Struct({
  toolNames: Schema.Array(Schema.String),
  mode: Schema.optional(Schema.Literals(["auto", "none", "required"])),
})
/** AllowedTools — documented for Open MAGO Kit API/type reference. */
export type AllowedTools = typeof AllowedTools.Type

/** StreamOptions — documented for Open MAGO Kit API/type reference. */
export const StreamOptions = Schema.Struct({
  includeObfuscation: Schema.optional(Schema.Boolean),
})

// Malformed options are dropped one at a time so a bad `topLogprobs` cannot discard `store` or `reasoningEffort`.
/** Options — documented for Open MAGO Kit API/type reference. */
export const Options = Schema.Struct({
  store: lenient(Schema.Boolean),
  metadata: lenient(Schema.Record(Schema.String, Schema.String)),
  safetyIdentifier: lenient(Schema.String),
  streamOptions: lenient(StreamOptions),
  topLogprobs: lenient(Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 20 }))),
  reasoningEffort: lenient(ReasoningEffort),
  reasoningSummary: lenient(Schema.Literals(["auto", "concise", "detailed"])),
  include: lenient(Schema.Array(ResponseIncludableSchema)),
  textVerbosity: lenient(TextVerbositySchema),
  serviceTier: lenient(ServiceTierSchema),
  truncation: lenient(TruncationSchema),
  allowedTools: lenient(AllowedTools),
  maxToolCalls: lenient(Schema.Int),
  parallelToolCalls: lenient(Schema.Boolean),
})
/** Options — documented for Open MAGO Kit API/type reference. */
export type Options = typeof Options.Type

/** Resolved — documented for Open MAGO Kit API/type reference. */
export type Resolved = Omit<Options, "allowedTools"> & {
  readonly allowedTools?: AllowedTools & { readonly mode: NonNullable<AllowedTools["mode"]> }
}

const decodeOptions = Schema.decodeUnknownSync(Options)

/** resolve — documented for Open MAGO Kit API/type reference. */
export const resolve = (request: LLMRequest): Resolved => {
  const input = decodeOptions(request.providerOptions ?? {})
  return {
    ...input,
    include: input.include?.length ? input.include : undefined,
    allowedTools:
      input.allowedTools && input.allowedTools.toolNames.length > 0
        ? { ...input.allowedTools, mode: input.allowedTools.mode ?? "auto" }
        : undefined,
  }
}

export * as OpenResponsesOptions from "./open-responses-options.js"
