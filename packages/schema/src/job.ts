/**
 * @file packages/schema/src/job.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Job from "./job.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { optional } from "./schema.js"
import { SessionID } from "./session-id.js"

/** Kind — documented for Open MAGO Kit API/type reference. */
export const Kind = Schema.Literals(["shell", "subagent", "image", "video", "codemode"]).annotate({
  identifier: "Job.Kind",
})
/** Kind — documented for Open MAGO Kit API/type reference. */
export type Kind = typeof Kind.Type

/** Status — documented for Open MAGO Kit API/type reference. */
export const Status = Schema.Literals(["running", "completed", "error", "cancelled"]).annotate({
  identifier: "Job.Status",
})
/** Status — documented for Open MAGO Kit API/type reference. */
export type Status = typeof Status.Type

/** Time — documented for Open MAGO Kit API/type reference. */
export interface Time extends Schema.Schema.Type<typeof Time> {}
/** Time — documented for Open MAGO Kit API/type reference. */
export const Time = Schema.Struct({
  started: Schema.Finite.annotate({ description: "Start time in milliseconds since the Unix epoch" }),
  completed: optional(Schema.Finite).annotate({
    description: "Completion time in milliseconds since the Unix epoch",
  }),
}).annotate({ identifier: "Job.Time" })

const Base = {
  id: Schema.String,
  sessionID: SessionID,
  status: Status,
  title: optional(Schema.String),
  time: Time,
}

/** Shell — documented for Open MAGO Kit API/type reference. */
export interface Shell extends Schema.Schema.Type<typeof Shell> {}
/** Shell — documented for Open MAGO Kit API/type reference. */
export const Shell = Schema.Struct({
  kind: Schema.tag("shell"),
  ...Base,
  shellID: Schema.String,
  command: Schema.String,
}).annotate({ identifier: "Job.Shell" })

/** Subagent — documented for Open MAGO Kit API/type reference. */
export interface Subagent extends Schema.Schema.Type<typeof Subagent> {}
/** Subagent — documented for Open MAGO Kit API/type reference. */
export const Subagent = Schema.Struct({
  kind: Schema.tag("subagent"),
  ...Base,
  childSessionID: SessionID,
  agent: Schema.String,
  description: Schema.String,
}).annotate({ identifier: "Job.Subagent" })

/** Image — documented for Open MAGO Kit API/type reference. */
export interface Image extends Schema.Schema.Type<typeof Image> {}
/** Image — documented for Open MAGO Kit API/type reference. */
export const Image = Schema.Struct({
  kind: Schema.tag("image"),
  ...Base,
  path: Schema.String,
  model: Schema.String,
}).annotate({ identifier: "Job.Image" })

/** Video — documented for Open MAGO Kit API/type reference. */
export interface Video extends Schema.Schema.Type<typeof Video> {}
/** Video — documented for Open MAGO Kit API/type reference. */
export const Video = Schema.Struct({
  kind: Schema.tag("video"),
  ...Base,
  path: Schema.String,
}).annotate({ identifier: "Job.Video" })

/** CodeMode — documented for Open MAGO Kit API/type reference. */
export interface CodeMode extends Schema.Schema.Type<typeof CodeMode> {}
/** CodeMode — documented for Open MAGO Kit API/type reference. */
export const CodeMode = Schema.Struct({ kind: Schema.tag("codemode"), ...Base }).annotate({
  identifier: "Job.CodeMode",
})

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([Shell, Subagent, Image, Video, CodeMode]).pipe(
  Schema.toTaggedUnion("kind"),
  Schema.annotate({ identifier: "Job.Info" }),
)
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = typeof Info.Type

/** A background job started, moved to the background, or ended. Experimental: may change without compatibility guarantees. */
const Updated = ephemeral({ type: "experimental.job.updated", schema: { info: Info } })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }
