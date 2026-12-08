/**
 * @file packages/cli/src/acp/child.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionUpdate } from "@agentclientprotocol/sdk"

/** UpdateMethod — documented for Open MAGO Kit API/type reference. */
export const UpdateMethod = "opencode/session/child_update"
/** MetaKey — documented for Open MAGO Kit API/type reference. */
export const MetaKey = "opencode/child-session"

/** Session — documented for Open MAGO Kit API/type reference. */
export type Session = {
  readonly id: string
  readonly parentID: string
  readonly depth: number
  readonly title?: string
}

/** Event — documented for Open MAGO Kit API/type reference. */
export type Event =
  | { readonly type: "update"; readonly update: SessionUpdate }
  | {
      readonly type: "status"
      readonly status: "created" | "running" | "completed" | "failed" | "interrupted"
      readonly error?: { readonly type: string; readonly message: string }
    }

/** Update — documented for Open MAGO Kit API/type reference. */
export type Update = {
  readonly rootSessionId: string
  readonly childSessionId: string
  readonly parentSessionId: string
  readonly depth: number
  readonly title?: string
} & Event

/** update — documented for Open MAGO Kit API/type reference. */
export function update(rootSessionID: string, child: Session, event: Event): Update {
  return {
    rootSessionId: rootSessionID,
    childSessionId: child.id,
    parentSessionId: child.parentID,
    depth: child.depth,
    ...(child.title ? { title: child.title } : {}),
    ...event,
  }
}

/** project — documented for Open MAGO Kit API/type reference. */
export function project(sessionUpdate: SessionUpdate, child: Session) {
  const projected = { ...sessionUpdate }
  projected._meta = { ...projected._meta, ...meta(child) }
  if (projected.sessionUpdate === "tool_call" || projected.sessionUpdate === "tool_call_update") {
    projected.toolCallId = toolCallID(child, projected.toolCallId)
    if (projected.title) projected.title = prefixTitle(child, projected.title)
  }
  return projected
}

/** meta — documented for Open MAGO Kit API/type reference. */
export function meta(child: Session) {
  return {
    [MetaKey]: {
      id: child.id,
      parentID: child.parentID,
      depth: child.depth,
      ...(child.title ? { title: child.title } : {}),
    },
  }
}

/** toolCallID — documented for Open MAGO Kit API/type reference. */
export function toolCallID(child: Session | undefined, id: string) {
  return child ? `${child.id}:${id}` : id
}

/** prefixTitle — documented for Open MAGO Kit API/type reference. */
export function prefixTitle(child: Session | undefined, value: string) {
  return child?.title ? `${child.title}: ${value}` : value
}

export * as ACPChild from "./child"
