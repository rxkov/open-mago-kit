/**
 * @file packages/schema/src/session-stats.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as SessionStats from "./session-stats.js"

import { Schema } from "effect"
import { Model } from "./model.js"
import { Money } from "./money.js"
import { DateTimeUtcFromMillis, NonNegativeInt, optional } from "./schema.js"
import { TokenUsage } from "./token-usage.js"

/** Activity — documented for Open MAGO Kit API/type reference. */
export const Activity = Schema.Struct({
  date: Schema.String,
  steps: NonNegativeInt,
}).annotate({ identifier: "SessionStats.Activity" })
/** Activity — documented for Open MAGO Kit API/type reference. */
export type Activity = typeof Activity.Type

/** ModelUsage — documented for Open MAGO Kit API/type reference. */
export const ModelUsage = Schema.Struct({
  model: Model.Ref,
  steps: NonNegativeInt,
  tokens: TokenUsage.Info,
  cost: Money.USD,
}).annotate({ identifier: "SessionStats.ModelUsage" })
/** ModelUsage — documented for Open MAGO Kit API/type reference. */
export type ModelUsage = typeof ModelUsage.Type

/** ToolUsage — documented for Open MAGO Kit API/type reference. */
export const ToolUsage = Schema.Struct({
  name: Schema.String,
  calls: NonNegativeInt,
  succeeded: NonNegativeInt,
  failed: NonNegativeInt,
  unfinished: NonNegativeInt,
  durationP50: Schema.Finite.pipe(optional),
}).annotate({ identifier: "SessionStats.ToolUsage" })
/** ToolUsage — documented for Open MAGO Kit API/type reference. */
export type ToolUsage = typeof ToolUsage.Type

/** ToolMode — documented for Open MAGO Kit API/type reference. */
export const ToolMode = Schema.Literals(["none", "summary", "detail"])
/** ToolMode — documented for Open MAGO Kit API/type reference. */
export type ToolMode = typeof ToolMode.Type

/** ToolTotals — documented for Open MAGO Kit API/type reference. */
export const ToolTotals = Schema.Struct({
  calls: NonNegativeInt,
  succeeded: NonNegativeInt,
  failed: NonNegativeInt,
  unfinished: NonNegativeInt,
}).annotate({ identifier: "SessionStats.ToolTotals" })
/** ToolTotals — documented for Open MAGO Kit API/type reference. */
export type ToolTotals = typeof ToolTotals.Type

/** Tools — documented for Open MAGO Kit API/type reference. */
export const Tools = Schema.Union([
  Schema.Struct({ mode: Schema.Literal("none") }),
  Schema.Struct({ mode: Schema.Literal("summary"), totals: ToolTotals }),
  Schema.Struct({ mode: Schema.Literal("detail"), totals: ToolTotals, usage: Schema.Array(ToolUsage) }),
]).annotate({ identifier: "SessionStats.Tools" })
/** Tools — documented for Open MAGO Kit API/type reference. */
export type Tools = typeof Tools.Type

/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  range: Schema.Struct({
    from: DateTimeUtcFromMillis,
    to: DateTimeUtcFromMillis,
  }),
  sessions: NonNegativeInt,
  subagents: NonNegativeInt,
  prompts: NonNegativeInt,
  steps: NonNegativeInt,
  tokens: TokenUsage.Info,
  cost: Money.USD,
  tools: Tools,
  activeDays: NonNegativeInt,
  streak: NonNegativeInt,
  activity: Schema.Array(Activity),
  models: Schema.Array(ModelUsage),
}).annotate({ identifier: "SessionStats.Info" })
/** Info — documented for Open MAGO Kit API/type reference. */
export type Info = typeof Info.Type
