/**
 * @file packages/http-recorder/src/cassette/model.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import type { JsonValue } from "../api.js"
import { HttpInteractionSchema } from "../http/model.js"
import { WebSocketInteractionSchema } from "../websocket/model.js"

/** export — documented for Open MAGO Kit API/type reference. */
export type { CassetteMetadata, JsonValue } from "../api.js"

const JsonValueSchema = Schema.suspend(
  (): Schema.Codec<JsonValue> =>
    Schema.Union([
      Schema.Null,
      Schema.Boolean,
      Schema.Number,
      Schema.String,
      Schema.Array(JsonValueSchema),
      Schema.Record(Schema.String, JsonValueSchema),
    ]),
)

/** CassetteMetadataSchema — documented for Open MAGO Kit API/type reference. */
export const CassetteMetadataSchema = Schema.Record(Schema.String, JsonValueSchema)

/** InteractionSchema — documented for Open MAGO Kit API/type reference. */
export const InteractionSchema = Schema.Union([HttpInteractionSchema, WebSocketInteractionSchema]).pipe(
  Schema.toTaggedUnion("transport"),
)
/** Interaction — documented for Open MAGO Kit API/type reference. */
export type Interaction = Schema.Schema.Type<typeof InteractionSchema>

/** isHttpInteraction — documented for Open MAGO Kit API/type reference. */
export const isHttpInteraction = InteractionSchema.guards.http
/** isWebSocketInteraction — documented for Open MAGO Kit API/type reference. */
export const isWebSocketInteraction = InteractionSchema.guards.websocket
/** httpInteractions — documented for Open MAGO Kit API/type reference. */
export const httpInteractions = (interactions: ReadonlyArray<Interaction>) => interactions.filter(isHttpInteraction)
/** webSocketInteractions — documented for Open MAGO Kit API/type reference. */
export const webSocketInteractions = (interactions: ReadonlyArray<Interaction>) =>
  interactions.filter(isWebSocketInteraction)

/** CassetteSchema — documented for Open MAGO Kit API/type reference. */
export const CassetteSchema = Schema.Struct({
  version: Schema.Literal(1),
  metadata: Schema.optional(CassetteMetadataSchema),
  interactions: Schema.Array(InteractionSchema),
})
/** Cassette — documented for Open MAGO Kit API/type reference. */
export type Cassette = Schema.Schema.Type<typeof CassetteSchema>

/** decodeCassette — documented for Open MAGO Kit API/type reference. */
export const decodeCassette = Schema.decodeUnknownSync(CassetteSchema)
/** encodeCassette — documented for Open MAGO Kit API/type reference. */
export const encodeCassette = Schema.encodeSync(CassetteSchema)

export * as CassetteModel from "./model.js"
