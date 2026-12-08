/**
 * @file packages/core/src/session/schema.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionSchema from "@opencode/schema/session"

import { Session } from "@opencode/schema/session"

/** ID — documented for Open MAGO Kit API/type reference. */
export const ID = Session.ID
/** ID — documented for Open MAGO Kit API/type reference. */
export type ID = typeof ID.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Session.Info
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = Session.Info
