/**
 * @file packages/schema/src/connection.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Connection from "./connection.js"

import { Schema } from "effect"
import { Credential } from "./credential.js"
import { optional } from "./schema.js"

/**
 * Runtime problem an integration reported for a connection. `needs_auth` asks the user to sign in again:
 * at `url` when set (the credential itself stays valid), otherwise by reconnecting the integration.
 */
export interface Status extends Schema.Schema.Type<typeof Status> {}
/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Schema.Struct({
  status: Schema.Literals(["needs_auth"]),
  message: Schema.String,
  url: optional(Schema.String),
}).annotate({ identifier: "Connection.Status" })

/** CredentialInfo — documented for Open MAGO Kit API/type reference. */
export interface CredentialInfo extends Schema.Schema.Type<typeof CredentialInfo> {}
/** CredentialInfo — documented for Open MAGO Kit API/type reference. */
export const CredentialInfo = Schema.Struct({
  type: Schema.Literal("credential"),
  id: Credential.ID,
  label: Schema.String,
  /** Whether the connection stores a key, an OAuth grant, or an external credential-source reference. */
  method: Schema.Literals(["key", "oauth", "external"]),
  status: optional(Status),
}).annotate({ identifier: "Connection.CredentialInfo" })

/** EnvInfo — documented for Open MAGO Kit API/type reference. */
export interface EnvInfo extends Schema.Schema.Type<typeof EnvInfo> {}
/** EnvInfo — documented for Open MAGO Kit API/type reference. */
export const EnvInfo = Schema.Struct({
  type: Schema.Literal("env"),
  name: Schema.String,
  status: optional(Status),
}).annotate({ identifier: "Connection.EnvInfo" })

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([CredentialInfo, EnvInfo])
  .pipe(Schema.toTaggedUnion("type"))
  .annotate({ identifier: "Connection.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = typeof Info.Type
