/**
 * @file services/site/src/routes/legal/terms-of-service/index.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import "../legal.css"
import { LegalDocument } from "~/component/site/legal"
import { termsOfService } from "~/lib/legal/terms-of-service"

/** TermsOfService — documented for Open MAGO Kit API/type reference. */
export default function TermsOfService() {
  return <LegalDocument document={termsOfService} />
}
