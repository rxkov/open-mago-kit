/**
 * @file packages/schema/src/location.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Location from "./location.js"

import { Schema, Struct } from "effect"
import { AbsolutePath, optional } from "./schema.js"
import { ProjectID } from "./project-id.js"
import { WorkspaceID } from "./workspace-id.js"

/** Ref — documented for Open MAGO Kit API/type reference. */
export interface Ref extends Schema.Schema.Type<typeof Ref> {}
/** Ref — documented for Open MAGO Kit API/type reference. */
export const Ref = Schema.Struct({
  directory: AbsolutePath,
  workspaceID: optional(WorkspaceID),
}).annotate({ identifier: "Location.Ref" })

/** PublicRef — documented for Open MAGO Kit API/type reference. */
export const PublicRef = Schema.Struct(Struct.omit(Ref.fields, ["workspaceID"])).annotate({
  identifier: "Location.PublicRef",
})
/** PublicRef — documented for Open MAGO Kit API/type reference. */
export interface PublicRef extends Schema.Schema.Type<typeof PublicRef> {}

/** Info — documented for Open MAGO Kit API/type reference. */
export class Info extends Schema.Class<Info>("Location.Info")({
  directory: AbsolutePath,
  workspaceID: optional(WorkspaceID),
  project: Schema.Struct({
    id: ProjectID,
    directory: AbsolutePath,
    canonical: AbsolutePath,
  }),
}) {}

/** PublicInfo — documented for Open MAGO Kit API/type reference. */
export const PublicInfo = Schema.Struct(Struct.omit(Info.fields, ["workspaceID"])).annotate({
  identifier: "Location.PublicInfo",
})
/** PublicInfo — documented for Open MAGO Kit API/type reference. */
export interface PublicInfo extends Schema.Schema.Type<typeof PublicInfo> {}

/** response — documented for Open MAGO Kit API/type reference. */
export function response<S extends Schema.Top>(data: S) {
  return Schema.Struct({ location: PublicRef, data })
}
