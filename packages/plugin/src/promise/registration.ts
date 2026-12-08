/**
 * @file packages/plugin/src/promise/registration.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export interface Registration {
  readonly dispose: () => Promise<void>
}

/** ModelHookOptions — documented for Open MAGO Kit API/type reference. */
export interface ModelHookOptions {
  /** Limits the hook to one provider. Unscoped hooks apply to every provider. */
  readonly providerID?: string
}

/** Hooks — documented for Open MAGO Kit API/type reference. */
export type Hooks<Spec> = <Name extends keyof Spec>(
  name: Name,
  callback: (input: Spec[Name]) => Promise<void> | void,
) => Promise<Registration>

/** ModelHooks — documented for Open MAGO Kit API/type reference. */
export type ModelHooks<Spec> = <Name extends keyof Spec>(
  name: Name,
  callback: (input: Spec[Name]) => Promise<void> | void,
  options?: Spec[Name] extends { readonly model: unknown } ? ModelHookOptions : never,
) => Promise<Registration>

/** Transform — documented for Open MAGO Kit API/type reference. */
export type Transform<Input> = (callback: (input: Input) => void) => Promise<Registration>
