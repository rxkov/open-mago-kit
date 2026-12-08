/**
 * @file packages/ai/src/providers/venice.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { VeniceChat } from "../protocols/venice-chat.js"
import { OpenAIChat } from "../protocols/openai-chat.js"
import { OpenResponses } from "../protocols/open-responses.js"
import { AuthOptions, type ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import type { OpenResponsesProviderOptionsInput } from "./open-responses-options.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("venice")
/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = VeniceChat.OptionsInput
/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly baseURL?: string
    readonly queryParams?: Readonly<Record<string, string>>
    readonly providerOptions?: ChatOptionsInput | OpenResponsesProviderOptionsInput
  }
/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings<Options = ChatOptionsInput> = ProviderPackage.Settings &
  Options & {
    readonly apiKey?: string | false
    readonly baseURL?: string
    readonly queryParams?: Readonly<Record<string, string>>
  }

const baseURL = "https://api.venice.ai/api/v1"

const route = Route.make({
  id: "venice-chat",
  provider: id,
  providerMetadataKey: "venice",
  protocol: VeniceChat.protocol,
  endpoint: Endpoint.path("/chat/completions", { baseURL }),
  framing: OpenAIChat.framing,
})
const responsesRoute = Route.make({
  id: "venice-responses",
  provider: id,
  providerMetadataKey: "venice",
  protocol: OpenResponses.protocol,
  endpoint: Endpoint.path("/responses", { baseURL }),
  transport: OpenResponses.httpTransport,
  options: { providerOptions: { store: false, include: ["reasoning.encrypted_content"] } },
})
/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [route, responsesRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const { apiKey: _apiKey, auth: _auth, baseURL: endpoint, queryParams, ...rest } = input
  const options = {
    ...rest,
    endpoint: { baseURL: endpoint ?? baseURL, query: queryParams },
    auth: AuthOptions.bearer(input, "VENICE_API_KEY"),
  }
  const chat = (modelID: string | ModelID) =>
    route.with(options).model<ChatOptionsInput>({
      id: modelID,
      compatibility: VeniceChat.compatibility,
      capabilities: VeniceChat.capabilities,
    })
  const responses = (modelID: string | ModelID) =>
    responsesRoute.with(options).model<OpenResponsesProviderOptionsInput>({ id: modelID })
  return { id, model: chat, chat, responses, configure }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = configure()
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = provider.chat
/** responses — documented for Open MAGO Kit API/type reference. */
export const responses = provider.responses
/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ChatOptionsInput> = (modelID, settings) =>
  configure(config(settings)).model(modelID)
/** responsesModel — documented for Open MAGO Kit API/type reference. */
export const responsesModel: ProviderPackage.Model<
  Settings<OpenResponsesProviderOptionsInput>,
  OpenResponsesProviderOptionsInput
> = (modelID, settings) => configure(config(settings)).responses(modelID)

function config({
  apiKey,
  baseURL,
  queryParams,
  body,
  headers,
  ...providerOptions
}: Settings<Config["providerOptions"]> = {}) {
  return {
    apiKey,
    baseURL,
    queryParams,
    headers,
    http: body === undefined ? undefined : { body },
    providerOptions,
  }
}

export * as Venice from "./venice.js"
