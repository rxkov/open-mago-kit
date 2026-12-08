/**
 * @file packages/schema/src/instruction.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Instruction from "./instruction.js"

import { Schema } from "effect"

/** Key — documented for Open MAGO Kit API/type reference. */
export const Key = Schema.String.check(Schema.isPattern(/^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._/-]*$/u)).pipe(
  Schema.brand("Instruction.Key"),
  Schema.annotate({ identifier: "Instruction.Key" }),
)
/** Key — documented for Open MAGO Kit API/type reference. */
export type Key = typeof Key.Type

/** Hash — documented for Open MAGO Kit API/type reference. */
export const Hash = Schema.String.check(Schema.isPattern(/^[a-f0-9]{64}$/u)).pipe(
  Schema.brand("Instruction.Hash"),
  Schema.annotate({ identifier: "Instruction.Hash" }),
)
/** Hash — documented for Open MAGO Kit API/type reference. */
export type Hash = typeof Hash.Type

/** Values — documented for Open MAGO Kit API/type reference. */
export const Values = Schema.Record(Key, Hash)
/** Values — documented for Open MAGO Kit API/type reference. */
export type Values = Readonly<Record<string, Hash>>

/** Removed — documented for Open MAGO Kit API/type reference. */
export const Removed = Schema.Literal("removed")
/** Removed — documented for Open MAGO Kit API/type reference. */
export type Removed = typeof Removed.Type
/** removed — documented for Open MAGO Kit API/type reference. */
export const removed = Removed.make("removed")

/** Delta — documented for Open MAGO Kit API/type reference. */
export const Delta = Schema.Record(Schema.String, Schema.Union([Hash, Removed]))
/** Delta — documented for Open MAGO Kit API/type reference. */
export type Delta = typeof Delta.Type
