/**
 * @file packages/gui-plugins/src/open-mago-kit/contract.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { sha256Hex } from "@open-mago-kit/mago-kit/tool-pane/hash"
import { Ipc, Registry } from "@opencode/plugin/gui"
import {
  ToolPaneCaptureDecision,
  ToolPaneCaptureRequest,
} from "@open-mago-kit/mago-kit/tool-pane/capture"
import {
  ToolPaneReplayDecision,
  ToolPaneReplayRequest,
} from "@open-mago-kit/mago-kit/tool-pane/replay"
import {
  WebSecCaptureRequest,
  WebSecDecision,
  WebSecDropRequest,
  WebSecForwardRequest,
  WebSecInterceptRequest,
  WebSecListenRequest,
  WebSecRecordRequest,
  WebSecReplayRequest,
  WebSecSendRequest,
  WebSecState,
  WebSecStatus,
} from "@open-mago-kit/mago-kit/websec/contract"
import {
  OsintCaptureRequest,
  OsintDecision,
  OsintDropRequest,
  OsintModules,
  OsintRecordRequest,
  OsintState,
} from "@open-mago-kit/mago-kit/osint/contract"

/** Schema version for the Open MAGO Kit GUI IPC payloads. */
export const MAGO_SCHEMA_VERSION = 1

/** ToolPane — documented for Open MAGO Kit API/type reference. */
export const ToolPane = Registry.define<{
  readonly id: string
  readonly tool_kind: string
  readonly read_only: true
}>("open-mago-kit.tool-pane")

/** ToolPaneIpc — documented for Open MAGO Kit API/type reference. */
export const ToolPaneIpc = Ipc.define({
  id: "open-mago-kit.tool-pane",
  state: Schema.Struct({
    events: Schema.Array(Schema.Unknown),
  }),
  methods: {
    reload: {},
    capture: {
      input: ToolPaneCaptureRequest,
      output: ToolPaneCaptureDecision,
    },
    replay: {
      input: ToolPaneReplayRequest,
      output: ToolPaneReplayDecision,
    },
  },
})

/** WebSecIpc — documented for Open MAGO Kit API/type reference. */
export const WebSecIpc = Ipc.define({
  id: "open-mago-kit.websec",
  state: WebSecState,
  methods: {
    reload: {},
    capture: { input: WebSecCaptureRequest, output: WebSecDecision },
    replay: { input: WebSecReplayRequest, output: WebSecDecision },
    drop: { input: WebSecDropRequest, output: WebSecDecision },
    forward: { input: WebSecForwardRequest, output: WebSecDecision },
    send: { input: WebSecSendRequest, output: WebSecDecision },
    record: { input: WebSecRecordRequest, output: WebSecDecision },
    start: { input: WebSecListenRequest, output: WebSecStatus },
    stop: { output: WebSecStatus },
    setIntercept: { input: WebSecInterceptRequest, output: WebSecStatus },
  },
})

/** OsintIpc — documented for Open MAGO Kit API/type reference. */
export const OsintIpc = Ipc.define({
  id: "open-mago-kit.osint",
  state: OsintState,
  methods: {
    reload: {},
    modules: { output: OsintModules },
    capture: {
      input: OsintCaptureRequest,
      output: OsintDecision,
    },
    drop: {
      input: OsintDropRequest,
      output: OsintDecision,
    },
    record: {
      input: OsintRecordRequest,
      output: OsintDecision,
    },
  },
})

/** MAGO_ADAPTER_ID — documented for Open MAGO Kit API/type reference. */
export const MAGO_ADAPTER_ID = "ad_open_mago_kit_interfaces"

/** MAGO_STABLE_IDS — documented for Open MAGO Kit API/type reference. */
export const MAGO_STABLE_IDS = {
  interfaces: "ent_open_mago_kit_interfaces",
  tools: "ent_open_mago_kit_tools",
  traffic: "ent_open_mago_kit_traffic",
  websec: "ent_open_mago_kit_websec",
  osint: "ent_open_mago_kit_osint",
  activity: "ent_open_mago_kit_activity",
} as const

const ZERO_HASH = "0".repeat(64)

const STABLE_ID_PATTERN = /^ent_[a-z0-9_]{1,63}$/

const HASH_PATTERN = /^[0-9a-f]{64}$/

type BoundaryPrimitive = string | number | boolean | null

type BoundaryValue = BoundaryPrimitive | readonly BoundaryValue[] | { readonly [key: string]: BoundaryValue }

type BoundaryRedaction = {
  payload: BoundaryValue
  rules: string[]
}

type BoundaryEnvelopeInput = {
  stableId: string
  action: string
  payload: BoundaryValue
  prevHash: string
  recordedAt: string
}

