/**
 * @file packages/schema/src/session-inbox.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionInbox from "./session-inbox.js"

import { Schema } from "effect"
import { Location } from "./location.js"
import { Project } from "./project.js"
import { Attachment, Prompt } from "./prompt.js"
import { DateTimeUtcFromMillis, optional, RelativePath } from "./schema.js"
import { SessionID } from "./session-id.js"
import { SessionMessage } from "./session-message.js"

/** Delivery — documented for Open MAGO Kit API/type reference. */
export const Delivery = Schema.Literals(["steer", "queue"]).annotate({
  identifier: "Session.Inbox.Delivery",
  description:
    "steer delivers before the agent's next model call, even mid-work. queue waits until the agent finishes its current work, then delivers one queued item at a time. Sending defaults to steer.",
})
/** Delivery — documented for Open MAGO Kit API/type reference. */
export type Delivery = typeof Delivery.Type

/** UserPayload — documented for Open MAGO Kit API/type reference. */
export interface UserPayload extends Schema.Schema.Type<typeof UserPayload> {}
/** UserPayload — documented for Open MAGO Kit API/type reference. */
export const UserPayload = Schema.Struct({
  ...Prompt.fields,
  metadata: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
}).annotate({ identifier: "Session.Inbox.UserPayload" })

/** A {@link UserPayload} whose files may stay on the server, for clients that opt into `experimental-media-uri`. */
export interface MediaUserPayload extends Schema.Schema.Type<typeof MediaUserPayload> {}
/** MediaUserPayload — documented for Open MAGO Kit API/type reference. */
export const MediaUserPayload = Schema.Struct({
  ...UserPayload.fields,
  files: Schema.Array(Attachment).pipe(optional),
}).annotate({ identifier: "Session.Inbox.MediaUserPayload" })

/** SyntheticPayload — documented for Open MAGO Kit API/type reference. */
export interface SyntheticPayload extends Schema.Schema.Type<typeof SyntheticPayload> {}
/** SyntheticPayload — documented for Open MAGO Kit API/type reference. */
export const SyntheticPayload = Schema.Struct({
  text: Schema.String,
  description: Schema.String.pipe(optional),
  metadata: Schema.Record(Schema.String, Schema.Unknown).pipe(optional),
}).annotate({ identifier: "Session.Inbox.SyntheticPayload" })

/** CompactionPayload — documented for Open MAGO Kit API/type reference. */
export interface CompactionPayload extends Schema.Schema.Type<typeof CompactionPayload> {}
/** CompactionPayload — documented for Open MAGO Kit API/type reference. */
export const CompactionPayload = Schema.Struct({}).annotate({ identifier: "Session.Inbox.CompactionPayload" })

/** MovePayload — documented for Open MAGO Kit API/type reference. */
export interface MovePayload extends Schema.Schema.Type<typeof MovePayload> {}
/** MovePayload — documented for Open MAGO Kit API/type reference. */
export const MovePayload = Schema.Struct({
  location: Location.Ref,
  projectID: Project.ID,
  subpath: RelativePath.pipe(optional),
}).annotate({ identifier: "Session.Inbox.MovePayload" })

const UserItem = Schema.Struct({ type: Schema.tag("user"), payload: UserPayload, delivery: Delivery })
const SyntheticItem = Schema.Struct({ type: Schema.tag("synthetic"), payload: SyntheticPayload, delivery: Delivery })
const CompactionItem = Schema.Struct({
  type: Schema.tag("compaction"),
  payload: CompactionPayload,
  delivery: Delivery,
})
const MoveItem = Schema.Struct({ type: Schema.tag("move"), payload: MovePayload, delivery: Delivery })

/** Item — documented for Open MAGO Kit API/type reference. */
export const Item = Schema.Union([UserItem, SyntheticItem, CompactionItem, MoveItem]).pipe(
  Schema.toTaggedUnion("type"),
  Schema.annotate({ identifier: "Session.Inbox.Item" }),
)
/** Item — documented for Open MAGO Kit API/type reference. */
export type Item = typeof Item.Type

const Enqueued = {
  id: SessionMessage.ID,
  sessionID: SessionID,
  time: Schema.Struct({ created: DateTimeUtcFromMillis }),
}

/** User — documented for Open MAGO Kit API/type reference. */
export interface User extends Schema.Schema.Type<typeof User> {}
/** User — documented for Open MAGO Kit API/type reference. */
export const User = Schema.Struct({ ...Enqueued, ...UserItem.fields }).annotate({ identifier: "Session.Inbox.User" })

/** A {@link User} whose files may stay on the server, for clients that opt into `experimental-media-uri`. */
export interface MediaUser extends Schema.Schema.Type<typeof MediaUser> {}
/** MediaUser — documented for Open MAGO Kit API/type reference. */
export const MediaUser = Schema.Struct({ ...User.fields, payload: MediaUserPayload }).annotate({
  identifier: "Session.Inbox.MediaUser",
})

/** Synthetic — documented for Open MAGO Kit API/type reference. */
export interface Synthetic extends Schema.Schema.Type<typeof Synthetic> {}
/** Synthetic — documented for Open MAGO Kit API/type reference. */
export const Synthetic = Schema.Struct({ ...Enqueued, ...SyntheticItem.fields }).annotate({
  identifier: "Session.Inbox.Synthetic",
})

/** Compaction — documented for Open MAGO Kit API/type reference. */
export interface Compaction extends Schema.Schema.Type<typeof Compaction> {}
/** Compaction — documented for Open MAGO Kit API/type reference. */
export const Compaction = Schema.Struct({ ...Enqueued, ...CompactionItem.fields }).annotate({
  identifier: "Session.Inbox.Compaction",
})

/** Move — documented for Open MAGO Kit API/type reference. */
export interface Move extends Schema.Schema.Type<typeof Move> {}
/** Move — documented for Open MAGO Kit API/type reference. */
export const Move = Schema.Struct({ ...Enqueued, ...MoveItem.fields }).annotate({ identifier: "Session.Inbox.Move" })

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Union([User, Synthetic, Compaction, Move]).pipe(
  Schema.toTaggedUnion("type"),
  Schema.annotate({ identifier: "Session.Inbox.Info" }),
)
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = typeof Info.Type

/** {@link Info} with {@link MediaUser} for clients that opt into `experimental-media-uri`. */
export const MediaInfo = Schema.Union([MediaUser, Synthetic, Compaction, Move]).pipe(
  Schema.toTaggedUnion("type"),
  Schema.annotate({ identifier: "Session.Inbox.MediaInfo" }),
)
/** MediaInfo — documented for Open MAGO Kit API/type reference. */
export type MediaInfo = typeof MediaInfo.Type
