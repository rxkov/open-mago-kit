/**
 * @file services/site/src/routes/desktop-feedback.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { redirect } from "@solidjs/router"

/** GET — documented for Open MAGO Kit API/type reference. */
export async function GET() {
  return redirect("https://discord.gg/h5TNnkFVNy")
}
