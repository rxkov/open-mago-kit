/**
 * @file packages/ai/src/providers/google-vertex-interactions.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { ProviderPackage } from "../provider-package.js"
import { GoogleInteractions } from "../protocols/google-interactions.js"
import { Auth } from "../route/auth.js"
import { Route } from "../route/client.js"
import { Endpoint } from "../route/endpoint.js"
import { ProviderConfigurationError, ProviderID, type ModelID, type RequestOptions } from "../schema/index.js"
import { GoogleVertexShared } from "./google-vertex-shared.js"

/** GoogleInteractionsOptionsInput — documented for Open MAGO Kit API/type reference. */
export type GoogleInteractionsOptionsInput = GoogleInteractions.OptionsInput

/** id — documented for Open MAGO Kit API/type reference. */
export const id = ProviderID.make("google-vertex")

/** Config — documented for Open MAGO Kit API/type reference. */
export type Config = RequestOptions &
  GoogleVertexShared.ApiKeyOptions & {
    readonly baseURL?: string
    readonly location?: string
    readonly project?: string
    readonly providerOptions?: GoogleInteractions.ProviderOptionsInput
  }

/** Settings — documented for Open MAGO Kit API/type reference. */
export type Settings = ProviderPackage.Settings &
  GoogleInteractions.ProviderOptionsInput &
  (
    | { readonly accessToken?: string; readonly apiKey?: never }
    | { readonly accessToken?: never; readonly apiKey?: string }
  ) & {
    readonly baseURL?: string
    readonly location?: string
    readonly project?: string
  }

const route = Route.make({
  id: "google-vertex-interactions",
  provider: id,
  providerMetadataKey: "vertex",
  protocol: GoogleInteractions.protocol,
  endpoint: Endpoint.path("/interactions", { query: { alt: "sse" } }),
  auth: Auth.none,
  headers: ({ request }): Record<string, string> => {
    const serviceTier = request.providerOptions?.serviceTier
    return typeof serviceTier === "string" ? { "x-vertex-ai-llm-shared-request-type": serviceTier } : {}
  },
  transport: GoogleInteractions.transport,
})

/** routes — documented for Open MAGO Kit API/type reference. */
export const routes = [route]

const configuredRoute = (input: Config) => {
  const {
    accessToken: _accessToken,
    apiKey: _apiKey,
    auth: _auth,
    baseURL,
    location: inputLocation,
    project: inputProject,
    ...rest
  } = input
  const apiKey = GoogleVertexShared.apiKey(input)
  const location = GoogleVertexShared.location(inputLocation)
  const project = GoogleVertexShared.project(inputProject)
  return route.with({
    ...rest,
    endpoint: {
      baseURL:
        baseURL ??
        `https://${GoogleVertexShared.host(location)}/v1beta1/${apiKey === undefined ? `projects/${GoogleVertexShared.requireProject(project)}/` : ""}locations/${location}`,
    },
    auth: apiKey === undefined ? GoogleVertexShared.oauth(input, project) : Auth.header("x-goog-api-key", apiKey),
  })
}

/** configure — documented for Open MAGO Kit API/type reference. */
export const configure = (input: Config = {}) => {
  const route = configuredRoute(input)
  return {
    id,
    model: (modelID: string | ModelID) => route.model<GoogleInteractions.ProviderOptionsInput>({ id: modelID }),
    configure,
  }
}

/** provider — documented for Open MAGO Kit API/type reference. */
export const provider = {
  id,
  configure,
}

/** model — documented for Open MAGO Kit API/type reference. */
export const model: ProviderPackage.Model<Settings, GoogleInteractions.ProviderOptionsInput> = (
  modelID,
  { accessToken, apiKey, baseURL, body, headers, location, project, ...providerOptions }: Settings = {},
) => {
  if (apiKey !== undefined && accessToken !== undefined)
    throw new ProviderConfigurationError({
      provider: id,
      message: "Google Vertex apiKey cannot be combined with accessToken or auth",
    })
  return configure({
    ...(apiKey === undefined ? { accessToken } : { apiKey }),
    baseURL,
    headers,
    http: body === undefined ? undefined : { body },
    location,
    project,
    providerOptions,
  }).model(modelID)
}
