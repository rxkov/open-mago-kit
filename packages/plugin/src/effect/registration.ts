/**
 * @file packages/plugin/src/effect/registration.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { Effect, Scope } from "effect"

/** Registration — documented for Open MAGO Kit API/type reference. */
export interface Registration {
  readonly dispose: Effect.Effect<void>
}

/** ModelHookOptions — documented for Open MAGO Kit API/type reference. */
export interface ModelHookOptions {
  /** Limits the hook to one provider. Unscoped hooks apply to every provider. */
  readonly providerID?: string
}

/** Hooks — documented for Open MAGO Kit API/type reference. */
export type Hooks<Spec, Failures extends Record<keyof Spec, unknown> = Record<keyof Spec, never>> = <
  Name extends keyof Spec,
>(
  name: Name,
  callback: (input: Spec[Name]) => Effect.Effect<void, Failures[Name]>,
) => Effect.Effect<Registration, never, Scope.Scope>

/** ModelHooks — documented for Open MAGO Kit API/type reference. */
export type ModelHooks<Spec, Failures extends Record<keyof Spec, unknown> = Record<keyof Spec, never>> = <
  Name extends keyof Spec,
>(
  name: Name,
  callback: (input: Spec[Name]) => Effect.Effect<void, Failures[Name]>,
  options?: Spec[Name] extends { readonly model: unknown } ? ModelHookOptions : never,
) => Effect.Effect<Registration, never, Scope.Scope>

/** Transform — documented for Open MAGO Kit API/type reference. */
export type Transform<Input> = (callback: (input: Input) => void) => Effect.Effect<Registration, never, Scope.Scope>
