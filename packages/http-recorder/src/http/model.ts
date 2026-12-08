/**
 * @file packages/http-recorder/src/http/model.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"

/** RequestSnapshotSchema — documented for Open MAGO Kit API/type reference. */
export const RequestSnapshotSchema = Schema.Struct({
  method: Schema.String,
  url: Schema.String,
  headers: Schema.Record(Schema.String, Schema.String),
  body: Schema.String,
})

/** export — documented for Open MAGO Kit API/type reference. */
export type { RequestSnapshot } from "../api.js"

/** ResponseSnapshotSchema — documented for Open MAGO Kit API/type reference. */
export const ResponseSnapshotSchema = Schema.Struct({
  status: Schema.Number,
  headers: Schema.Record(Schema.String, Schema.String),
  body: Schema.String,
  bodyEncoding: Schema.optional(Schema.Literals(["text", "base64"])),
})

/** ResponseSnapshot — documented for Open MAGO Kit API/type reference. */
export interface ResponseSnapshot extends Schema.Schema.Type<typeof ResponseSnapshotSchema> {}

/** HttpInteractionSchema — documented for Open MAGO Kit API/type reference. */
export const HttpInteractionSchema = Schema.Struct({
  transport: Schema.tag("http"),
  request: RequestSnapshotSchema,
  response: ResponseSnapshotSchema,
})

/** HttpInteraction — documented for Open MAGO Kit API/type reference. */
export interface HttpInteraction extends Schema.Schema.Type<typeof HttpInteractionSchema> {}

export * as HttpModel from "./model.js"
