/**
 * @file services/site/src/routes/extensions/wsl.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import type { APIEvent } from "@solidjs/start/server"
import { redirect } from "@solidjs/router"
import { localeFromRequest, route } from "~/lib/language"

// WSL is no longer listed (extension-data.ts); its old page goes to the Extensions on /product.
/** GET — documented for Open MAGO Kit API/type reference. */
export async function GET(event: APIEvent) {
  return redirect(`${route(localeFromRequest(event.request), "/product")}#extensions`, 301)
}
