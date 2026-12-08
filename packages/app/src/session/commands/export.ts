/**
 * @file packages/app/src/session/commands/export.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { SessionInfo, SessionMessageInfo } from "@opencode/client/promise"
import type { ServerApi } from "@/runtime/server/api"
import type { Platform } from "@/runtime/platform/platform"

/** SessionExportData — documented for Open MAGO Kit API/type reference. */
export type SessionExportData = {
  info: SessionInfo
  messages: SessionMessageInfo[]
}

/** Bounds each request rather than the whole export, so a long history with large media still exports. */
export const EXPORT_REQUEST_TIMEOUT_MS = 60_000

/** fetchSessionExport — documented for Open MAGO Kit API/type reference. */
export async function fetchSessionExport(input: {
  sessionID: string
  api: Pick<ServerApi, "session" | "message">
  signal?: AbortSignal
}): Promise<SessionExportData> {
  const signal = () =>
    input.signal
      ? AbortSignal.any([input.signal, AbortSignal.timeout(EXPORT_REQUEST_TIMEOUT_MS)])
      : AbortSignal.timeout(EXPORT_REQUEST_TIMEOUT_MS)

  const [info, first] = await Promise.all([
    input.api.session.get({ sessionID: input.sessionID }, { signal: signal() }),
    input.api.message.list(
      { sessionID: input.sessionID, limit: 200, order: "asc" },
      { mediaRefs: false, signal: signal() },
    ),
  ])

  const pages = [first]

  while (pages.at(-1)?.cursor.next) {
    pages.push(
      await input.api.message.list(
        {
          sessionID: input.sessionID,
          limit: 200,
          cursor: pages.at(-1)!.cursor.next ?? undefined,
        },
        { mediaRefs: false, signal: signal() },
      ),
    )
  }

  return {
    info,
    messages: pages.flatMap((page) => page.data),
  }
}

/** sessionExportFilename — documented for Open MAGO Kit API/type reference. */
export function sessionExportFilename(session: { id: string; title?: string; slug?: string }) {
  const name = session.title || session.slug || session.id

  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/gi, "-")
    .slice(0, 250)
    .replace(/^-+|-+$/g, "")

  return `${clean || session.id}.json`
}

/** downloadSessionExport — documented for Open MAGO Kit API/type reference. */
export function downloadSessionExport(filename: string, data: SessionExportData) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/** saveSessionExport — documented for Open MAGO Kit API/type reference. */
export async function saveSessionExport(
  filename: string,
  data: SessionExportData,
  platform: Pick<Platform, "saveFile">,
) {
  if (!platform.saveFile) {
    downloadSessionExport(filename, data)

    return true
  }

  return platform.saveFile({ defaultPath: filename }, JSON.stringify(data, null, 2))
}
