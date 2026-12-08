/**
 * @file packages/mago-kit/tool-pane/sidecar-replay-gate.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { spawn } from "node:child_process"
import { Schema } from "effect"
import { ToolPaneContractError } from "./contract"
import {
  validateToolPaneReplayDecision,
  type ToolPaneReplayDecision,
  type ToolPaneReplayGate,
  type ToolPaneReplayInput,
  type ToolPaneReplayRequest,
} from "./replay"

type SidecarCommand = {
  readonly command: string
  readonly args: readonly string[]
}

/** createSidecarToolPaneReplayGate — documented for Open MAGO Kit API/type reference. */
export function createSidecarToolPaneReplayGate(): ToolPaneReplayGate {
  return async (request, options) => {
    const sidecar = sidecarCommand()

    const decision = await runSidecar(sidecar, request, options?.signal)

    if (decision.request_id !== request.request_id || decision.source_event_id !== request.source_event_id) {
      throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar replay decision does not match request")
    }

    return decision
  }
}

async function runSidecar(
  sidecar: SidecarCommand,
  request: ToolPaneReplayRequest,
  signal: AbortSignal | undefined,
): Promise<ToolPaneReplayDecision> {
  const stdout = await new Promise<string>((resolve, reject) => {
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
        reject(new ToolPaneContractError("SCHEMA_MISMATCH", `sidecar replay exited with ${code}: ${stderr.trim()}`))

        return
      }

      resolve(Buffer.concat(chunks).toString("utf8"))
    })

    child.stdin.end(JSON.stringify(request))
  })

  const decodedStdout = Schema.decodeUnknownOption(Schema.String)(stdout)

  if (decodedStdout._tag === "None") throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar replay stdout is invalid")

  let value: unknown

  try {
    value = JSON.parse(decodedStdout.value)
  } catch {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "sidecar replay stdout is not valid JSON")
  }

  // SAFETY: JSON.parse returns unknown; schema validation below enforces ToolPaneReplayInput contract.
  return validateToolPaneReplayDecision(value as ToolPaneReplayInput)
}

function sidecarCommand(): SidecarCommand {
  const command = process.env.OPEN_MAGO_KIT_SIDECAR ?? "mago-kit"
  const rawArgs = process.env.OPEN_MAGO_KIT_SIDECAR_ARGS ?? '["tool-pane","replay"]'
  let value: unknown

  try {
    value = JSON.parse(rawArgs)
  } catch {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_ARGS must be a JSON array")
  }

  if (!Array.isArray(value) || !value.every((entry) => Schema.is(Schema.String)(entry))) {
    throw new ToolPaneContractError("SCHEMA_MISMATCH", "OPEN_MAGO_KIT_SIDECAR_ARGS must be a JSON array of strings")
  }

  return { command, args: value }
}
