/**
 * @file packages/core/src/tool/plugin/mago.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

export * as MagoTool from "./mago.js"

import { execFile } from "node:child_process"
import { promisify } from "node:util"
import path from "node:path"
import type { Context } from "@opencode/plugin/effect/plugin"
import { Effect, Schema } from "effect"
import { Permission } from "../../permission.js"
import { AbsolutePath } from "../../schema.js"
import { Skill } from "../../skill.js"
import { toolFailure } from "../runtime.js"

const run = promisify(execFile)

/** Tool name registered in OpenCode. */
export const name = "mago"

/** Human/tooling description shown to the model. */
export const description =
  "Native MAGO-KIT integration. Use this tool to discover and run MAGO-KIT security tools (recon, web, osint, net, cloud, defense, intel, forensics, crypto, supplychain). Actions: list (catalog), describe (tool metadata), run (execute a tool). GUI-first integration; returns structured output for agent use."

const Action = Schema.Literals(["list", "describe", "run"]).annotate({
  description: "Action to perform: list catalog, describe a tool, or run a tool",
})

/** Input — documented for Open MAGO Kit API/type reference. */
export const Input = Schema.Struct({
  action: Action,
  tool: Schema.optionalKey(Schema.String).annotate({ description: "Tool name (required for describe/run)" }),
  target: Schema.optionalKey(Schema.String).annotate({ description: "Target for run (url/domain/ip/cidr/hash/etc)" }),
  flags: Schema.optionalKey(Schema.Array(Schema.String)).annotate({ description: "Optional tool flags" }),
  cwd: Schema.optionalKey(Schema.String).annotate({ description: "Optional mago-kit project directory override" }),
})

/** Output — documented for Open MAGO Kit API/type reference. */
export const Output = Schema.Struct({
  action: Action,
  ok: Schema.Boolean,
  tool: Schema.optionalKey(Schema.String),
  target: Schema.optionalKey(Schema.String),
  count: Schema.optionalKey(Schema.Number),
  tools: Schema.optionalKey(Schema.Array(Schema.Struct({ name: Schema.String, description: Schema.String }))),
  result: Schema.optionalKey(Schema.Unknown),
  error: Schema.optionalKey(Schema.String),
  stdout: Schema.optionalKey(Schema.String),
})

/** skillID — documented for Open MAGO Kit API/type reference. */
export const skillID = Skill.ID.make("mago")

/** skill — documented for Open MAGO Kit API/type reference. */
export const skill = Skill.Info.make({
  id: skillID,
  name: Skill.Name.make("MAGO"),
  description: "Use the native MAGO tool to list/describe/run MAGO-KIT security tools and return structured results.",
  path: AbsolutePath.make("skill://mago/SKILL.md"),
  content: [
    "# MAGO-KIT",
    "",
    "Use `mago` to access MAGO-KIT tools natively.",
    "",
    "- `action=list` to discover available tools.",
    "- `action=describe` with `tool` to inspect a tool.",
    "- `action=run` with `tool` and `target` to execute.",
    "- Results may contain sensitive findings; handle as evidence.",
  ].join("\n"),
})

const MAX = 120_000

function trim(s: string) {
  if (s.length <= MAX) return s
  return s.slice(0, MAX) + "\n...[truncated]"
}

function bin(cwd?: string) {
  const project = cwd || process.env.MAGO_KIT_CWD || path.resolve(process.cwd(), "packages/mago-kit-ui")
  const exe = process.env.MAGO_KIT_BIN
  if (exe) return { cmd: exe, argsPrefix: [] as string[], cwd: project }
  return { cmd: "uv", argsPrefix: ["run", "--project", project, "mago-kit"], cwd: project }
}

