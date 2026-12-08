/**
 * @file services/site/src/routes/legal/index.tsx
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import "~/component/site/doc-list.css"
import "./legal.css"
import { LegalHub } from "~/component/site/legal"
import { legalHubMarkdown, legalPages } from "~/lib/legal-documents"

/** Legal — documented for Open MAGO Kit API/type reference. */
export default function Legal() {
  return <LegalHub documents={legalPages} markdown={legalHubMarkdown} />
}
