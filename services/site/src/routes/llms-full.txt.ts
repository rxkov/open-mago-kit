/**
 * @file services/site/src/routes/llms-full.txt.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { APIEvent } from "@solidjs/start/server"
import { localeFromRequest } from "~/lib/language"
import { llmsFullText } from "~/lib/llms"
import { markdownHeaders } from "~/lib/markdown"

/** GET — documented for Open MAGO Kit API/type reference. */
export async function GET(event: APIEvent) {
  return new Response(await llmsFullText(localeFromRequest(event.request)), {
    headers: { ...markdownHeaders, "Content-Type": "text/plain; charset=utf-8" },
  })
}
