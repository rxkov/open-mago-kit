/**
 * @file packages/schema/src/websec.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WebSec from "./websec.js"

import { Schema } from "effect"
import { Rpc } from "./rpc.js"
import { optional } from "./schema.js"

/** Method — documented for Open MAGO Kit API/type reference. */
export const Method = Schema.Literals(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).annotate({
  identifier: "WebSec.Method",
})

/** Method — documented for Open MAGO Kit API/type reference. */
export type Method = typeof Method.Type

/** SENSITIVE_QUERY_KEYS — documented for Open MAGO Kit API/type reference. */
export const SENSITIVE_QUERY_KEYS = new Set([
  "api_key",
  "apikey",
  "auth",
  "authorization",
  "access_token",
  "key",
  "password",
  "secret",
  "session",
  "sessionid",
  "token",
])

/** Severity — documented for Open MAGO Kit API/type reference. */
export const Severity = Schema.Literals(["info", "low", "medium", "high", "critical"]).annotate({
  identifier: "WebSec.Severity",
})

/** Severity — documented for Open MAGO Kit API/type reference. */
export type Severity = typeof Severity.Type

const HttpUrl = Schema.String.check(
  Schema.makeFilter(
    (url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol),
    { expected: "an HTTP or HTTPS URL" },
  ),
)

/** Evidence — documented for Open MAGO Kit API/type reference. */
export interface Evidence extends Schema.Schema.Type<typeof Evidence> {}
/** Evidence — documented for Open MAGO Kit API/type reference. */
export const Evidence = Schema.Struct({
  id: Schema.String,
  method: Method,
  url: HttpUrl,
  status: optional(Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 599 }))),
  severity: optional(Severity),
  finding_id: optional(Schema.String),
  title: optional(Schema.String),
  request_id: optional(Schema.String),
  pane_id: optional(Schema.String),
  occurred_at: Schema.String,
}).annotate({ identifier: "WebSec.Evidence" })

/** Definition — documented for Open MAGO Kit API/type reference. */
export const Definition = Rpc.define({
  id: "opencode.websec",
  methods: {},
  events: {
    evidence: {
      schema: Schema.toStandardSchemaV1(Evidence),
    },
  },
})
