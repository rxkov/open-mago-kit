/**
 * @file packages/schema/src/config/lsp.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as ConfigLSP from "./lsp.js"

import { Schema } from "effect"
import { optional } from "../schema.js"

/** Disabled — documented for Open MAGO Kit API/type reference. */
export const Disabled = Schema.Struct({
  disabled: Schema.Literal(true),
})

/** Server — documented for Open MAGO Kit API/type reference. */
export class Server extends Schema.Class<Server>("Config.LSP.Server")({
  command: Schema.String.pipe(Schema.Array),
  extensions: Schema.String.pipe(Schema.Array, optional),
  disabled: Schema.Boolean.pipe(optional),
  env: Schema.Record(Schema.String, Schema.String).pipe(optional),
  initialization: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
}) {}

/** Entry — documented for Open MAGO Kit API/type reference. */
export const Entry = Schema.Union([Disabled, Server])
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([Schema.Boolean, Schema.Record(Schema.String, Entry)])
