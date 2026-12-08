/**
 * @file services/site/src/routes/video-editor/api/[...path].ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { APIEvent } from "@solidjs/start/server"

// Development only: the video editor's API (src/component/video-editor/server.ts). Production builds drop the
// import, so this route only answers 404 there.
async function handle(event: APIEvent) {
  if (!import.meta.env.DEV) return new Response("Not found", { status: 404 })
  const { handle } = await import("~/component/video-editor/server")
  return handle(event).catch((error: unknown) => new Response(String(error), { status: 400 }))
}

/** GET — documented for Open MAGO Kit API/type reference. */
export const GET = handle
/** POST — documented for Open MAGO Kit API/type reference. */
export const POST = handle
/** PUT — documented for Open MAGO Kit API/type reference. */
export const PUT = handle
