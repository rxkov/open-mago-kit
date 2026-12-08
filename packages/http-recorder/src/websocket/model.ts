/**
 * @file packages/http-recorder/src/websocket/model.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** WebSocketEventSchema — documented for Open MAGO Kit API/type reference. */
export const WebSocketEventSchema = Schema.Union([
  Schema.Struct({
    direction: Schema.Literals(["client", "server"]),
    kind: Schema.tag("text"),
    body: Schema.String,
  }),
  Schema.Struct({
    direction: Schema.Literals(["client", "server"]),
    kind: Schema.tag("binary"),
    body: Schema.String,
    bodyEncoding: Schema.Literal("base64"),
  }),
])

/** WebSocketEvent — documented for Open MAGO Kit API/type reference. */
export type WebSocketEvent = Schema.Schema.Type<typeof WebSocketEventSchema>

/** WebSocketInteractionSchema — documented for Open MAGO Kit API/type reference. */
export const WebSocketInteractionSchema = Schema.Struct({
  transport: Schema.tag("websocket"),
  connection: Schema.optional(
    Schema.Struct({
      sequence: Schema.Number,
      url: Schema.String,
      protocols: Schema.Array(Schema.String),
      close: Schema.Struct({
        code: Schema.Number,
        reason: Schema.String,
      }),
    }),
  ),
  events: Schema.Array(WebSocketEventSchema),
})

/** WebSocketInteraction — documented for Open MAGO Kit API/type reference. */
export interface WebSocketInteraction extends Schema.Schema.Type<typeof WebSocketInteractionSchema> {}
