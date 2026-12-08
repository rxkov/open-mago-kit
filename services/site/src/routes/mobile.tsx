/**
 * @file services/site/src/routes/mobile.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { ProductPage } from "~/component/site/product-page"
import { productAreas } from "~/component/site/product-data"
import { productChangelog } from "~/lib/changelog"

// Hovering or focusing a link here (a carousel card, say) starts loading the page's changelog.
/** route — documented for Open MAGO Kit API/type reference. */
export const route = { preload: () => productChangelog(productAreas.mobile!) }

/** Page — documented for Open MAGO Kit API/type reference. */
export default function Page() {
  return <ProductPage slug="mobile" />
}
