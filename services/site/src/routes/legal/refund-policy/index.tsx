/**
 * @file services/site/src/routes/legal/refund-policy/index.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import "../legal.css"
import { LegalDocument } from "~/component/site/legal"
import { refundPolicy } from "~/lib/legal/refund-policy"

/** RefundPolicy — documented for Open MAGO Kit API/type reference. */
export default function RefundPolicy() {
  return <LegalDocument document={refundPolicy} />
}
