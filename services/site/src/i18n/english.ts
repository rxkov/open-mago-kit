/**
 * @file services/site/src/i18n/english.ts
 *
 * Repository documentation module for the Open MAGO Kit codebase.
 */

import { dict } from "./en"

// The English the browser reads in English whatever the page language (the page copy source,
// content/source.ts). A production client build keeps only the keys it reads (script/i18n-slices.ts).
/** english — documented for Open MAGO Kit API/type reference. */
export const english: Record<string, string> = dict
