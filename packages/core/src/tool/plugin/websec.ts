/**
 * @file packages/core/src/tool/plugin/websec.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as WebSecTool from "./websec.js"

import { WebSec } from "@opencode/schema/websec"
import type { Context } from "@opencode/plugin/effect/plugin"
import { Effect, Schema } from "effect"
import { Permission } from "../../permission.js"
import { AbsolutePath } from "../../schema.js"
import { Skill } from "../../skill.js"
import { toolFailure } from "../runtime.js"

/** name — documented for Open MAGO Kit API/type reference. */
export const name = "websec"

/** description — documented for Open MAGO Kit API/type reference. */
export const description =
  "Use this native tool instead of curl or code mode to record HTTP evidence during security testing: it captures the method, HTTP(S) URL, optional response status, finding ID, title, severity, request ID, and tool-pane ID, and shows the evidence and finding in the Open MAGO Kit WebSec panel. It records evidence only; it does not send the request. Use the in-app browser or an authorized HTTP client for the request itself."

const Method = Schema.Literals(["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"]).annotate({
  description: "HTTP method of the recorded request",
})

const Url = Schema.String.check(
  Schema.makeFilter(
    (url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol),
    { expected: "an HTTP or HTTPS URL" },
  ),
).annotate({ description: "HTTP or HTTPS URL of the recorded request" })

const Status = Schema.optionalKey(Schema.Int.check(Schema.isBetween({ minimum: 0, maximum: 599 }))).annotate({
  description: "HTTP response status of the recorded request, from 0 to 599",
})

const Severity = Schema.optionalKey(Schema.Literals(["info", "low", "medium", "high", "critical"])).annotate({
  description: "Severity of the WebSec finding: info, low, medium, high, or critical",
})

const FindingID = Schema.optionalKey(Schema.String).annotate({
  description: "Identifier of the security finding this evidence belongs to",
})

const Title = Schema.optionalKey(Schema.String).annotate({
  description: "Short title of the security finding",
})

const RequestID = Schema.optionalKey(Schema.String).annotate({
  description: "Identifier of the request this evidence belongs to",
})

const PaneID = Schema.optionalKey(Schema.String).annotate({
  description: "Identifier of the WebSec tool pane this evidence belongs to",
})

/** Input — documented for Open MAGO Kit API/type reference. */
export const Input = Schema.Struct({
  method: Method,
  url: Url,
  status: Status,
  severity: Severity,
  finding_id: FindingID,
  title: Title,
  request_id: RequestID,
  pane_id: PaneID,
})

/** Output — documented for Open MAGO Kit API/type reference. */
export const Output = Schema.Struct({
  method: Method,
  url: Url,
  status: Status,
  severity: Severity,
  finding_id: FindingID,
  title: Title,
  request_id: RequestID,
  pane_id: PaneID,
})

/** skillID — documented for Open MAGO Kit API/type reference. */
export const skillID = Skill.ID.make("websec")

/** skill — documented for Open MAGO Kit API/type reference. */
export const skill = Skill.Info.make({
  id: skillID,
  name: Skill.Name.make("WebSec"),
  description:
    "Use the native WebSec tool to record HTTP evidence for security testing. Load this skill before your first websec call. Each call appears in the WebSec panel beside the conversation.",
  path: AbsolutePath.make("skill://websec/SKILL.md"),
  content: [
    "# WebSec",
    "",
    "Call `websec` directly, not through code mode, whenever you need to record HTTP evidence. It is a native tool: the request details are visible in the WebSec panel as soon as the permission check succeeds.",
    "",
    "- Pass `method` and an HTTP or HTTPS `url`. Add `status` when a response exists, and `severity` for security findings.",
    "- Add `finding_id` and `title` when the evidence belongs to a named security finding.",
    "- Use `request_id` and `pane_id` to connect the evidence to an existing WebSec request or pane.",
    "- Query strings with credential-like keys are redacted before evidence is published.",
    "- A denial leaves no record. Do not retry a denied call through another tool.",
    "- WebSec records evidence; it does not send the HTTP request. Use the in-app browser or an authorized HTTP client for the request itself.",
  ].join("\n"),
})

const redactedUrl = (value: string) => {
  const url = new URL(value)

  for (const key of [...url.searchParams.keys()]) {
    if (WebSec.SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) url.searchParams.set(key, "[REDACTED]")
  }

  return url.toString()
}

const redacted = (input: typeof Output.Type): typeof Output.Type => ({ ...input, url: redactedUrl(input.url) })

const evidence = (input: typeof Output.Type): WebSec.Evidence => ({
  ...redacted(input),
  id: `websec_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
  occurred_at: new Date().toISOString(),
})

/** toModelContent — documented for Open MAGO Kit API/type reference. */
export const toModelContent = (output: typeof Output.Type) => {
  const safe = redacted(output)

  return [safe.method, safe.url, safe.status === undefined ? undefined : String(safe.status), safe.severity]
    .filter((part) => part !== undefined)
    .join(" ")
}

/** Plugin — documented for Open MAGO Kit API/type reference. */
export const Plugin = {
  id: "opencode.tool.websec",
  effect: Effect.fn("WebSecTool.Plugin")(function* (ctx: Context) {
    const permission = yield* Permission.Service
    const rpc = yield* ctx.rpc.register(WebSec.Definition, {}).pipe(Effect.orDie)

    yield* ctx.skill.transform((editor) => editor.add(skill)).pipe(Effect.orDie)

    yield* ctx.tool
      .transform((editor) =>
        editor.add({
          name,
          options: { codemode: false },
          description,
          input: Input,
          output: Output,
          execute: (input, context) =>
            permission
              .assert({
                action: name,
                resources: [input.url],
                save: Permission.site(input.url),
                metadata: input,
                ...Permission.invocation(context),
              })
              .pipe(
                Effect.mapError(toolFailure("Unable to record WebSec evidence")),
                Effect.tap(() =>
                  rpc.events
                    .emit("evidence", evidence(input))
                    .pipe(
                      Effect.catchCause((cause) =>
                        Effect.logWarning("failed to publish WebSec evidence", { cause }),
                      ),
                    ),
                ),
                Effect.map(() => {
                  const safe = redacted(input)

                  return {
                    output: safe,
                    content: toModelContent(input),
                    metadata: { websec: safe, source: "mago-kit" },
                  }
                }),
              ),
        }),
      )
      .pipe(Effect.orDie)
  }),
}
