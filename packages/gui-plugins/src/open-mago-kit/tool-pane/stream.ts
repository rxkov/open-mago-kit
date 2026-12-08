/**
 * @file packages/gui-plugins/src/open-mago-kit/tool-pane/stream.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { type ToolPaneEvent, TOOL_PANE_REDACTION_RULES, TOOL_PANE_REDACTION_STATES } from "./contract"

type RedactionRule = (typeof TOOL_PANE_REDACTION_RULES)[number]

type RedactionState = (typeof TOOL_PANE_REDACTION_STATES)[number]

type RedactionApplication = {
  message: string
  applied: boolean
}

/** ToolPaneRedactedLog — documented for Open MAGO Kit API/type reference. */
export type ToolPaneRedactedLog = {
  message: string
  rules: readonly RedactionRule[]
  secret_scan: RedactionState
}

/** ToolPaneDedupeLink — documented for Open MAGO Kit API/type reference. */
export type ToolPaneDedupeLink = {
  event_id: string
  dedupe_key: string
}

/** ToolPaneDedupeResult — documented for Open MAGO Kit API/type reference. */
export type ToolPaneDedupeResult = {
  retained: readonly ToolPaneEvent[]
  links: readonly ToolPaneDedupeLink[]
}

function applyRedaction(message: string, pattern: RegExp, replacement: string): RedactionApplication {
  const next = message.replace(pattern, replacement)

  return { message: next, applied: next !== message }
}

function toolPaneLogKey(message: string): string {
  return `dup_${Bun.CryptoHasher.hash("sha256", message).toString("hex")}`
}

/** redactToolPaneLog — documented for Open MAGO Kit API/type reference. */
export function redactToolPaneLog(message: string): ToolPaneRedactedLog {
  const rules: RedactionRule[] = []
  let current = message

  const authorization = applyRedaction(
    current,
    /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/giu,
    "Bearer [REDACTED]",
  )

  current = authorization.message

  if (authorization.applied) rules.push("authorization")

  const token = applyRedaction(current, /\btoken\s*[:=]\s*["']?[^\s,;&"']+/giu, "token=[REDACTED]")

  current = token.message

  if (token.applied) rules.push("token")

  const credential = applyRedaction(
    current,
    /\b(api[_-]?key|secret|password)\s*[:=]\s*["']?[^\s,;&"']+/giu,
    "$1=[REDACTED]",
  )

  current = credential.message

  if (credential.applied) rules.push("credential")

  const query = applyRedaction(current, /\?[^\s#]+/gu, "?[REDACTED]")

  current = query.message

  if (query.applied) rules.push("query_string")

  return {
    message: current,
    rules: [...new Set(rules)],
    secret_scan: rules.length === 0 ? "clean" : "redacted",
  }
}

/** dedupeToolPaneLogs — documented for Open MAGO Kit API/type reference. */
export function dedupeToolPaneLogs(events: readonly ToolPaneEvent[]): ToolPaneDedupeResult {
  const retained: ToolPaneEvent[] = []
  const links: ToolPaneDedupeLink[] = []
  const keys = new Set<string>()

  for (const event of events) {
    if (event.payload.kind !== "log") {
      retained.push(event)
      continue
    }

    const redacted = redactToolPaneLog(event.payload.message)

    const dedupeKey = toolPaneLogKey(redacted.message)

    if (keys.has(dedupeKey)) {
      links.push({ event_id: event.event_id, dedupe_key: dedupeKey })
      continue
    }

    keys.add(dedupeKey)

    retained.push({
      ...event,
      redaction: {
        ...event.redaction,
        applied: true,
        rules: [...new Set([...event.redaction.rules, ...redacted.rules])],
        secret_scan: redacted.secret_scan === "redacted" ? "redacted" : event.redaction.secret_scan,
      },
      payload: { ...event.payload, message: redacted.message },
      dedupe_key: dedupeKey,
    })
  }

  return { retained, links }
}
