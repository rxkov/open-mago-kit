/**
 * @file packages/schema/src/push.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as Push from "./push.js"

import { Schema } from "effect"
import { ephemeral, inventory } from "./event.js"
import { NonNegativeInt, optional } from "./schema.js"

/** DeviceID — documented for Open MAGO Kit API/type reference. */
export const DeviceID = Schema.String.check(
  Schema.isPattern(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/),
).pipe(
  Schema.brand("Push.DeviceID"),
  Schema.annotate({ identifier: "Push.DeviceID", description: "A lowercase canonical UUID chosen by the phone" }),
)
/** DeviceID — documented for Open MAGO Kit API/type reference. */
export type DeviceID = typeof DeviceID.Type

/** Time — documented for Open MAGO Kit API/type reference. */
export const Time = NonNegativeInt.annotate({
  description: "Milliseconds since the Unix epoch",
})

/** Level — documented for Open MAGO Kit API/type reference. */
export const Level = Schema.Literals(["all", "attention", "none"]).annotate({ identifier: "Push.Level" })
/** Level — documented for Open MAGO Kit API/type reference. */
export type Level = typeof Level.Type

/** Bell — documented for Open MAGO Kit API/type reference. */
export interface Bell extends Schema.Schema.Type<typeof Bell> {}
/** Bell — documented for Open MAGO Kit API/type reference. */
export const Bell = Schema.Struct({
  level: Level,
  until: Time.pipe(optional),
}).annotate({ identifier: "Push.Bell" })

/** Settings — documented for Open MAGO Kit API/type reference. */
export interface Settings extends Schema.Schema.Type<typeof Settings> {}
/** Settings — documented for Open MAGO Kit API/type reference. */
export const Settings = Schema.Struct({
  paused: Schema.Boolean,
  until: Time.pipe(optional),
}).annotate({ identifier: "Push.Settings" })

/** DeviceSettings — documented for Open MAGO Kit API/type reference. */
export interface DeviceSettings extends Schema.Schema.Type<typeof DeviceSettings> {}
/** DeviceSettings — documented for Open MAGO Kit API/type reference. */
export const DeviceSettings = Schema.Struct({
  default: Level,
}).annotate({ identifier: "Push.DeviceSettings" })

/** Platform — documented for Open MAGO Kit API/type reference. */
export const Platform = Schema.Literals(["android", "ios"]).annotate({ identifier: "Push.Platform" })
/** Platform — documented for Open MAGO Kit API/type reference. */
export type Platform = typeof Platform.Type

/** Register — documented for Open MAGO Kit API/type reference. */
export interface Register extends Schema.Schema.Type<typeof Register> {}
/** Register — documented for Open MAGO Kit API/type reference. */
export const Register = Schema.Struct({
  callbackURL: Schema.String,
  expiresAt: Time,
  publicKey: Schema.String,
  platform: Platform,
  name: Schema.String,
  settings: DeviceSettings.pipe(optional),
}).annotate({ identifier: "Push.Register" })

/** Registered — documented for Open MAGO Kit API/type reference. */
export interface Registered extends Schema.Schema.Type<typeof Registered> {}
/** Registered — documented for Open MAGO Kit API/type reference. */
export const Registered = Schema.Struct({
  publicKey: Schema.String,
}).annotate({ identifier: "Push.Registered" })

/** DevicePatch — documented for Open MAGO Kit API/type reference. */
export interface DevicePatch extends Schema.Schema.Type<typeof DevicePatch> {}
/** DevicePatch — documented for Open MAGO Kit API/type reference. */
export const DevicePatch = Schema.Struct({
  paused: Schema.Boolean.pipe(optional),
  settings: DeviceSettings.pipe(optional),
}).annotate({ identifier: "Push.DevicePatch" })

/** Device — documented for Open MAGO Kit API/type reference. */
export interface Device extends Schema.Schema.Type<typeof Device> {}
/** Device — documented for Open MAGO Kit API/type reference. */
export const Device = Schema.Struct({
  id: DeviceID,
  name: Schema.String,
  platform: Platform,
  expiresAt: Time,
  settings: DeviceSettings,
  paused: Schema.Boolean,
  sessions: Schema.Record(Schema.String, Bell),
  time: Schema.Struct({
    created: Time,
    updated: Time,
  }),
}).annotate({ identifier: "Push.Device" })

/** Info — documented for Open MAGO Kit API/type reference. */
export interface Info extends Schema.Schema.Type<typeof Info> {}
/** Info — documented for Open MAGO Kit API/type reference. */
export const Info = Schema.Struct({
  settings: Settings,
  devices: Schema.Array(Device),
  sessions: Schema.Record(Schema.String, Bell),
}).annotate({ identifier: "Push.Info" })

const Updated = ephemeral({ type: "experimental.push.updated", schema: {} })
/** Event — documented for Open MAGO Kit API/type reference. */
export const Event = { Updated, Definitions: inventory(Updated) }
