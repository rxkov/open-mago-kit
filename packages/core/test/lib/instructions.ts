/**
 * @file packages/core/test/lib/instructions.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Effect, Option, Schema } from "effect"
import { Instructions } from "@opencode/core/instructions/index"

/** State — documented for Open MAGO Kit API/type reference. */
export interface State {
  readonly values: Readonly<Record<string, Schema.Json>>
}

/** state — documented for Open MAGO Kit API/type reference. */
export const state = (values: Readonly<Record<string, Schema.Json>>): State => ({ values })

const hashes = (values: Readonly<Record<string, Schema.Json>>): Instructions.Values =>
  Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Instructions.hash(value)]))

/** readInitial — documented for Open MAGO Kit API/type reference. */
export const readInitial = (instructions: Instructions.List) =>
  Effect.gen(function* () {
    const admission = yield* Instructions.read(instructions).pipe(Effect.flatMap(Instructions.diff))
    const current = state(
      Object.fromEntries(
        Object.entries(admission.delta).flatMap(([key, hash]) =>
          hash === "removed" ? [] : [[key, admission.blobs[hash]]],
        ),
      ),
    )
    return { ...current, text: Instructions.join(Instructions.renderInitial(instructions, current.values)) }
  })

/** readUpdate — documented for Open MAGO Kit API/type reference. */
export const readUpdate = (instructions: Instructions.List, previous: State) =>
  Effect.gen(function* () {
    const admission = yield* Instructions.read(instructions).pipe(
      Effect.flatMap((observed) => Instructions.diff(observed, hashes(previous.values))),
    )
    const delta = Object.fromEntries(
      Object.entries(admission.delta).map(([key, hash]) => [
        key,
        hash === "removed" ? Option.none() : Option.some(admission.blobs[hash]),
      ]),
    ) as Readonly<Record<string, Option.Option<Schema.Json>>>
    const values: Record<string, Schema.Json> = { ...previous.values }
    for (const [key, value] of Object.entries(delta)) {
      if (Option.isNone(value)) delete values[key]
      else values[key] = value.value
    }
    return {
      values,
      text: Instructions.renderUpdate(instructions, previous.values, delta),
      changed: Object.keys(admission.delta).length > 0,
    }
  })
