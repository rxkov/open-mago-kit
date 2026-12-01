export * as Osint from "./osint.js"

import { Schema } from "effect"
import { Rpc } from "./rpc.js"
import { optional } from "./schema.js"

export const TargetType = Schema.Literals([
  "domain",
  "ip",
  "url",
  "email",
  "username",
  "phone",
  "person",
  "company",
  "hash",
  "cve",
  "coords",
  "image",
  "repo",
  "keyword",
  "wallet",
  "asn",
]).annotate({ identifier: "Osint.TargetType" })

export type TargetType = typeof TargetType.Type

export const Mode = Schema.Literals(["passive", "active"]).annotate({ identifier: "Osint.Mode" })

export type Mode = typeof Mode.Type

export const Severity = Schema.Literals(["info", "low", "medium", "high", "critical"]).annotate({
  identifier: "Osint.Severity",
})

export type Severity = typeof Severity.Type

export const RunState = Schema.Literals(["queued", "running", "completed", "failed", "denied", "cancelled"]).annotate({
  identifier: "Osint.RunState",
})

export type RunState = typeof RunState.Type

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

const HttpUrl = Schema.String.check(
  Schema.makeFilter((url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol), {
    expected: "an HTTP or HTTPS URL",
  }),
)

export interface Evidence extends Schema.Schema.Type<typeof Evidence> {}
export const Evidence = Schema.Struct({
  id: Schema.String,
  module: Schema.String,
  target: Schema.String,
  target_type: TargetType,
  mode: Mode,
  source: Schema.String,
  status: RunState,
  severity: optional(Severity),
  finding_id: optional(Schema.String),
  title: optional(Schema.String),
  summary: optional(Schema.String),
  url: optional(HttpUrl),
  request_id: optional(Schema.String),
  pane_id: optional(Schema.String),
  occurred_at: Schema.String,
}).annotate({ identifier: "Osint.Evidence" })

export const Definition = Rpc.define({
  id: "opencode.osint",
  methods: {},
  events: {
    evidence: {
      schema: Schema.toStandardSchemaV1(Evidence),
    },
  },
})
