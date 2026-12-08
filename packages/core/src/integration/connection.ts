/**
 * @file packages/core/src/integration/connection.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as IntegrationConnection from "./connection.js"

import { Connection } from "@opencode/schema/connection"

/** CredentialInfo — documented for Open MAGO Kit API/type reference. */
export const CredentialInfo = Connection.CredentialInfo
/** CredentialInfo — documented for Open MAGO Kit API/type reference. */
export type CredentialInfo = Connection.CredentialInfo

/** EnvInfo — documented for Open MAGO Kit API/type reference. */
export const EnvInfo = Connection.EnvInfo
/** EnvInfo — documented for Open MAGO Kit API/type reference. */
export type EnvInfo = Connection.EnvInfo

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Connection.Info
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Connection.Info

/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Connection.Status
/** Status — documented for Open MAGO Kit API/type reference. */
export type Status = Connection.Status

/** Identity of an access choice; labels and refreshed token values do not identify a new connection. */
export function key(
  connection:
    | { readonly type: "credential"; readonly id: string }
    | { readonly type: "env"; readonly name: string }
    | undefined,
) {
  if (!connection) return undefined
  return connection.type === "credential" ? `credential:${connection.id}` : `env:${connection.name}`
}