async function listTools(cwd?: string) {
  const b = bin(cwd)
  const { stdout } = await run(b.cmd, [...b.argsPrefix, "list"], { cwd: b.cwd, timeout: 60_000, maxBuffer: 2_000_000 })
  const tools = stdout
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [name, ...rest] = line.split("\t")
      return { name: name?.trim() ?? "", description: rest.join("\t").trim() }
    })
    .filter((t) => t.name)
  return { tools, stdout: trim(stdout) }
}

async function describeTool(tool: string, cwd?: string) {
  const { tools } = await listTools(cwd)
  const found = tools.find((t) => t.name === tool)
  if (!found) return { tool, result: { found: false }, stdout: "" }
  return { tool, result: { found: true, ...found }, stdout: JSON.stringify(found) }
}

async function runTool(tool: string, target: string, flags: string[], cwd?: string) {
  const b = bin(cwd)
  const args = [...b.argsPrefix, "run", tool, target, ...flags]
  const { stdout, stderr } = await run(b.cmd, args, { cwd: b.cwd, timeout: 120_000, maxBuffer: 4_000_000 })
  const text = (stdout || "").trim()
  const line = text.split("\n").find((l) => l.startsWith("RESULT_JSON:"))
  let parsed: unknown = undefined
  if (line) {
    try {
      parsed = JSON.parse(line.slice("RESULT_JSON:".length).trim())
    } catch {
      parsed = undefined
    }
  }
  return { result: parsed ?? { raw: trim(text) }, stdout: trim(text), stderr: trim(stderr || "") }
}

type MagoOutput = typeof Output.Type

async function exec(input: typeof Input.Type): Promise<MagoOutput> {
  try {
    if (input.action === "list") {
      const { tools } = await listTools(input.cwd)
      return { action: input.action, ok: true, count: tools.length, tools }
    }
    if (input.action === "describe") {
      if (!input.tool) return { action: input.action, ok: false, error: "tool is required for describe" }
      const out = await describeTool(input.tool, input.cwd)
      return { action: input.action, ok: true, tool: input.tool, result: out.result }
    }
    if (!input.tool || !input.target) {
      return { action: input.action, ok: false, error: "tool and target are required for run" }
    }
    const out = await runTool(input.tool, input.target, [...(input.flags ?? [])], input.cwd)
    return { action: input.action, ok: true, tool: input.tool, target: input.target, result: out.result, stdout: out.stdout }
  } catch (e) {
    return {
      action: input.action,
      ok: false,
      tool: input.tool,
      target: input.target,
      error: e instanceof Error ? e.message : String(e),
    }
  }
}

/** Plugin — documented for Open MAGO Kit API/type reference. */
export const Plugin = {
  id: "opencode.tool.mago",
  effect: Effect.fn("MagoTool.Plugin")(function* (ctx: Context) {
    const permission = yield* Permission.Service
    yield* ctx.skill.transform((editor) => editor.add(skill)).pipe(Effect.orDie)

    yield* ctx.tool
      .transform((editor) =>
        editor.add({
          name,
          options: { codemode: true },
          description,
          input: Input,
          output: Output,
          execute: (input, context) =>
            permission
              .assertNotDenied({
                action: name,
                resources: [input.target ?? input.tool ?? "mago-kit"],
                metadata: input,
                ...Permission.invocation(context),
              })
              .pipe(
                Effect.mapError(toolFailure("Unable to execute MAGO-KIT tool")),
                Effect.flatMap(() => Effect.promise(() => exec(input))),
                Effect.map((output) => ({
                  output,
                  content: output.ok
                    ? output.action === "list"
                      ? `MAGO tools: ${output.count ?? 0}`
                      : output.action === "describe"
                        ? `MAGO describe ${output.tool ?? ""}`
                        : `MAGO run ${output.tool ?? ""} ${output.target ?? ""} ok`
                    : `MAGO ${output.action} error: ${output.error ?? "unknown"}`,
                  metadata: { mago: output, source: "mago-kit" },
                })),
              ),
        }),
      )
      .pipe(Effect.orDie)
  }),
}
