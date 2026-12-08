/**
 * @file packages/app/src/shell/tabs/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as TabStorage from "./schema"

import { Schema, SchemaGetter } from "effect"
import { ServerKey } from "@/runtime/server/persistence"
import { Persistence } from "@/runtime/persistence/schema"

/** export — documented for Open MAGO Kit API/type reference. */
export { ServerKey }

/** Session — documented for Open MAGO Kit API/type reference. */
export const Session = Persistence.struct({
  type: Schema.Literal("session"),
  server: ServerKey,
  sessionId: Schema.String,
  routeSessionId: Persistence.optional(Schema.String),
  routeParentId: Persistence.optional(Schema.String),
})

/** Draft — documented for Open MAGO Kit API/type reference. */
export const Draft = Persistence.struct({
  type: Schema.Literal("draft"),
  draftID: Schema.String,
  server: ServerKey,
  directory: Schema.String,
  worktree: Persistence.optional(Schema.String),
  branch: Persistence.optional(Schema.String),
  mcp: Persistence.optional(Persistence.struct({ target: Schema.String, states: Persistence.record(Schema.Boolean) })),
})

const SessionCodec = Session.pipe(
  Schema.decodeTo(Schema.toType(Session), {
    decode: SchemaGetter.transform(withRoute),
    encode: SchemaGetter.transform((tab) => tab),
  }),
)

/** Tab — documented for Open MAGO Kit API/type reference. */
export const Tab = Schema.Union([Session, Draft])

/** Tabs — documented for Open MAGO Kit API/type reference. */
export const Tabs = Persistence.array(Schema.Union([SessionCodec, Draft]))

/** Recent — documented for Open MAGO Kit API/type reference. */
export const Recent = Persistence.struct({
  key: Schema.optional(Schema.String),
  // Survives closing the window's last tab.
  target: Persistence.optional(Persistence.struct({ server: ServerKey, directory: Schema.optional(Schema.String) })),
})

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Persistence.struct({
  title: Schema.optional(Schema.String),
  directory: Schema.optional(Schema.String),
  prompted: Schema.optional(Schema.Boolean),
})

/** Infos — documented for Open MAGO Kit API/type reference. */
export const Infos = Schema.Record(Schema.String, Schema.mutableKey(Info))

// The side region keeps the name it was stored under before plugins.
/** Regions — documented for Open MAGO Kit API/type reference. */
export const Regions = Schema.Record(
  Schema.String,
  Schema.mutableKey(
    Persistence.struct({
      side: Schema.optional(Schema.Boolean),
      sessionWidth: Schema.optional(Schema.Finite),
      bottom: Schema.optional(Schema.Boolean),
      bottomHeight: Schema.optional(Schema.Finite),
      splitRatio: Schema.optional(Schema.Finite),
    }).pipe(Schema.encodeKeys({ side: "review" })),
  ),
)

/** SharedSide — documented for Open MAGO Kit API/type reference. */
export const SharedSide = Persistence.struct({ opened: Schema.optional(Schema.Boolean) })

/** ClosedTab — documented for Open MAGO Kit API/type reference. */
export const ClosedTab = Persistence.struct({
  tab: SessionCodec,
  index: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0)),
  info: Persistence.optional(Info),
  closed: Persistence.optional(Schema.Finite),
})

/** Closed — documented for Open MAGO Kit API/type reference. */
export const Closed = Persistence.array(ClosedTab)

/** A tab keeps its route only when it differs from the session, and the route's parent only with the route. */
function withRoute(tab: typeof Session.Type) {
  const base = { type: tab.type, server: tab.server, sessionId: tab.sessionId }

  if (!tab.routeSessionId || tab.routeSessionId === tab.sessionId) return base

  const routed = { ...base, routeSessionId: tab.routeSessionId }

  return tab.routeParentId ? { ...routed, routeParentId: tab.routeParentId } : routed
}
