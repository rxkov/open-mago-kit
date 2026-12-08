/**
 * @file packages/gui-plugins/src/ssh/contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { Ipc } from "@opencode/plugin/gui"

/** SshConfig — documented for Open MAGO Kit API/type reference. */
export const SshConfig = Schema.Struct({ id: Schema.String, target: Schema.String, name: Schema.String })

/** SshConfig — documented for Open MAGO Kit API/type reference. */
export type SshConfig = typeof SshConfig.Type

/** SshHttp — documented for Open MAGO Kit API/type reference. */
export const SshHttp = Schema.Struct({ url: Schema.String, password: Schema.String })

/** SshHttp — documented for Open MAGO Kit API/type reference. */
export type SshHttp = typeof SshHttp.Type

/** SshStage — documented for Open MAGO Kit API/type reference. */
export const SshStage = Schema.Literals([
  "disconnected",
  "connecting",
  "ready",
  "authentication",
  "incompatible",
  "failed",
])

/** SshPrompt — documented for Open MAGO Kit API/type reference. */
export const SshPrompt = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  confirm: Schema.Boolean,
})

/** SshPrompt — documented for Open MAGO Kit API/type reference. */
export type SshPrompt = typeof SshPrompt.Type

/** SshError — documented for Open MAGO Kit API/type reference. */
export const SshError = Schema.Literals([
  "connection",
  "input",
  "platform",
  "version",
  "install",
  "service",
  "host-key",
  "ssh-missing",
  "unpublished",
])

/** SshError — documented for Open MAGO Kit API/type reference. */
export type SshError = typeof SshError.Type

/** SshItem — documented for Open MAGO Kit API/type reference. */
export const SshItem = Schema.Struct({
  config: SshConfig,
  saved: Schema.Boolean,
  destination: Schema.optional(Schema.String),
  stage: SshStage,
  /** Set only while `stage` is `ready`. */
  http: Schema.optional(SshHttp),
  prompt: Schema.optional(SshPrompt),
  authenticatingElsewhere: Schema.optional(Schema.Boolean),
  /** A `failed` server that main reconnects by itself; without it, the server waits for the user. */
  retrying: Schema.optional(Schema.Boolean),
  detail: Schema.String,
  error: Schema.optional(SshError),
})

/** SshItem — documented for Open MAGO Kit API/type reference. */
export type SshItem = typeof SshItem.Type

/** `revision` grows with every push, so a caller can wait for the state that follows its request. */
export const SshState = Schema.Struct({ servers: Schema.Array(SshItem), revision: Schema.Number })

/** SshState — documented for Open MAGO Kit API/type reference. */
export type SshState = typeof SshState.Type

/** SshStart — documented for Open MAGO Kit API/type reference. */
export const SshStart = Schema.Struct({
  id: Schema.String,
  target: Schema.String,
  name: Schema.String,
  replace: Schema.optional(Schema.Boolean),
  background: Schema.optional(Schema.Boolean),
})

/** SshStart — documented for Open MAGO Kit API/type reference. */
export type SshStart = typeof SshStart.Type

const Id = Schema.Struct({ id: Schema.String })

/** SSH connections, owned by the main process. Prompts reach only the window that started the attempt. */
export const Ssh = Ipc.define({
  id: "ssh",
  state: SshState,
  methods: {
    /** Resolves with the state revision that includes the admitted attempt. */
    start: { input: SshStart, output: Schema.Number },
    resolve: { input: Id, output: Schema.NullOr(SshHttp) },
    respond: { input: Schema.Struct({ id: Schema.String, prompt: Schema.String, value: Schema.String }) },
    cancel: { input: Id },
    forget: { input: Id },
  },
})
