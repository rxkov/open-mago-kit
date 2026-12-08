/**
 * @file packages/ai/src/providers/alibaba.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Struct } from "effect"
import type { ProviderPackage } from "../provider-package.js"
import { AlibabaChat } from "../protocols/alibaba-chat.js"
import { AlibabaImages } from "../protocols/alibaba-images.js"
import { OpenAIEmbeddings } from "../protocols/openai-embeddings.js"
import { AlibabaMessages } from "../protocols/alibaba-messages.js"
import { AlibabaResponses } from "../protocols/alibaba-responses.js"
import { AuthOptions, type AtLeastOne, type ProviderAuthOption } from "../route/auth-options.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { Framing } from "../route/framing.js"
import { MediaRoute } from "../route/media.js"
import {
  mergeTransport,
  ProviderConfigurationError,
  ProviderID,
  ToolDefinition,
  type ModelID,
  type ProviderOptions,
  type RequestOptions,
} from "../schema/index.js"

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("alibaba")

/** Region — documented for Open MAGO Kit API/type reference. */
export type Region =
  | "ap-southeast-1"
  | "cn-beijing"
  | "cn-hongkong"
  | "us-east-1"
  | "eu-central-1"
  | "ap-northeast-1"
  | (string & {})
/** ChatOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ChatOptionsInput = AlibabaChat.OptionsInput
/** MessagesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type MessagesOptionsInput = AlibabaMessages.OptionsInput
/** ResponsesOptionsInput — documented for Open MAGO Kit API/type reference. */
export type ResponsesOptionsInput = AlibabaResponses.OptionsInput
/** export — documented for Open MAGO Kit API/type reference. */
export type { AlibabaImageOptions } from "../protocols/alibaba-images.js"

type Location = AtLeastOne<{
  readonly region: Region
  /** Overrides the selected API's complete base URL, including its version prefix. */
  readonly baseURL: string
}> & { readonly workspaceID?: string }

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = Location &
  Omit<RequestOptions, "providerOptions"> &
  ProviderAuthOption<"optional"> & {
    readonly providerOptions?: ChatOptionsInput | MessagesOptionsInput | ResponsesOptionsInput
  }
/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings<Options = ChatOptionsInput> = Location &
  ProviderPackage.Settings &
  Options & {
    readonly apiKey?: string | false
  }

