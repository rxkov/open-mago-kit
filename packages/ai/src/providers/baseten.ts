/**
 * @file packages/ai/src/providers/baseten.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect } from "effect"
import type { ProviderPackage } from "../provider-package.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { SystemOne } from "../protocols/system-one.js"
import type { ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { DecisionRoute } from "../route/decision.js"
import { Endpoint } from "../route/endpoint.js"
import { mergeTransport, ProviderID, type ModelID, type ProviderOptions, type RequestOptions } from "../schema/index.js"
import type { OpenAIProviderOptionsInput } from "./openai-options.js"
import { bearerRouteDefaults, toConfig } from "./settings.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("baseten")
const baseURL = "https://inference.baseten.co/v1"

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly providerOptions?: OpenAIProviderOptionsInput
  }
/** BasetenDecisionOptions — documented for Open MAGO Kit API/type reference. */
export interface BasetenDecisionOptions {
  readonly [key: string]: unknown
  readonly max_len?: number
}

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  OpenAIProviderOptionsInput & {
    readonly apiKey?: string | false
    readonly baseURL?: string
  }

/** route — documented for Open MAGO Kit API/type reference. */
export const route = Route.make({
  id: "baseten-chat",
  provider: id,
  providerMetadataKey: "baseten",
  protocol: OpenAIChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL }),
  framing: OpenAIChat.framing,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [route]

// Baseten reads media only as parts in a user message inside `state.messages`, not in any of the System One
// placements models.dev describes, so its decision protocol fixes that placement.
const decisionProtocol = DecisionRoute.protocol({
  ...SystemOne.protocol,
  id: "baseten-system-one",
  body: {
    from: (request) =>
      SystemOne.encodeBody(request, "state.messages").pipe(
        Effect.map((body) => ({ ...body, model: request.model.id })),
      ),
  },
})

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const options = bearerRouteDefaults(input, "BASETEN_API_KEY", baseURL)
  const configured = route.with(options)
  const decisionRoute = DecisionRoute.make({
    id: decisionProtocol.id,
    provider: id,
    providerMetadataKey: "baseten",
    protocol: decisionProtocol,
    endpoint: Endpoint.path("/systemone", { baseURL: options.endpoint.baseURL }),
    auth: options.auth,
    ...mergeTransport(input),
  })
  const decision = (modelID: string | ModelID, providerOptions?: ProviderOptions) =>
    decisionRoute.model<BasetenDecisionOptions>({ id: modelID, providerOptions })
  return {
    id,
    model: (modelID: string | ModelID) => configured.model<OpenAIProviderOptionsInput>({ id: modelID }),
    decision,
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** decision — documented for Open MAGO Kit API/type reference. */
export const decision = provider.decision

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, OpenAIProviderOptionsInput> = (modelID, settings) =>
  configure(toConfig(settings)).model(modelID)
/** decisionModel — documented for Open MAGO Kit API/type reference. */
export const decisionModel = (modelID: string, settings?: Settings) => {
  const input = toConfig(settings)
  return configure(input).decision(modelID, input.providerOptions)
}

export * as Baseten from "./baseten.js"
