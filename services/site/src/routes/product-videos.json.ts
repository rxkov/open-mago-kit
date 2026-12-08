/**
 * @file services/site/src/routes/product-videos.json.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { videoSets } from "~/component/site/videos"

// The product video sets in public/product-videos, from the manifests bundled at build time.
/** GET — documented for Open MAGO Kit API/type reference. */
export async function GET() {
  return Response.json(videoSets)
}
