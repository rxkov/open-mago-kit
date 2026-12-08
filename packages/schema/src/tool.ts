/**
 * @file packages/schema/src/tool.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Tool from "./tool.js"

import { Effect, JsonSchema, Schema } from "effect"
import type { StandardSchemaV1 } from "@standard-schema/spec"
import type { Agent } from "./agent.js"
import type { Automation } from "./automation.js"
import type { Session } from "./session.js"
import type { SessionMessage } from "./session-message.js"

/** Metadata — documented for Open MAGO Kit API/type reference. */
export type Metadata = Readonly<Record<string, any>>

const field = Schema.optionalKey(Schema.String)

/**
 * Optional wire encoding of a tool's single required string field. Execution still receives the object.
 *
 * `field` names that required string field, so the tool can have other parameters. Models that take raw text then set
 * those on an optional first line, which the AI package describes and parses; the format constrains the rest.
 */
export const Freeform = Schema.Union([
  Schema.Struct({ type: Schema.Literal("text"), field }),
  Schema.Struct({ type: Schema.Literal("regex"), pattern: Schema.String, field }),
  Schema.Struct({ type: Schema.Literal("lark"), grammar: Schema.String, field }),
]).annotate({ identifier: "Tool.Freeform" })
/** Freeform — documented for Open MAGO Kit API/type reference. */
export type Freeform = typeof Freeform.Type

/** FreeformFormat — documented for Open MAGO Kit API/type reference. */
export const FreeformFormat = Schema.Literals(Freeform.members.map((member) => member.fields.type.literal)).annotate({
  identifier: "Tool.FreeformFormat",
})

/** CallID — documented for Open MAGO Kit API/type reference. */
export const CallID = Schema.String.pipe(Schema.brand("Tool.CallID"))
/** CallID — documented for Open MAGO Kit API/type reference. */
export type CallID = typeof CallID.Type

/** Context — documented for Open MAGO Kit API/type reference. */
export interface Context {
  readonly sessionID: Session.ID
  readonly agent: Agent.ID
  readonly messageID: SessionMessage.ID
  readonly id: CallID
  readonly progress: (update: Metadata) => Effect.Effect<void>
  /**
   * Completes when the user asks the call to stop. A tool that awaits it can stop its work and fail with what it
   * has; a tool that does not is interrupted.
   */
  readonly cancel?: Effect.Effect<void>
  /** True when the tool is invoked from inside Code Mode (`execute`). */
  readonly codemode?: boolean
  /**
   * Set when an automation's code makes the call. No model waits on it, and nobody hears about work it leaves
   * running, so a tool must finish its work within the call.
   */
  readonly automation?: { readonly id: Automation.ID }
}

/** Namespace — documented for Open MAGO Kit API/type reference. */
export interface Namespace {
  readonly name: string
  readonly description: string
}

/** Options — documented for Open MAGO Kit API/type reference. */
export interface Options<
  CMInput extends ValueSchema<any> = ValueSchema<any>,
  CMOutput extends ValueSchema<any> | undefined = ValueSchema<any> | undefined,
> {
  readonly namespace?: string
  readonly permission?: string
  readonly codemode?:
    | boolean
    | {
        readonly pinned?: boolean
        readonly description?: string
        readonly input?: CMInput
        readonly output?: CMOutput
      }
  /** @deprecated Use `codemode.pinned` instead. Removed in the next minor. */
  readonly pinned?: boolean
}

/** ValueSchema — documented for Open MAGO Kit API/type reference. */
export type ValueSchema<A = unknown> = Schema.Codec<A, any> | StandardSchemaV1<any, A> | JsonSchema.JsonSchema

type InputValue<S> = 0 extends 1 & S
  ? any
  : S extends Schema.Codec<infer A, any>
    ? A
    : S extends StandardSchemaV1<any, infer A>
      ? A
      : unknown
type OutputValue<S> = 0 extends 1 & S
  ? any
  : S extends undefined
    ? never
    : S extends Schema.Codec<infer A, any>
      ? A
      : S extends StandardSchemaV1<infer A, any>
        ? A
        : any

/** Error — documented for Open MAGO Kit API/type reference. */
export class Error extends Schema.TaggedError<Error>()("Tool.Error", {
  message: Schema.String,
  error: Schema.optional(Schema.Defect()),
  metadata: Schema.optional(Schema.Record(Schema.String, Schema.Unknown)),
}) {}

/** TextContent — documented for Open MAGO Kit API/type reference. */
export interface TextContent extends Schema.Schema.Type<typeof TextContent> {}
/** TextContent — documented for Open MAGO Kit API/type reference. */
export const TextContent = Schema.Struct({
  type: Schema.Literal("text"),
  text: Schema.String,
}).annotate({ identifier: "Tool.TextContent" })

/** FileContent — documented for Open MAGO Kit API/type reference. */
export interface FileContent extends Schema.Schema.Type<typeof FileContent> {}
/** FileContent — documented for Open MAGO Kit API/type reference. */
export const FileContent = Schema.Struct({
  type: Schema.Literal("file"),
  uri: Schema.String,
  mime: Schema.String,
  name: Schema.optional(Schema.String),
}).annotate({ identifier: "Tool.FileContent" })

/** Content — documented for Open MAGO Kit API/type reference. */
export const Content = Schema.Union([TextContent, FileContent])
  .pipe(Schema.toTaggedUnion("type"))
  .annotate({ identifier: "Tool.Content" })
/** Content — documented for Open MAGO Kit API/type reference. */
export type Content = Schema.Schema.Type<typeof Content>

/** Result — documented for Open MAGO Kit API/type reference. */
export interface Result<Output extends ValueSchema<any> | undefined = ValueSchema<any> | undefined> {
  readonly output?: OutputValue<Output>
  readonly content?: string | ReadonlyArray<Content>
  readonly metadata?: Metadata
}

/** Info — documented for Open MAGO Kit API/type reference. */
export type Info<
  Input extends ValueSchema<any> = ValueSchema<any>,
  Output extends ValueSchema<any> | undefined = ValueSchema<any> | undefined,
  CMInput extends ValueSchema<any> = Input,
  CMOutput extends ValueSchema<any> | undefined = Output,
> = {
  readonly name: string
  readonly input: Input
  readonly freeform?: Freeform
  readonly description: string
  readonly execute: (
    input: InputValue<Input> | InputValue<CMInput>,
    context: Context,
  ) => Effect.Effect<Result<Output | CMOutput>, Error>
  readonly output?: Output
  readonly options?: Options<CMInput, CMOutput>
}
