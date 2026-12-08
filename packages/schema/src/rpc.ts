/**
 * @file packages/schema/src/rpc.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Rpc from "./rpc.js"

import type { StandardSchemaV1 } from "@standard-schema/spec"
import type { JsonSchema, Schema } from "effect"
import type { Event } from "./event.js"
import type { Location } from "./location.js"
import type { Tool } from "./tool.js"

/** ErrorMap — documented for Open MAGO Kit API/type reference. */
export type ErrorMap = Readonly<Record<string, Tool.ValueSchema>> & {
  readonly [Name in `rpc.${string}`]?: never
}

/** Method — documented for Open MAGO Kit API/type reference. */
export interface Method {
  readonly input: Tool.ValueSchema
  readonly output: Tool.ValueSchema
  readonly errors?: ErrorMap
}

/** PortableValueSchema — documented for Open MAGO Kit API/type reference. */
export type PortableValueSchema = StandardSchemaV1<unknown, unknown> | JsonSchema.JsonSchema

/** PortableMethod — documented for Open MAGO Kit API/type reference. */
export interface PortableMethod extends Method {
  readonly input: PortableValueSchema
  readonly output: PortableValueSchema
  readonly errors?: Readonly<Record<string, PortableValueSchema>> & {
    readonly [Name in `rpc.${string}`]?: never
  }
}

type EventDataObject = Readonly<Record<string, unknown>>
type EventValueSchema =
  | Schema.Codec<EventDataObject, EventDataObject>
  | StandardSchemaV1<unknown, EventDataObject>
  | (JsonSchema.JsonSchema & { readonly type: "object" })
type PortableEventValueSchema =
  | StandardSchemaV1<unknown, EventDataObject>
  | (JsonSchema.JsonSchema & { readonly type: "object" })

/** EventDefinition — documented for Open MAGO Kit API/type reference. */
export interface EventDefinition {
  readonly schema: EventValueSchema
}
/** PortableEventDefinition — documented for Open MAGO Kit API/type reference. */
export type PortableEventDefinition = EventDefinition & { readonly schema: PortableEventValueSchema }

/** Definition — documented for Open MAGO Kit API/type reference. */
export interface Definition {
  readonly id: string
  readonly methods: Readonly<Record<string, Method>> & { readonly events?: never }
  readonly events: Readonly<Record<string, EventDefinition>>
}

/** PortableDefinition — documented for Open MAGO Kit API/type reference. */
export interface PortableDefinition extends Definition {
  readonly methods: Readonly<Record<string, PortableMethod>> & { readonly events?: never }
  readonly events: Readonly<Record<string, PortableEventDefinition>>
}

/** define — documented for Open MAGO Kit API/type reference. */
export function define<const D extends Definition>(definition: D) {
  const reserved = Object.values(definition.methods)
    .flatMap((method) => Object.keys(method.errors ?? {}))
    .find((name) => name.startsWith("rpc."))
  if (reserved) throw new Error(`RPC error names starting with "rpc." are reserved: ${reserved}`)
  return definition
}

/** Input — documented for Open MAGO Kit API/type reference. */
export type Input<S extends Tool.ValueSchema> = S extends Schema.Top
  ? S["Encoded"]
  : S extends StandardSchemaV1
    ? StandardSchemaV1.InferInput<S>
    : unknown

/** Output — documented for Open MAGO Kit API/type reference. */
export type Output<S extends Tool.ValueSchema> = S extends Schema.Top
  ? S["Type"]
  : S extends StandardSchemaV1
    ? StandardSchemaV1.InferOutput<S>
    : unknown

// Effect codecs encode handler results; Standard Schema parses them forward.
/** HandlerOutput — documented for Open MAGO Kit API/type reference. */
export type HandlerOutput<S extends Tool.ValueSchema> = S extends Schema.Top ? Output<S> : Input<S>

type MethodErrors<M extends Method> = M extends {
  readonly errors: infer Errors extends ErrorMap
}
  ? Errors
  : never
type ErrorSchema<M extends Method, Name extends ErrorName<M>> = MethodErrors<M>[Name]
type ErrorData<Data> = unknown extends Data
  ? { readonly data: Data }
  : undefined extends Data
    ? { readonly data?: Data }
    : { readonly data: Data }
