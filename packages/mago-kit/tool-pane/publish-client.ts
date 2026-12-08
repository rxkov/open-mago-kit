/**
 * @file packages/mago-kit/tool-pane/publish-client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { ToolPaneContractError, type ToolPaneEvent } from "./contract"

const PublishOutput = Schema.Struct({
  stored: Schema.Number,
  event_ids: Schema.Array(Schema.String),
})

type SidecarCommand = {
  readonly command: string
  readonly args: readonly string[]
}

/** ToolPanePublishResult — documented for Open MAGO Kit API/type reference. */
export type ToolPanePublishResult = typeof PublishOutput.Type

/** ToolPanePublishClient — documented for Open MAGO Kit API/type reference. */
export type ToolPanePublishClient = {
  readonly publish: (events: readonly ToolPaneEvent[], signal?: AbortSignal) => Promise<ToolPanePublishResult>
}

/** createSidecarToolPanePublishClient — documented for Open MAGO Kit API/type reference. */
export function createSidecarToolPanePublishClient(): ToolPanePublishClient {
  return {
    publish: async (events, signal) => {
      const sidecar = sidecarCommand()
      const stdout = await runSidecar(sidecar, JSON.stringify({ events }), signal)

      let value: unknown

      try {
        value = JSON.parse(stdout)
      } catch {
        throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar publish stdout is not valid JSON")
      }

      return Schema.decodeUnknownSync(PublishOutput)(value)
    },
  }
}

async function runSidecar(sidecar: SidecarCommand, input: string, signal: AbortSignal | undefined): Promise<string> {
  const { spawn } = await import("node:child_process")

  return new Promise<string>((resolve, reject) => {
    const child = spawn(sidecar.command, [...sidecar.args], {
      env: {
        ...process.env,
        MK_CONFIG: process.env.OPEN_MAGO_KIT_SIDECAR_CONFIG ?? "",
        MK_DB_PATH: process.env.OPEN_MAGO_KIT_SIDECAR_DB ?? "",
      },
      signal,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    })

    const chunks: Buffer[] = []
    let stderr = ""

    child.stdout.on("data", (chunk: Buffer) => chunks.push(chunk))
    child.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString("utf8")
    })
    child.once("error", reject)
    child.once("close", (code) => {
      if (code !== 0) {
        reject(new ToolPaneContractError("SCHEMA_MISMATCH", `sidecar publish exited with ${code}: ${stderr.trim()}`))

        return
      }

      resolve(Buffer.concat(chunks).toString("utf8"))
    })
    child.stdin.end(input)
  })
}

function sidecarCommand(): SidecarCommand {
  const command = process.env.OPEN_MAGO_KIT_SIDECAR ?? "mago-kit"
  const rawArgs = process.env.OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS ?? '["tool-pane","publish"]'
  let value: unknown

  try {
    value = JSON.parse(rawArgs)
  } catch {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS must be a JSON array")
  }

  if (!Array.isArray(value) || !value.every((entry) => Schema.is(Schema.String)(entry))) {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_PUBLISH_ARGS must be a JSON array of strings")
  }

  return { command, args: value }
}
