/**
 * @file packages/ai/src/route/auth.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Config, Effect, Option, Redacted } from "effect"
import { Headers } from "effect/http"
import { AuthenticationError, AIError, type HttpOptions } from "../schema/index.js"

/** MissingCredentialError — documented for Open MAGO Kit API/type reference. */
export class MissingCredentialError extends Error {
  readonly _tag = "MissingCredentialError"

  constructor(
    readonly source: string,
    message = `Missing auth credential: ${source}`,
  ) {
    super(message)
  }
}

/** CredentialError — documented for Open MAGO Kit API/type reference. */
export type CredentialError = MissingCredentialError | Config.ConfigError
/** AuthError — documented for Open MAGO Kit API/type reference. */
export type AuthError = CredentialError | AIError
type Secret = string | Redacted.Redacted | Config.Config<string | Redacted.Redacted>

/** AuthInput — documented for Open MAGO Kit API/type reference. */
export interface AuthInput {
  readonly request: { readonly http?: HttpOptions }
  readonly method: "POST" | "GET" | "PUT" | "DELETE"
  readonly url: string
  readonly body: string
  readonly headers: Headers.Headers
}

/** Credential — documented for Open MAGO Kit API/type reference. */
export interface Credential {
  readonly load: Effect.Effect<Redacted.Redacted, CredentialError>
  readonly orElse: (that: Credential) => Credential
  readonly bearer: () => Definition
  readonly header: (name: string) => Definition
  readonly pipe: <A>(f: (self: Credential) => A) => A
}

/** Definition — documented for Open MAGO Kit API/type reference. */
export interface Definition {
  readonly apply: (input: AuthInput) => Effect.Effect<Headers.Headers, AuthError>
  readonly andThen: (that: Definition) => Definition
  readonly orElse: (that: Definition) => Definition
  readonly pipe: <A>(f: (self: Definition) => A) => A
}

const credential = (load: Effect.Effect<Redacted.Redacted, CredentialError>): Credential => {
  const self: Credential = {
    load,
    orElse: (that) => credential(load.pipe(Effect.catch(() => that.load))),
    bearer: () => fromCredential(self, (secret) => ({ authorization: `Bearer ${secret}` })),
    header: (name) => fromCredential(self, (secret) => ({ [name]: secret })),
    pipe: (f) => f(self),
  }
  return self
}

const auth = (apply: Definition["apply"]): Definition => {
  const self: Definition = {
    apply,
    andThen: (that) =>
      auth((input) => apply(input).pipe(Effect.flatMap((headers) => that.apply({ ...input, headers })))),
    orElse: (that) => auth((input) => apply(input).pipe(Effect.catch(() => that.apply(input)))),
    pipe: (f) => f(self),
  }
  return self
}

const fromCredential = (source: Credential, render: (secret: string) => Headers.Input) =>
  auth((input) =>
    source.load.pipe(Effect.map((secret) => Headers.setAll(input.headers, render(Redacted.value(secret))))),
  )

const secretEffect = (secret: string | Redacted.Redacted, source: string) => {
  const redacted = typeof secret === "string" ? Redacted.make(secret) : secret
  if (Redacted.value(redacted) === "") return Effect.fail(new MissingCredentialError(source))
  return Effect.succeed(redacted)
}

const credentialFromSecret = (secret: Secret, source: string) => {
  if (typeof secret === "string" || Redacted.isRedacted(secret)) return credential(secretEffect(secret, source))
  return credential(
    Effect.gen(function* () {
      return yield* secretEffect(yield* secret, source)
    }),
  )
}

/** value — documented for Open MAGO Kit API/type reference. */
export const value = (secret: string, source = "value") => credentialFromSecret(secret, source)

/** optional — documented for Open MAGO Kit API/type reference. */
export const optional = (secret: Secret | undefined, source = "optional value") =>
  secret === undefined
    ? credential(Effect.fail(new MissingCredentialError(source)))
    : credentialFromSecret(secret, source)

