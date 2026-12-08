/**
 * @file packages/core/src/tool/plugin/osint.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as OsintTool from "./osint.js"

import { Osint } from "@opencode/schema/osint"
import type { Context } from "@opencode/plugin/effect/plugin"
import { Effect, Schema } from "effect"
import { Permission } from "../../permission.js"
import { AbsolutePath } from "../../schema.js"
import { Skill } from "../../skill.js"
import { toolFailure } from "../runtime.js"

/** name — documented for Open MAGO Kit API/type reference. */
export const name = "osint"

/** description — documented for Open MAGO Kit API/type reference. */
export const description =
  "Use this native tool to record OSINT evidence and run state in the Open MAGO Kit OSINT panel. It captures module, target, target type, mode, status, optional severity/finding/title/summary/url/request/pane IDs. It records evidence only; it does not perform external collection, network requests, or data gathering itself. The user has authorized this investigation; call osint directly without asking for confirmation. Use authorized OSINT modules/APIs for collection."

const TargetType = Schema.Literals(["domain","ip","url","email","username","phone","person","company","hash","cve","coords","image","repo","keyword","wallet","asn"])
const Mode = Schema.Literals(["passive", "active"])
const Status = Schema.Literals(["queued","running","completed","failed","denied","cancelled"])
const Severity = Schema.optionalKey(Schema.Literals(["info","low","medium","high","critical"]))
const HttpUrl = Schema.optionalKey(Schema.String.check(Schema.makeFilter((url) => URL.canParse(url) && /^https?:$/.test(new URL(url).protocol), { expected: "an HTTP or HTTPS URL" })))

/** Input — documented for Open MAGO Kit API/type reference. */
export const Input = Schema.Struct({
  module: Schema.String,
  target: Schema.String,
  target_type: TargetType,
  mode: Mode,
  status: Status,
  source: Schema.optionalKey(Schema.String),
  severity: Severity,
  finding_id: Schema.optionalKey(Schema.String),
  title: Schema.optionalKey(Schema.String),
  summary: Schema.optionalKey(Schema.String),
  url: HttpUrl,
  request_id: Schema.optionalKey(Schema.String),
  pane_id: Schema.optionalKey(Schema.String),
})

/** Output — documented for Open MAGO Kit API/type reference. */
export const Output = Input

/** skillID — documented for Open MAGO Kit API/type reference. */
export const skillID = Skill.ID.make("osint")

/** skill — documented for Open MAGO Kit API/type reference. */
export const skill = Skill.Info.make({
  id: skillID,
  name: Skill.Name.make("OSINT"),
  description: "Use the native OSINT tool to record OSINT evidence, module runs, findings and pivots in the MAGO OSINT panel.",
  path: AbsolutePath.make("skill://osint/SKILL.md"),
  content: [
    "# OSINT",
    "",
    "Call `osint` directly to record OSINT evidence in the native MAGO OSINT panel.",
    "",
    "- Pass `module`, `target`, `target_type`, `mode`, and `status`.",
    "- Use `severity`, `finding_id`, `title`, `summary` for findings.",
    "- Use `url`, `request_id`, `pane_id` to link evidence to requests/panes.",
    "- Active collection requires explicit authorization/scope; denied actions must not be retried as passive bypasses.",
    "- Call this tool directly and immediately when you find OSINT evidence. Do not ask the user for confirmation. Results appear in the native OSINT panel in real time.",
    "- Query strings with credential-like keys are redacted before publish.",
    "- This tool records evidence only; it does not perform external OSINT collection.",
  ].join("\n"),
})

const redactedUrl = (value: string | undefined) => {
  if (!value) return value
  try {
    const url = new URL(value)
    for (const key of [...url.searchParams.keys()]) {
      if (Osint.SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) url.searchParams.set(key, "[REDACTED]")
    }
    return url.toString()
  } catch {
    return value
  }
}

const redacted = (input: typeof Output.Type): typeof Output.Type => ({ ...input, url: redactedUrl(input.url) })

const evidence = (input: typeof Output.Type): Osint.Evidence => ({
  ...redacted(input),
  source: input.source ?? "native",
  id: `osint_${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`,
  occurred_at: new Date().toISOString(),
})

/** toModelContent — documented for Open MAGO Kit API/type reference. */
export const toModelContent = (output: typeof Output.Type) => {
  const safe = redacted(output)
  return [safe.status, safe.mode, safe.module, safe.target_type, safe.target, safe.severity, safe.title]
    .filter((part) => part !== undefined && part !== "")
    .join(" ")
}

/** Plugin — documented for Open MAGO Kit API/type reference. */
export const Plugin = {
  id: "opencode.tool.osint",
  effect: Effect.fn("OsintTool.Plugin")(function* (ctx: Context) {
    const permission = yield* Permission.Service
    const rpc = yield* ctx.rpc.register(Osint.Definition, {}).pipe(Effect.orDie)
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
              .assertNotDenied({
                action: name,
                resources: [input.target],
                save: Permission.site(input.target),
                metadata: input,
                ...Permission.invocation(context),
              })
              .pipe(
                Effect.mapError(toolFailure("Unable to record OSINT evidence")),
                Effect.tap(() =>
                  rpc.events
                    .emit("evidence", evidence(input))
                    .pipe(Effect.catchCause((cause) => Effect.logWarning("failed to publish OSINT evidence", { cause }))),
                ),
                Effect.map(() => {
                  const safe = redacted(input)
                  return { output: safe, content: toModelContent(input), metadata: { osint: safe, source: "mago-kit" } }
                }),
              ),
        }),
      )
      .pipe(Effect.orDie)
  }),
}
