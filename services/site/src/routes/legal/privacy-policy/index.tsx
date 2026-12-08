/**
 * @file services/site/src/routes/legal/privacy-policy/index.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import "../legal.css"
import "./index.css"
import { LegalDocument } from "~/component/site/legal"
import { privacyPolicy } from "~/lib/legal/privacy-policy"

/** PrivacyPolicy — documented for Open MAGO Kit API/type reference. */
export default function PrivacyPolicy() {
  return <LegalDocument document={privacyPolicy} />
}