/** config — documented for Open MAGO Kit API/type reference. */
export const config = (name: string) =>
  credential(
    Effect.gen(function* () {
      const secret = yield* Config.option(Config.Redacted(name))
      if (Option.isSome(secret) && Redacted.value(secret.value) !== "") return secret.value
      return yield* Effect.fail(new MissingCredentialError(name, `${name} is not set`))
    }),
  )

/** effect — documented for Open MAGO Kit API/type reference. */
export const effect = (load: Effect.Effect<Redacted.Redacted, CredentialError>) => credential(load)

/** none — documented for Open MAGO Kit API/type reference. */
export const none = auth((input) => Effect.succeed(input.headers))

/** headers — documented for Open MAGO Kit API/type reference. */
export const headers = (input: Headers.Input) =>
  auth((inputAuth) => Effect.succeed(Headers.setAll(inputAuth.headers, input)))

/** remove — documented for Open MAGO Kit API/type reference. */
export const remove = (name: string) => auth((input) => Effect.succeed(Headers.remove(input.headers, name)))

/** custom — documented for Open MAGO Kit API/type reference. */
export const custom = (apply: (input: AuthInput) => Effect.Effect<Headers.Headers, AIError>) => auth(apply)

/** passthrough — documented for Open MAGO Kit API/type reference. */
export const passthrough = none

const credentialInput = (source: Secret | Credential) =>
  typeof source === "string" || Redacted.isRedacted(source) || Config.isConfig(source)
    ? credentialFromSecret(source, "value")
    : source

/** bearer — documented for Open MAGO Kit API/type reference. */
export function bearer(source: Secret | Credential): Definition
/** bearer — documented for Open MAGO Kit API/type reference. */
export function bearer(source: Secret | Credential) {
  return credentialInput(source).bearer()
}

/** header — documented for Open MAGO Kit API/type reference. */
export function header(name: string): (source: Secret | Credential) => Definition
/** header — documented for Open MAGO Kit API/type reference. */
export function header(name: string, source: Secret | Credential): Definition
/** header — documented for Open MAGO Kit API/type reference. */
export function header(name: string, source?: Secret | Credential) {
  if (source === undefined) {
    return (next: Secret | Credential) => credentialInput(next).header(name)
  }
  return credentialInput(source).header(name)
}

/** bearerHeader — documented for Open MAGO Kit API/type reference. */
export function bearerHeader(name: string): (source: Secret | Credential) => Definition
/** bearerHeader — documented for Open MAGO Kit API/type reference. */
export function bearerHeader(name: string, source: Secret | Credential): Definition
/** bearerHeader — documented for Open MAGO Kit API/type reference. */
export function bearerHeader(name: string, source?: Secret | Credential) {
  const render = (input: Secret | Credential) =>
    fromCredential(credentialInput(input), (secret) => ({ [name]: `Bearer ${secret}` }))
  if (source === undefined) return render
  return render(source)
}

/** `Authorization: <scheme> <secret>` for providers whose scheme is not `Bearer`, such as Deepgram's `Token`. */
export function scheme(name: string): (source: Secret | Credential) => Definition
/** scheme — documented for Open MAGO Kit API/type reference. */
export function scheme(name: string, source: Secret | Credential): Definition
/** scheme — documented for Open MAGO Kit API/type reference. */
export function scheme(name: string, source?: Secret | Credential) {
  const render = (input: Secret | Credential) =>
    fromCredential(credentialInput(input), (secret) => ({ authorization: `${name} ${secret}` }))
  if (source === undefined) return render
  return render(source)
}

const toAIError = (error: AuthError): AIError => {
  if (error instanceof AIError) return error
  const message =
    error instanceof MissingCredentialError ? error.message : `Failed to resolve auth config: ${error.message}`
  return new AIError({ reason: new AuthenticationError({ message, cause: error }) })
}

/** toEffect — documented for Open MAGO Kit API/type reference. */
export const toEffect =
  (input: Definition) =>
  (authInput: AuthInput): Effect.Effect<Headers.Headers, AIError> =>
    input.apply(authInput).pipe(Effect.mapError(toAIError))

export * as Auth from "./auth.js"