type BoundaryEnvelope = {
  schema_version: number
  adapter_id: string
  stable_id: string
  action: string
  payload: BoundaryValue
  redactions: string[]
  audit: {
    prev_hash: string
    hash: string
    hash_algorithm: "sha256"
    canonical_payload_sha256: string
    recorded_at: string
  }
}

const BoundaryValueSchema = Schema.suspend(
  (): Schema.Codec<BoundaryValue> =>
    Schema.Union([
      Schema.String,
      Schema.Number,
      Schema.Boolean,
      Schema.Null,
      Schema.Array(BoundaryValueSchema),
      Schema.Record(Schema.String, BoundaryValueSchema),
    ]),
)

const decodeBoundaryValue = Schema.decodeUnknownSync(BoundaryValueSchema)

const isBoundaryRecord = Schema.is(Schema.Record(Schema.String, BoundaryValueSchema))

const REDACTION_RULES = [
  {
    name: "private_key",
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
    replacement: "[REDACTED]",
  },
  {
    name: "jwt",
    pattern: /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g,
    replacement: "[REDACTED]",
  },
  {
    name: "bearer",
    pattern: /\b(bearer\s+)[^\r\n"']+/gi,
    replacement: "$1[REDACTED]",
  },
  {
    name: "authorization",
    pattern: /(["']?authorization["']?\s*[:=]\s*["']?)([^\r\n"',;]+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    name: "x_auth_token",
    pattern: /(["']?x-auth-token["']?\s*[:=]\s*["']?)([^\r\n"',;]+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    name: "secret_field",
    pattern:
      /\b(password|passwd|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|session[_-]?token)(["']?\s*[:=]\s*["']?)([^\s,;&"']+)/gi,
    replacement: "$1$2[REDACTED]",
  },
  {
    name: "url_token",
    pattern: /([?&](?:token|api[_-]?key|access[_-]?token|session[_-]?token)=)([^\s&"']+)/gi,
    replacement: "$1[REDACTED]",
  },
  {
    name: "long_token",
    pattern: /\b[A-Za-z0-9_-]{32,}\b/g,
    replacement: "[REDACTED]",
  },
] as const

/** redactBoundaryPayload — documented for Open MAGO Kit API/type reference. */
export function redactBoundaryPayload(payload: BoundaryValue): BoundaryRedaction {
  let value = JSON.stringify(payload)

  const rules: string[] = []

  for (const rule of REDACTION_RULES) {
    const redacted = value.replace(rule.pattern, rule.replacement)

    if (redacted !== value) rules.push(rule.name)

    value = redacted
  }

  return { payload: decodeBoundaryValue(JSON.parse(value)), rules }
}

/** buildBoundaryEnvelope — documented for Open MAGO Kit API/type reference. */
export function buildBoundaryEnvelope(input: BoundaryEnvelopeInput): BoundaryEnvelope {
  if (!STABLE_ID_PATTERN.test(input.stableId)) throw new Error("invalid stable_id")

  if (!Object.values(MAGO_STABLE_IDS).some((id) => id === input.stableId)) throw new Error("unknown stable_id")

  if (!HASH_PATTERN.test(input.prevHash) && input.prevHash !== ZERO_HASH) throw new Error("invalid prev_hash")

  if (!input.action) throw new Error("action is required")

  if (!input.recordedAt) throw new Error("recorded_at is required")

  const redacted = redactBoundaryPayload(input.payload)

  const canonical = canonicalJson({
    action: input.action,
    adapter_id: MAGO_ADAPTER_ID,
    payload: redacted.payload,
    prev_hash: input.prevHash,
    recorded_at: input.recordedAt,
    redactions: redacted.rules,
    schema_version: MAGO_SCHEMA_VERSION,
    stable_id: input.stableId,
  })

  const hash = sha256Hex(canonical)

  return {
    schema_version: MAGO_SCHEMA_VERSION,
    adapter_id: MAGO_ADAPTER_ID,
    stable_id: input.stableId,
    action: input.action,
    payload: redacted.payload,
    redactions: redacted.rules,
    audit: {
      prev_hash: input.prevHash,
      hash,
      hash_algorithm: "sha256",
      canonical_payload_sha256: hash,
      recorded_at: input.recordedAt,
    },
  }
}

/** canonicalJson — documented for Open MAGO Kit API/type reference. */
export function canonicalJson(value: BoundaryValue): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`

  if (isBoundaryRecord(value)) {
    const entries = Object.entries(value)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`)

    return `{${entries.join(",")}}`
  }

  return JSON.stringify(value) ?? "null"
}