const hosts = new Map<string, string>([
  ["ap-southeast-1", "dashscope-intl.aliyuncs.com"],
  ["cn-beijing", "dashscope.aliyuncs.com"],
  ["cn-hongkong", "cn-hongkong.dashscope.aliyuncs.com"],
  ["us-east-1", "dashscope-us.aliyuncs.com"],
])
const chatRoute = Route.make({
  id: "alibaba-chat",
  provider: id,
  providerMetadataKey: "alibaba",
  protocol: AlibabaChat.protocol,
  endpoint: Endpoint.path("/chat/completions"),
  framing: Framing.sse,
})
const messagesRoute = Route.make({
  id: "alibaba-messages",
  provider: id,
  providerMetadataKey: "alibaba",
  protocol: AlibabaMessages.protocol,
  endpoint: Endpoint.path("/messages"),
  framing: Framing.sse,
  headers: () => ({ "anthropic-version": "2023-06-01" }),
})
const responsesRoute = Route.make({
  id: "alibaba-responses",
  provider: id,
  providerMetadataKey: "alibaba",
  protocol: AlibabaResponses.protocol,
  endpoint: Endpoint.path("/responses"),
  framing: Framing.sse,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [chatRoute, messagesRoute, responsesRoute]

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config) => {
  const { apiKey: _key, auth: _auth, region, workspaceID, baseURL, ...rest } = input
  const host =
    region === undefined
      ? undefined
      : workspaceID === undefined
        ? hosts.get(region)
        : `${workspaceID}.${region}.maas.aliyuncs.com`
  if (baseURL === undefined) {
    if (region === undefined)
      throw new ProviderConfigurationError({ provider: id, message: "Alibaba requires region or baseURL" })
    if (host === undefined)
      throw new ProviderConfigurationError({
        provider: id,
        message: `Alibaba region ${region} requires workspaceID or baseURL`,
      })
  }
  const opts = { ...rest, auth: AuthOptions.bearer(input, ["DASHSCOPE_API_KEY", "ALIBABA_API_KEY"]) }
  const common = { ...opts, endpoint: { baseURL: baseURL ?? `https://${host}/compatible-mode/v1` } }
  const chat = (id: string | ModelID) =>
    chatRoute
      .with(common)
      .model<ChatOptionsInput>({ id, compatibility: AlibabaChat.compatibility, capabilities: AlibabaChat.capabilities })
  const messages = (id: string | ModelID) =>
    messagesRoute
      .with({
        ...opts,
        endpoint: { baseURL: baseURL ?? `https://${host}/apps/anthropic/v1` },
      })
      .model<MessagesOptionsInput>({ id, compatibility: { requireSignature: false } })
  const responses = (id: string | ModelID) => responsesRoute.with(common).model<ResponsesOptionsInput>({ id })
  const media = MediaRoute.deployment({ ...input, baseURL: baseURL ?? `https://${host}/api/v1` }, opts.auth)
  const image = (id: string | ModelID, providerOptions?: ProviderOptions) =>
    AlibabaImages.model({ ...media, id, providerOptions })
  const embeddingRoute = OpenAIEmbeddings.route.with({
    provider: id,
    endpoint: common.endpoint,
    auth: opts.auth,
    ...mergeTransport(input),
  })
  const embedding = (id: string | ModelID, providerOptions?: ProviderOptions) =>
    embeddingRoute.model({ id, providerOptions })
  return { id, model: chat, chat, messages, responses, image, embedding, configure }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = { id, configure }

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, ChatOptionsInput> = (id, input) => configure(config(input)).chat(id)
/** messagesModel — documented for Open MAGO Kit API/type reference. */
export const messagesModel: ProviderPackage.Model<Settings<MessagesOptionsInput>, MessagesOptionsInput> = (id, input) =>
  configure(config(input)).messages(id)
/** responsesModel — documented for Open MAGO Kit API/type reference. */
export const responsesModel: ProviderPackage.Model<Settings<ResponsesOptionsInput>, ResponsesOptionsInput> = (
  id,
  input,
) => configure(config(input)).responses(id)
/** chat — documented for Open MAGO Kit API/type reference. */
export const chat = model
/** messages — documented for Open MAGO Kit API/type reference. */
export const messages = messagesModel
/** responses — documented for Open MAGO Kit API/type reference. */
export const responses = responsesModel
/** imageModel — documented for Open MAGO Kit API/type reference. */
export const imageModel = (id: string, settings: Settings) => {
  const input = config(settings)
  return configure(input).image(id, input.providerOptions)
}
/** embeddingModel — documented for Open MAGO Kit API/type reference. */
export const embeddingModel = (id: string, settings: Settings) => {
  const input = config(settings)
  return configure(input).embedding(id, input.providerOptions)
}

function config(input: Settings<Config["providerOptions"]>) {
  const { body, ...rest } = input
  return {
    ...rest,
    http: body === undefined ? undefined : { body },
    providerOptions: Struct.omit(rest, ["apiKey", "baseURL", "headers", "region", "workspaceID"]),
  }
}

/** webSearch — documented for Open MAGO Kit API/type reference. */
export const webSearch = () => hostedTool("web_search", "Search the web with Alibaba's hosted search tool.")
/** webExtractor — documented for Open MAGO Kit API/type reference. */
export const webExtractor = () => hostedTool("web_extractor", "Extract web page content with Alibaba's hosted tool.")
/** codeInterpreter — documented for Open MAGO Kit API/type reference. */
export const codeInterpreter = () => hostedTool("code_interpreter", "Execute code with Alibaba's hosted interpreter.")

function hostedTool(type: "web_search" | "web_extractor" | "code_interpreter", description: string) {
  return ToolDefinition.make({
    name: type,
    description,
    inputSchema: { type: "object", properties: {} },
    native: { alibaba: { type } },
  })
}

export * as Alibaba from "./alibaba.js"
