/**
 * @file packages/mago-kit/tool-pane/events-client.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { Schema } from "effect"
import { ToolPaneContractError } from "./contract"


const EventsOutput = Schema.Struct({
  events: Schema.Array(Schema.Unknown),
})

type SidecarCommand = {
  readonly command: string
  readonly args: readonly string[]
}

/** ToolPaneEventsClient — documented for Open MAGO Kit API/type reference. */
export type ToolPaneEventsClient = {
  readonly reload: (signal?: AbortSignal) => Promise<readonly unknown[]>
}

/** createSidecarToolPaneEventsClient — documented for Open MAGO Kit API/type reference. */
export function createSidecarToolPaneEventsClient(): ToolPaneEventsClient {
  return {
    reload: async (signal) => {
      const sidecar = sidecarCommand()
      const stdout = await runSidecar(sidecar, signal)
      let value: unknown

      try {
        value = JSON.parse(stdout)
      } catch {
        throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar events stdout is not valid JSON")
      }

      return Schema.decodeUnknownSync(EventsOutput)(value).events
    },
  }
}

async function runSidecar(sidecar: SidecarCommand, signal: AbortSignal | undefined): Promise<string> {
  const { spawn } = await import("node:child_process")

  return new Promise<string>((resolve, reject) => {
    const child = spawn(sidecar.command, [...sidecar.args], {
      env: {
        ...process.env,
        MK_CONFIG: process.env.OPEN_MAGO_KIT_SIDECAR_CONFIG ?? "",
        MK_DB_PATH: process.env.OPEN_MAGO_KIT_SIDECAR_DB ?? "",
      },
      signal,
      stdio: ["ignore", "pipe", "pipe"],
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
        reject(new ToolPaneContractError("SCHEMA_MISMATCH", `sidecar events exited with ${code}: ${stderr.trim()}`))

        return
      }

      resolve(Buffer.concat(chunks).toString("utf8"))
    })
  })
}

function sidecarCommand(): SidecarCommand {
  const command = process.env.OPEN_MAGO_KIT_SIDECAR ?? "mago-kit"
  const rawArgs = process.env.OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS ?? '["tool-pane","list"]'
  let value: unknown

  try {
    value = JSON.parse(rawArgs)
  } catch {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS must be a JSON array")
  }

  if (!Array.isArray(value) || !value.every((entry) => Schema.is(Schema.String)(entry))) {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_EVENTS_ARGS must be a JSON array of strings")
  }

  return { command, args: value }
}