type ErrorDataArguments<Data> = unknown extends Data
  ? [data: Data]
  : undefined extends Data
    ? [data?: Data]
    : [data: Data]
type Simplify<A> = { readonly [K in keyof A]: A[K] }
declare const HandlerErrorTypeId: unique symbol

/** Failure — documented for Open MAGO Kit API/type reference. */
export interface Failure<Type extends string = string, Data = unknown> {
  readonly type: Type
  readonly message: string
  readonly data?: Data
}

/** SystemError — documented for Open MAGO Kit API/type reference. */
export type SystemError = Failure<
  | "rpc.unavailable"
  | "rpc.method_not_found"
  | "rpc.invalid_input"
  | "rpc.invalid_output"
  | "rpc.internal",
  never
>

/** ErrorName — documented for Open MAGO Kit API/type reference. */
export type ErrorName<M extends Method> = M extends {
  readonly errors: infer Errors extends ErrorMap
}
  ? Exclude<keyof Errors & string, `rpc.${string}`>
  : never
/** HandlerErrorFor — documented for Open MAGO Kit API/type reference. */
export type HandlerErrorFor<M extends Method, Name extends ErrorName<M>> = Simplify<
  {
    readonly type: Name
    readonly message: string
    readonly [HandlerErrorTypeId]: true
  } & ErrorData<HandlerOutput<ErrorSchema<M, Name>>>
>
/** HandlerError — documented for Open MAGO Kit API/type reference. */
export type HandlerError<M extends Method> = {
  readonly [Name in ErrorName<M>]: HandlerErrorFor<M, Name>
}[ErrorName<M>]
/** MethodErrorFor — documented for Open MAGO Kit API/type reference. */
export type MethodErrorFor<M extends Method, Name extends ErrorName<M>> = Simplify<
  {
    readonly type: Name
    readonly message: string
  } & ErrorData<Output<ErrorSchema<M, Name>>>
>
/** MethodError — documented for Open MAGO Kit API/type reference. */
export type MethodError<M extends Method> = {
  readonly [Name in ErrorName<M>]: MethodErrorFor<M, Name>
}[ErrorName<M>]
/** ErrorArguments — documented for Open MAGO Kit API/type reference. */
export type ErrorArguments<M extends Method, Name extends ErrorName<M>> = [
  type: Name,
  message: string,
  ...data: ErrorDataArguments<HandlerOutput<ErrorSchema<M, Name>>>,
]
/** ErrorFactory — documented for Open MAGO Kit API/type reference. */
export type ErrorFactory<M extends Method> = <Name extends ErrorName<M>>(
  ...args: ErrorArguments<M, Name>
) => HandlerErrorFor<M, Name>

/** EventInputData — documented for Open MAGO Kit API/type reference. */
export type EventInputData<S extends EventValueSchema> = S extends JsonSchema.JsonSchema
  ? EventDataObject
  : HandlerOutput<S>
/** EventData — documented for Open MAGO Kit API/type reference. */
export type EventData<S extends EventValueSchema> = S extends JsonSchema.JsonSchema
  ? EventDataObject
  : Output<S>

// Keep the event name correlated with its payload even when callers use unions.
/** EventInput — documented for Open MAGO Kit API/type reference. */
export type EventInput<D extends Definition> = {
  [Name in keyof D["events"] & string]: [name: Name, data: EventInputData<D["events"][Name]["schema"]>]
}[keyof D["events"] & string]

type EventPayloadFor<
  D extends Definition,
  Name extends keyof D["events"] & string,
> = Omit<Event.Payload<Event.EphemeralDefinition>, "type" | "data" | "durable" | "location"> & {
  readonly type: `rpc.${D["id"]}.${Name}`
  readonly data: EventData<D["events"][Name]["schema"]>
  readonly location: Location.Ref
}

/** EventPayload — documented for Open MAGO Kit API/type reference. */
export type EventPayload<D extends Definition, Name extends keyof D["events"] & string = keyof D["events"] & string> = {
  readonly [K in Name]: EventPayloadFor<D, K>
}[Name]
