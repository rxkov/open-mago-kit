/**
 * @file packages/schema/src/worktree.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Worktree from "./worktree.js"

import { Schema } from "effect"
import { durable, ephemeral, inventory } from "./event.js"
import { AbsolutePath, optional } from "./schema.js"
import { Project } from "./project.js"

/** StrategyID — documented for Open MAGO Kit API/type reference. */
export const StrategyID = Schema.Trim.pipe(Schema.check(Schema.isNonEmpty()), Schema.brand("Worktree.StrategyID"))
/** StrategyID — documented for Open MAGO Kit API/type reference. */
export type StrategyID = typeof StrategyID.Type

/** CreateInput — documented for Open MAGO Kit API/type reference. */
export const CreateInput = Schema.Struct({
  projectID: Project.ID,
  from: optional(AbsolutePath),
  branch: optional(Schema.Trim.pipe(Schema.check(Schema.isNonEmpty()))),
  directory: optional(AbsolutePath).annotate({
    description:
      "Parent directory for the new worktree. Uses the project's canonical configuration, then defaults to the server's data directory under worktree/<first six project ID characters>.",
  }),
  name: optional(Schema.String),
}).annotate({ identifier: "Worktree.CreateInput" })
/** CreateInput — documented for Open MAGO Kit API/type reference. */
export interface CreateInput extends Schema.Schema.Type<typeof CreateInput> {}

/** RemoveInput — documented for Open MAGO Kit API/type reference. */
export const RemoveInput = Schema.Struct({
  projectID: Project.ID,
  directory: AbsolutePath,
  force: Schema.Boolean,
}).annotate({ identifier: "Worktree.RemoveInput" })
/** RemoveInput — documented for Open MAGO Kit API/type reference. */
export interface RemoveInput extends Schema.Schema.Type<typeof RemoveInput> {}

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  directory: AbsolutePath,
}).annotate({ identifier: "Worktree.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}

/** Directory — documented for Open MAGO Kit API/type reference. */
export const Directory = Schema.Struct({
  directory: AbsolutePath,
  strategy: optional(Schema.String),
}).annotate({ identifier: "Worktree.Directory" })
/** Directory — documented for Open MAGO Kit API/type reference. */
export interface Directory extends Schema.Schema.Type<typeof Directory> {}

/** ListEntry — documented for Open MAGO Kit API/type reference. */
export const ListEntry = Schema.Struct({
  directory: AbsolutePath,
  type: Schema.Literals(["root", "worktree"]),
}).annotate({ identifier: "Worktree.ListEntry" })
/** ListEntry — documented for Open MAGO Kit API/type reference. */
export interface ListEntry extends Schema.Schema.Type<typeof ListEntry> {}

/** OperationError — documented for Open MAGO Kit API/type reference. */
export class OperationError extends Schema.TaggedError<OperationError>()("Worktree.OperationError", {
  message: Schema.String,
  forceRequired: optional(Schema.Boolean),
}) {}

/** List — documented for Open MAGO Kit API/type reference. */
export const List = Schema.Array(Directory).annotate({ identifier: "Worktree.List" })
/** List — documented for Open MAGO Kit API/type reference. */
export type List = typeof List.Type

const Updated = ephemeral({
  type: "worktree.updated",
  schema: { projectID: Project.ID },
})

const Resolved = durable({
  type: "worktree.resolved",
  durable: { aggregate: "projectID", version: 1 },
  schema: {
    projectID: Project.ID,
    directory: AbsolutePath,
    previous: Project.ID,
    adopted: optional(Schema.Array(Project.ID)),
  },
})

/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Resolved, Definitions: inventory(Updated, Resolved) }

/** adopt — documented for Open MAGO Kit API/type reference. */
export function adopt(
  session: { readonly projectID: string; readonly directory: string; readonly workspaceID?: string },
  event: {
    readonly projectID: string
    readonly directory: string
    readonly previous: string
    readonly adopted?: ReadonlyArray<string>
  },
) {
  if (session.workspaceID) return
  if (
    session.projectID !== event.previous &&
    session.projectID !== Project.ID.global &&
    !event.adopted?.includes(session.projectID)
  )
    return
  if (session.projectID === event.projectID) return
  const normalize = (value: string) =>
    value
      .replaceAll("\\", "/")
      .split("/")
      .reduce((result, segment) => {
        if (!segment || segment === ".") return result
        if (segment === "..") return result.slice(0, result.lastIndexOf("/"))
        return `${result}/${segment}`
      }, "")
  const directory = normalize(session.directory)
  const root = normalize(event.directory)
  const windows = /^\/[a-z]:/i.test(root)
  const key = windows ? directory.toLowerCase() : directory
  const parent = windows ? root.toLowerCase() : root
  if (key !== parent && !key.startsWith(parent + "/")) return
  return {
    projectID: event.projectID,
    subpath: key === parent ? undefined : directory.slice(root.length + 1),
  }
}
